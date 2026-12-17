import fs from "node:fs";
import path from "node:path";
import tls from "node:tls";
import mongoose from "mongoose";

const uri = process.env.MONGODB_URI;
if (!uri) {
  console.error("Missing MONGODB_URI in environment.");
  process.exit(1);
}

async function main() {
  const secureContext = tls.createSecureContext({
    minVersion: "TLSv1.2",
    maxVersion: "TLSv1.2",
  });
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 8000, secureContext });
  const db = mongoose.connection.db;

  await db.collection("_init").insertOne({ initializedAt: new Date(), source: "db:init" });
  console.log("Connected to:", mongoose.connection.name);

  const collections = [
    "users",
    "storeconfigs",
    "mediaslots",
    "customitems",
    "reviews",
    "newslettersubscribers",
  ];
  for (const name of collections) {
    await db.createCollection(name).catch(() => {});
  }

  // Migrate all existing local records so nothing is lost once Atlas allows connections
  const localFile = path.join(process.cwd(), ".lss-data", "db.json");
  if (fs.existsSync(localFile)) {
    const localDb = JSON.parse(fs.readFileSync(localFile, "utf8"));

    for (const u of localDb.users || []) {
      if (!u.email || !u.phone || !u.passwordHash) continue;
      await db.collection("users").updateOne(
        { email: u.email },
        {
          $setOnInsert: {
            name: u.name,
            email: u.email,
            phone: u.phone,
            passwordHash: u.passwordHash,
            role: u.role === "admin" ? "admin" : "user",
            lastLoginAt: u.lastLoginAt ? new Date(u.lastLoginAt) : null,
            createdAt: u.createdAt ? new Date(u.createdAt) : new Date(),
            updatedAt: new Date(),
          },
        },
        { upsert: true }
      );
    }

    const slotIds = new Set([
      ...Object.keys(localDb.uploads || {}),
      ...Object.keys(localDb.deletedSlots || {}),
      ...Object.keys(localDb.slotTextOverrides || {}),
    ]);
    for (const slotId of slotIds) {
      const up = localDb.uploads?.[slotId];
      const isDeleted = Boolean(localDb.deletedSlots?.[slotId]);
      const textOv = localDb.slotTextOverrides?.[slotId] || null;
      await db.collection("mediaslots").updateOne(
        { slotId },
        {
          $setOnInsert: { slotId, createdAt: new Date() },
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
            updatedAt: new Date(),
          },
        },
        { upsert: true }
      );
    }

    const migrateKind = async (kind, items, getExp) => {
      for (const item of items || []) {
        if (!item?.id) continue;
        await db.collection("customitems").updateOne(
          { itemId: item.id },
          {
            $setOnInsert: {
              kind,
              itemId: item.id,
              payload: item,
              expiresAt: getExp(item),
              createdAt: new Date(),
              updatedAt: new Date(),
            },
          },
          { upsert: true }
        );
      }
    };

    await migrateKind("dress", localDb.customDresses, (d) => d.expiresAt || null);
    await migrateKind("category", localDb.customCategories, (c) => c.expiresAt || null);
    await migrateKind("collection", localDb.customCollections, (c) => c.coverExpiresAt || null);
    await migrateKind("rail", localDb.railCards, (r) => r.expiresAt || null);

    for (const r of localDb.reviews || []) {
      if (!r?.id || !r?.name || !r?.quote) continue;
      await db.collection("reviews").updateOne(
        { reviewId: r.id },
        {
          $setOnInsert: {
            reviewId: r.id,
            name: r.name,
            location: r.location || "Dhanpuri",
            tag: r.tag || "Showroom Visit",
            rating: r.rating || 5,
            quote: r.quote,
            createdAt: new Date(),
            updatedAt: new Date(),
          },
        },
        { upsert: true }
      );
    }

    await db.collection("storeconfigs").updateOne(
      { key: "main" },
      {
        $setOnInsert: { key: "main", createdAt: new Date() },
        $set: {
          dressOverrides: localDb.dressOverrides || {},
          hiddenDressIds: localDb.hiddenDressIds || [],
          deletedReviewIds: localDb.deletedReviewIds || [],
          expiredLog: localDb.expiredLog || [],
          railInitialized: true,
          updatedAt: new Date(),
        },
      },
      { upsert: true }
    );

    localDb.syncedToMongoAt = Date.now();
    fs.writeFileSync(localFile, JSON.stringify(localDb), "utf8");
  }

  const createdCols = (await db.listCollections().toArray()).map((c) => c.name);
  const userDocs = await db
    .collection("users")
    .find({}, { projection: { name: 1, email: 1, role: 1, passwordHash: 1 } })
    .toArray();
  console.log("Collections in", mongoose.connection.name + ":", createdCols.join(", "));
  console.log(
    "Users in Atlas:",
    userDocs.map((u) => ({
      name: u.name,
      email: u.email,
      role: u.role,
      passwordHashed: Boolean(u.passwordHash && u.passwordHash.startsWith("$2")),
    }))
  );
  console.log(
    "Counts -> customitems:",
    await db.collection("customitems").countDocuments(),
    "mediaslots:",
    await db.collection("mediaslots").countDocuments(),
    "reviews:",
    await db.collection("reviews").countDocuments()
  );
  await mongoose.disconnect();
}

main().catch((err) => {
  console.error("Database initialization failed:", err.message);
  process.exit(1);
});
