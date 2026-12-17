import fs from "node:fs";
import path from "node:path";
import User from "@/models/User";
import MediaSlot from "@/models/MediaSlot";
import CustomItem from "@/models/CustomItem";
import StoreConfig from "@/models/StoreConfig";
import Review from "@/models/Review";

const DB_FILE = path.join(process.cwd(), ".lss-data", "db.json");

export async function syncLocalDataToMongo() {
  try {
    if (!fs.existsSync(DB_FILE)) return { synced: false };
    const raw = fs.readFileSync(DB_FILE, "utf8");
    const localDb = JSON.parse(raw);
    if (!localDb || localDb.syncedToMongoAt) {
      return { synced: false };
    }

    // 1. Sync registered users
    for (const u of localDb.users || []) {
      if (!u.email || !u.phone || !u.passwordHash) continue;
      await User.findOneAndUpdate(
        { email: u.email },
        {
          $setOnInsert: {
            name: u.name,
            email: u.email,
            phone: u.phone,
            passwordHash: u.passwordHash,
            role: u.role === "admin" ? "admin" : "user",
            lastLoginAt: u.lastLoginAt ? new Date(u.lastLoginAt) : null,
          },
        },
        { upsert: true }
      );
    }

    // 2. Sync StoreConfig overrides & deletions
    const config =
      (await StoreConfig.findOne({ key: "main" })) ||
      (await StoreConfig.create({ key: "main" }));

    config.dressOverrides = {
      ...(config.dressOverrides || {}),
      ...(localDb.dressOverrides || {}),
    };
    config.hiddenDressIds = Array.from(
      new Set([...(config.hiddenDressIds || []), ...(localDb.hiddenDressIds || [])])
    );
    config.deletedReviewIds = Array.from(
      new Set([
        ...(config.deletedReviewIds || []),
        ...(localDb.deletedReviewIds || []),
      ])
    );
    config.markModified("dressOverrides");
    await config.save();

    // 3. Sync MediaSlot uploads, deletions & text overrides
    const slotIds = new Set([
      ...Object.keys(localDb.uploads || {}),
      ...Object.keys(localDb.deletedSlots || {}),
      ...Object.keys(localDb.slotTextOverrides || {}),
    ]);
    for (const slotId of slotIds) {
      const up = localDb.uploads?.[slotId];
      const isDeleted = Boolean(localDb.deletedSlots?.[slotId]);
      const textOv = localDb.slotTextOverrides?.[slotId] || null;
      await MediaSlot.findOneAndUpdate(
        { slotId },
        {
          $setOnInsert: { slotId },
          $set: {
            ...(up
              ? {
                  dataUrl: up.dataUrl,
                  label: up.label || slotId,
                  uploadedAt: up.uploadedAt || Date.now(),
                  expiresAt: up.expiresAt || null,
                  deleted: false,
                }
              : {}),
            ...(isDeleted ? { dataUrl: "", deleted: true } : {}),
            ...(textOv ? { textOverride: textOv } : {}),
          },
        },
        { upsert: true }
      );
    }

    // 4. Sync CustomItems (uploaded dresses, rail cards, categories, collections)
    const syncCustomKind = async (kind, items, getExpiresAt) => {
      for (const item of items || []) {
        if (!item?.id) continue;
        await CustomItem.findOneAndUpdate(
          { itemId: item.id },
          {
            $setOnInsert: {
              kind,
              itemId: item.id,
              payload: item,
              expiresAt: getExpiresAt(item),
            },
          },
          { upsert: true }
        );
      }
    };

    await syncCustomKind("dress", localDb.customDresses, (d) => d.expiresAt || null);
    await syncCustomKind("category", localDb.customCategories, (c) => c.expiresAt || null);
    await syncCustomKind(
      "collection",
      localDb.customCollections,
      (c) => c.coverExpiresAt || null
    );

    if (Array.isArray(localDb.railCards) && localDb.railCards.length > 0) {
      await syncCustomKind("rail", localDb.railCards, (r) => r.expiresAt || null);
      config.railInitialized = true;
      await config.save();
    }

    // 5. Sync custom reviews
    for (const r of localDb.reviews || []) {
      if (!r?.id || !r?.name || !r?.quote) continue;
      await Review.findOneAndUpdate(
        { reviewId: r.id },
        {
          $setOnInsert: {
            reviewId: r.id,
            name: r.name,
            location: r.location || "Dhanpuri",
            tag: r.tag || "Showroom Visit",
            rating: r.rating || 5,
            quote: r.quote,
          },
        },
        { upsert: true }
      );
    }

    localDb.syncedToMongoAt = Date.now();
    fs.writeFileSync(DB_FILE, JSON.stringify(localDb), "utf8");
    return { synced: true };
  } catch {
    return { synced: false };
  }
}
