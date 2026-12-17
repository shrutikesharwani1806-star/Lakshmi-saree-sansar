import {
  DEFAULT_RAIL_CARDS,
  isPermanentCoverOrShopSlot,
} from "@/data/railDefaults";
import { deleteUploadedImageFile } from "@/lib/uploadStorage";
import MediaSlot from "@/models/MediaSlot";
import CustomItem from "@/models/CustomItem";
import StoreConfig from "@/models/StoreConfig";

export const THREE_MONTHS_MS = 90 * 24 * 60 * 60 * 1000;

export async function ensureStoreConfig() {
  let config = await StoreConfig.findOne({ key: "main" });
  if (!config) {
    config = await StoreConfig.create({ key: "main" });
  }
  if (!config.railInitialized) {
    if (DEFAULT_RAIL_CARDS.length > 0) {
      const existingRailCount = await CustomItem.countDocuments({ kind: "rail" });
      if (existingRailCount === 0) {
        await CustomItem.insertMany(
          DEFAULT_RAIL_CARDS.map((card, index) => ({
            kind: "rail",
            itemId: card.id,
            payload: { ...card, order: index },
            expiresAt: null,
          }))
        );
      }
    }
    config.railInitialized = true;
    await config.save();
  }
  return config;
}

export async function readAndPurgeStoreState() {
  const config = await ensureStoreConfig();
  const now = Date.now();
  const newlyExpired = [];

  const [slots, items] = await Promise.all([
    MediaSlot.find({}).lean(),
    CustomItem.find({}).sort({ createdAt: 1 }).lean(),
  ]);

  const expiredSlotIds = [];
  const permanentCoverResetIds = [];
  const uploads = {};
  const deletedSlots = {};
  const slotTextOverrides = {};

  for (const slot of slots) {
    const isPermanent = isPermanentCoverOrShopSlot(slot.slotId);
    if (
      !isPermanent &&
      slot.dataUrl &&
      slot.expiresAt &&
      now >= slot.expiresAt
    ) {
      await deleteUploadedImageFile(slot.dataUrl);
      newlyExpired.push({
        id: slot.slotId,
        label: slot.label || slot.slotId,
        expiredAt: now,
      });
      expiredSlotIds.push(slot._id);
      if (slot.textOverride) {
        slotTextOverrides[slot.slotId] = slot.textOverride;
      }
      continue;
    }

    if (isPermanent && slot.expiresAt) {
      permanentCoverResetIds.push(slot._id);
    }

    if (slot.dataUrl && !slot.deleted) {
      uploads[slot.slotId] = {
        dataUrl: slot.dataUrl,
        label: slot.label || slot.slotId,
        uploadedAt: slot.uploadedAt,
        expiresAt: isPermanent ? null : slot.expiresAt,
      };
    }
    if (slot.deleted) {
      deletedSlots[slot.slotId] = true;
    }
    if (slot.textOverride) {
      slotTextOverrides[slot.slotId] = slot.textOverride;
    }
  }

  if (permanentCoverResetIds.length > 0) {
    await MediaSlot.updateMany(
      { _id: { $in: permanentCoverResetIds } },
      { $set: { expiresAt: null } }
    );
  }

  if (expiredSlotIds.length > 0) {
    await MediaSlot.deleteMany({
      _id: { $in: expiredSlotIds },
      textOverride: null,
      deleted: { $ne: true },
    });
    await MediaSlot.updateMany(
      { _id: { $in: expiredSlotIds } },
      { $set: { dataUrl: "", uploadedAt: null, expiresAt: null } }
    );
  }

  const expiredItemIds = [];
  const customDresses = [];
  const railCards = [];
  const customCategories = [];
  const customCollections = [];

  for (const item of items) {
    if (item.kind === "collection") {
      customCollections.push(item.payload);
      continue;
    }

    if (item.expiresAt && now >= item.expiresAt) {
      const p = item.payload || {};
      await deleteUploadedImageFile(p.image);
      newlyExpired.push({
        id: item.itemId,
        label:
          item.kind === "rail"
            ? `${p.title || item.itemId} (Rail Card)`
            : item.kind === "category"
            ? `${p.name || item.itemId} (Category Card)`
            : p.name || item.itemId,
        expiredAt: now,
      });
      expiredItemIds.push(item._id);
      continue;
    }

    if (item.kind === "dress") customDresses.push(item.payload);
    else if (item.kind === "rail") railCards.push(item.payload);
    else if (item.kind === "category") customCategories.push(item.payload);
  }

  if (expiredItemIds.length > 0) {
    await CustomItem.deleteMany({ _id: { $in: expiredItemIds } });
  }

  if (newlyExpired.length > 0) {
    const nextLog = [...newlyExpired, ...(config.expiredLog || [])].slice(0, 15);
    config.expiredLog = nextLog;
    await config.save();
  }

  return {
    uploads,
    deletedSlots,
    slotTextOverrides,
    customDresses: customDresses.reverse(),
    dressOverrides: config.dressOverrides || {},
    hiddenDressIds: config.hiddenDressIds || [],
    railCards,
    customCategories,
    hiddenCategoryIds: config.hiddenCategoryIds || [],
    customCollections: customCollections.reverse(),
    collectionOverrides: config.collectionOverrides || {},
    hiddenCollectionIds: config.hiddenCollectionIds || [],
    expiredLog: config.expiredLog || [],
  };
}
