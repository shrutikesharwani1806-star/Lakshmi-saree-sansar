import { NextResponse } from "next/server";
import {
  CONSTANT_SLOT_IDS,
  DEFAULT_RAIL_CARDS,
  isPermanentCoverOrShopSlot,
} from "@/data/railDefaults";
import { tryConnectDatabase } from "@/lib/mongodb";
import { getSessionUser } from "@/lib/auth";
import {
  applyLocalStoreMutation,
} from "@/lib/localFallbackDb";
import {
  ensureStoreConfig,
  readAndPurgeStoreState,
  THREE_MONTHS_MS,
} from "@/lib/storeServer";
import MediaSlot from "@/models/MediaSlot";
import CustomItem from "@/models/CustomItem";

export async function POST(request) {
  try {
    const session = await getSessionUser();
    if (!session || session.role !== "admin") {
      return NextResponse.json(
        { ok: false, error: "Admin sign-in required for this action." },
        { status: 403 }
      );
    }

    const body = await request.json();
    const { action, payload = {} } = body;

    const dbStatus = await tryConnectDatabase();
    if (!dbStatus.connected) {
      const localResult = applyLocalStoreMutation(action, payload);
      if (!localResult.ok) {
        return NextResponse.json(
          { ok: false, error: localResult.error },
          { status: localResult.status || 400 }
        );
      }
      return NextResponse.json({
        ok: true,
        dbConnected: false,
        state: localResult.state,
      });
    }

    const config = await ensureStoreConfig();
    const now = Date.now();

    switch (action) {
      case "uploadSlotImage": {
        const { targetId, label, dataUrl } = payload;
        const expiresAt = isPermanentCoverOrShopSlot(targetId)
          ? null
          : now + THREE_MONTHS_MS;
        await MediaSlot.findOneAndUpdate(
          { slotId: targetId },
          {
            $set: {
              slotId: targetId,
              dataUrl,
              label: label || targetId,
              deleted: false,
              uploadedAt: now,
              expiresAt,
            },
          },
          { upsert: true }
        );
        const customDoc = await CustomItem.findOne({ itemId: targetId });
        if (customDoc) {
          customDoc.payload = {
            ...customDoc.payload,
            image: dataUrl,
            uploadedAt: now,
            expiresAt,
          };
          customDoc.expiresAt = expiresAt;
          customDoc.markModified("payload");
          await customDoc.save();
        }
        break;
      }

      case "deleteImageSlot": {
        const { targetId } = payload;
        if (CONSTANT_SLOT_IDS.includes(targetId)) {
          return NextResponse.json(
            { ok: false, error: "Shop and owner photos are constant and cannot be deleted." },
            { status: 400 }
          );
        }
        if (targetId === "site-hero") {
          const heroSlot = await MediaSlot.findOne({ slotId: targetId });
          if (heroSlot && !heroSlot.textOverride) {
            await MediaSlot.deleteOne({ _id: heroSlot._id });
          } else if (heroSlot) {
            await MediaSlot.updateOne(
              { _id: heroSlot._id },
              { $set: { dataUrl: "", deleted: false, uploadedAt: null, expiresAt: null } }
            );
          }
          break;
        }
        const existingSlot = await MediaSlot.findOne({ slotId: targetId });
        if (existingSlot && !existingSlot.textOverride && targetId.startsWith("owner-dress-")) {
          await MediaSlot.deleteOne({ _id: existingSlot._id });
        } else {
          await MediaSlot.findOneAndUpdate(
            { slotId: targetId },
            {
              $set: {
                slotId: targetId,
                dataUrl: "",
                deleted: true,
                uploadedAt: null,
                expiresAt: null,
              },
            },
            { upsert: true }
          );
        }
        const customDoc = await CustomItem.findOne({ itemId: targetId });
        if (customDoc) {
          customDoc.payload = {
            ...customDoc.payload,
            image: "",
            uploadedAt: null,
            expiresAt: null,
          };
          customDoc.expiresAt = null;
          customDoc.markModified("payload");
          await customDoc.save();
        }
        break;
      }

      case "removeSlotImage": {
        const { targetId } = payload;
        const slotDoc = await MediaSlot.findOne({ slotId: targetId });
        if (slotDoc && !slotDoc.textOverride && !slotDoc.deleted) {
          await MediaSlot.deleteOne({ _id: slotDoc._id });
        } else if (slotDoc) {
          await MediaSlot.findOneAndUpdate(
            { _id: slotDoc._id },
            {
              $set: {
                dataUrl: "",
                deleted: false,
                uploadedAt: null,
                expiresAt: null,
              },
            }
          );
        }
        break;
      }

      case "updateSlotText": {
        const { targetId, textFields } = payload;
        const existing = await MediaSlot.findOne({ slotId: targetId });
        const mergedText = {
          ...(existing?.textOverride || {}),
          ...textFields,
        };
        await MediaSlot.findOneAndUpdate(
          { slotId: targetId },
          { $set: { slotId: targetId, textOverride: mergedText } },
          { upsert: true }
        );
        const railDoc = await CustomItem.findOne({ kind: "rail", itemId: targetId });
        if (railDoc) {
          railDoc.payload = { ...railDoc.payload, ...textFields };
          railDoc.markModified("payload");
          await railDoc.save();
        }
        break;
      }

      case "addCustomDress": {
        const dress = payload.dress;
        await CustomItem.create({
          kind: "dress",
          itemId: dress.id,
          payload: dress,
          expiresAt: dress.expiresAt || now + THREE_MONTHS_MS,
        });
        break;
      }

      case "editDressCard": {
        const { dressId, updates } = payload;
        const existingCustom = await CustomItem.findOne({
          kind: "dress",
          itemId: dressId,
        });
        if (existingCustom) {
          const isNewImage = updates.image && updates.image.startsWith("data:");
          existingCustom.payload = {
            ...existingCustom.payload,
            ...updates,
            uploadedAt: isNewImage ? now : existingCustom.payload.uploadedAt,
            expiresAt: isNewImage
              ? now + THREE_MONTHS_MS
              : existingCustom.payload.expiresAt,
          };
          existingCustom.expiresAt = existingCustom.payload.expiresAt || null;
          existingCustom.markModified("payload");
          await existingCustom.save();
        } else {
          const { image, ...textUpdates } = updates;
          if (image !== undefined) {
            if (image) {
              await MediaSlot.findOneAndUpdate(
                { slotId: dressId },
                {
                  $set: {
                    slotId: dressId,
                    dataUrl: image,
                    label: textUpdates.name || dressId,
                    deleted: false,
                    uploadedAt: now,
                    expiresAt: now + THREE_MONTHS_MS,
                  },
                },
                { upsert: true }
              );
            } else {
              await MediaSlot.findOneAndUpdate(
                { slotId: dressId },
                { $set: { dataUrl: "", deleted: false } }
              );
            }
          }
          config.dressOverrides = {
            ...(config.dressOverrides || {}),
            [dressId]: {
              ...((config.dressOverrides || {})[dressId] || {}),
              ...textUpdates,
            },
          };
          config.markModified("dressOverrides");
          await config.save();
        }
        break;
      }

      case "removeDressCard":
      case "removeCustomDress": {
        const { dressId } = payload;
        await MediaSlot.deleteOne({ slotId: dressId });
        const deleted = await CustomItem.deleteOne({
          kind: "dress",
          itemId: dressId,
        });
        if (config.dressOverrides && config.dressOverrides[dressId]) {
          delete config.dressOverrides[dressId];
          config.markModified("dressOverrides");
          await config.save();
        }
        if (deleted.deletedCount === 0) {
          if (!config.hiddenDressIds.includes(dressId)) {
            config.hiddenDressIds.push(dressId);
            await config.save();
          }
        }
        break;
      }

      case "restoreHiddenDresses": {
        config.hiddenDressIds = [];
        await config.save();
        break;
      }

      case "addRailCard": {
        const card = payload.card;
        await CustomItem.create({
          kind: "rail",
          itemId: card.id,
          payload: card,
          expiresAt: card.expiresAt || null,
        });
        break;
      }

      case "updateRailCard": {
        const { cardId, updates } = payload;
        const doc = await CustomItem.findOne({ kind: "rail", itemId: cardId });
        if (doc) {
          const isNewDataUrl =
            updates.image && updates.image.startsWith("data:");
          doc.payload = {
            ...doc.payload,
            ...updates,
            uploadedAt: isNewDataUrl ? now : doc.payload.uploadedAt,
            expiresAt: isNewDataUrl
              ? now + THREE_MONTHS_MS
              : doc.payload.expiresAt,
          };
          doc.expiresAt = doc.payload.expiresAt || null;
          doc.markModified("payload");
          await doc.save();
        }
        if (updates.image) {
          await MediaSlot.findOneAndUpdate(
            { slotId: cardId },
            { $set: { deleted: false } }
          );
        }
        break;
      }

      case "removeRailCard": {
        await MediaSlot.deleteOne({ slotId: payload.cardId });
        await CustomItem.deleteOne({ kind: "rail", itemId: payload.cardId });
        break;
      }

      case "resetRailCards": {
        await CustomItem.deleteMany({ kind: "rail" });
        await CustomItem.insertMany(
          DEFAULT_RAIL_CARDS.map((card, idx) => ({
            kind: "rail",
            itemId: card.id,
            payload: { ...card, order: idx },
            expiresAt: null,
          }))
        );
        break;
      }

      case "addCustomCategory": {
        const cat = payload.category;
        await CustomItem.create({
          kind: "category",
          itemId: cat.id,
          payload: cat,
          expiresAt: cat.expiresAt || null,
        });
        break;
      }

      case "removeCustomCategory": {
        await MediaSlot.deleteOne({ slotId: payload.catId });
        await CustomItem.deleteOne({ kind: "category", itemId: payload.catId });
        break;
      }

      case "addCustomCollection": {
        const col = payload.collection;
        await CustomItem.create({
          kind: "collection",
          itemId: col.id,
          payload: { ...col, coverExpiresAt: null },
          expiresAt: null,
        });
        break;
      }

      case "removeCustomCollection": {
        await MediaSlot.deleteOne({ slotId: payload.colId });
        await CustomItem.deleteOne({
          kind: "collection",
          itemId: payload.colId,
        });
        break;
      }

      case "simulateImageAgeDays": {
        const { kind, id, ageDays } = payload;
        const simulatedUploadedAt = now - ageDays * 24 * 60 * 60 * 1000;
        const simulatedExpiresAt = simulatedUploadedAt + THREE_MONTHS_MS;
        if (kind === "slot") {
          await MediaSlot.findOneAndUpdate(
            { slotId: id },
            {
              $set: {
                uploadedAt: simulatedUploadedAt,
                expiresAt: simulatedExpiresAt,
              },
            }
          );
        } else if (kind === "dress") {
          await CustomItem.findOneAndUpdate(
            { kind: "dress", itemId: id },
            {
              $set: {
                "payload.uploadedAt": simulatedUploadedAt,
                "payload.expiresAt": simulatedExpiresAt,
                expiresAt: simulatedExpiresAt,
              },
            }
          );
        }
        break;
      }

      case "clearExpiredLog": {
        config.expiredLog = [];
        await config.save();
        break;
      }

      default:
        return NextResponse.json(
          { ok: false, error: `Unknown store action: ${action}` },
          { status: 400 }
        );
    }

    const state = await readAndPurgeStoreState();
    return NextResponse.json({ ok: true, state });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err.message || "Failed to update MongoDB store." },
      { status: 500 }
    );
  }
}
