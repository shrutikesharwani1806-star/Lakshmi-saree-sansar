import { NextResponse } from "next/server";
import mongoose from "mongoose";
import {
  CONSTANT_SLOT_IDS,
  DEFAULT_RAIL_CARDS,
  isPermanentCoverOrShopSlot,
} from "@/data/railDefaults";
import { tryConnectDatabase } from "@/lib/mongodb";
import { getSessionUser } from "@/lib/auth";
import {
  deleteUploadedImageFile,
  saveUploadedImage,
} from "@/lib/uploadStorage";
import {
  ensureStoreConfig,
  readAndPurgeStoreState,
  THREE_MONTHS_MS,
} from "@/lib/storeServer";
import MediaSlot from "@/models/MediaSlot";
import CustomItem from "@/models/CustomItem";
import User from "@/models/User";

export const dynamic = "force-dynamic";

export async function POST(request) {
  try {
    const session = await getSessionUser(request);
    if (!session?.id || session.role !== "admin") {
      return NextResponse.json(
        { ok: false, error: "Admin sign-in required for this action." },
        { status: 403 }
      );
    }

    const dbStatus = await tryConnectDatabase();
    if (!dbStatus.connected) {
      return NextResponse.json(
        {
          ok: false,
          dbConnected: false,
          error:
            "MongoDB database is unavailable. Please whitelist your IP in MongoDB Atlas Network Access.",
        },
        { status: 503 }
      );
    }

    const adminUser = mongoose.Types.ObjectId.isValid(session.id)
      ? await User.findById(session.id).select("role")
      : null;
    if (!adminUser || adminUser.role !== "admin") {
      return NextResponse.json(
        { ok: false, error: "Admin account no longer active." },
        { status: 403 }
      );
    }

    const body = await request.json();
    const { action, payload = {} } = body;

    const config = await ensureStoreConfig();
    const now = Date.now();

    switch (action) {
      case "uploadSlotImage": {
        const { targetId, label, dataUrl } = payload;
        const storedImage = await saveUploadedImage(dataUrl, targetId || "slot");
        const prevSlot = await MediaSlot.findOne({ slotId: targetId });
        const customDoc = await CustomItem.findOne({ itemId: targetId });
        const expiresAt = isPermanentCoverOrShopSlot(targetId)
          ? null
          : now + THREE_MONTHS_MS;

        if (customDoc) {
          if (
            customDoc.payload?.image &&
            customDoc.payload.image !== storedImage
          ) {
            await deleteUploadedImageFile(customDoc.payload.image);
          }
          if (prevSlot?.dataUrl && prevSlot.dataUrl !== storedImage) {
            await deleteUploadedImageFile(prevSlot.dataUrl);
          }
          customDoc.payload = {
            ...customDoc.payload,
            image: storedImage,
            uploadedAt: now,
            expiresAt,
          };
          customDoc.expiresAt = expiresAt;
          customDoc.markModified("payload");
          await customDoc.save();

          if (prevSlot) {
            if (!prevSlot.textOverride) {
              await MediaSlot.deleteOne({ _id: prevSlot._id });
            } else {
              await MediaSlot.updateOne(
                { _id: prevSlot._id },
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
          }
        } else {
          if (prevSlot?.dataUrl && prevSlot.dataUrl !== storedImage) {
            await deleteUploadedImageFile(prevSlot.dataUrl);
          }
          await MediaSlot.findOneAndUpdate(
            { slotId: targetId },
            {
              $set: {
                slotId: targetId,
                dataUrl: storedImage,
                label: label || targetId,
                deleted: false,
                uploadedAt: now,
                expiresAt,
              },
            },
            { upsert: true }
          );
        }
        break;
      }

      case "deleteImageSlot": {
        const { targetId } = payload;
        if (CONSTANT_SLOT_IDS.includes(targetId)) {
          return NextResponse.json(
            {
              ok: false,
              error: "Shop and owner photos are constant and cannot be deleted.",
            },
            { status: 400 }
          );
        }

        const existingSlot = await MediaSlot.findOne({ slotId: targetId });
        if (existingSlot?.dataUrl) {
          await deleteUploadedImageFile(existingSlot.dataUrl);
        }

        const customDoc = await CustomItem.findOne({ itemId: targetId });
        if (customDoc) {
          if (customDoc.payload?.image) {
            await deleteUploadedImageFile(customDoc.payload.image);
          }
          customDoc.payload = {
            ...customDoc.payload,
            image: "",
            uploadedAt: null,
            expiresAt: null,
          };
          customDoc.expiresAt = null;
          customDoc.markModified("payload");
          await customDoc.save();

          if (existingSlot && !existingSlot.textOverride) {
            await MediaSlot.deleteOne({ _id: existingSlot._id });
          } else if (existingSlot) {
            await MediaSlot.updateOne(
              { _id: existingSlot._id },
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

        if (targetId === "site-hero") {
          if (existingSlot && !existingSlot.textOverride) {
            await MediaSlot.deleteOne({ _id: existingSlot._id });
          } else if (existingSlot) {
            await MediaSlot.updateOne(
              { _id: existingSlot._id },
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

        if (existingSlot && !existingSlot.textOverride) {
          await MediaSlot.deleteOne({ _id: existingSlot._id });
        } else if (existingSlot) {
          await MediaSlot.updateOne(
            { _id: existingSlot._id },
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

      case "removeSlotImage": {
        const { targetId } = payload;
        const slotDoc = await MediaSlot.findOne({ slotId: targetId });
        if (slotDoc?.dataUrl) {
          await deleteUploadedImageFile(slotDoc.dataUrl);
        }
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

        const defaultRail = DEFAULT_RAIL_CARDS.find((c) => c.id === targetId);
        if (defaultRail) {
          const railDoc = await CustomItem.findOne({ kind: "rail", itemId: targetId });
          if (railDoc) {
            if (railDoc.payload?.image) {
              await deleteUploadedImageFile(railDoc.payload.image);
            }
            railDoc.payload = {
              ...railDoc.payload,
              image: defaultRail.image,
              uploadedAt: null,
              expiresAt: null,
            };
            railDoc.expiresAt = null;
            railDoc.markModified("payload");
            await railDoc.save();
          }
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
        const rawDress = payload.dress;
        const storedImage = await saveUploadedImage(rawDress.image, rawDress.id || "dress");
        const dress = { ...rawDress, image: storedImage };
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
          const isNewImage = Boolean(updates.image && updates.image.startsWith("data:"));
          const nextImage =
            updates.image !== undefined
              ? await saveUploadedImage(updates.image, dressId)
              : existingCustom.payload.image;
          if (
            updates.image !== undefined &&
            existingCustom.payload?.image &&
            existingCustom.payload.image !== nextImage
          ) {
            await deleteUploadedImageFile(existingCustom.payload.image);
          }

          existingCustom.payload = {
            ...existingCustom.payload,
            ...updates,
            image: nextImage,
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
            const prevSlot = await MediaSlot.findOne({ slotId: dressId });
            if (image) {
              const storedImage = await saveUploadedImage(image, dressId);
              if (prevSlot?.dataUrl && prevSlot.dataUrl !== storedImage) {
                await deleteUploadedImageFile(prevSlot.dataUrl);
              }
              await MediaSlot.findOneAndUpdate(
                { slotId: dressId },
                {
                  $set: {
                    slotId: dressId,
                    dataUrl: storedImage,
                    label: textUpdates.name || dressId,
                    deleted: false,
                    uploadedAt: now,
                    expiresAt: now + THREE_MONTHS_MS,
                  },
                },
                { upsert: true }
              );
            } else if (prevSlot) {
              if (prevSlot.dataUrl) {
                await deleteUploadedImageFile(prevSlot.dataUrl);
              }
              if (!prevSlot.textOverride && !prevSlot.deleted) {
                await MediaSlot.deleteOne({ _id: prevSlot._id });
              } else {
                await MediaSlot.updateOne(
                  { _id: prevSlot._id },
                  { $set: { dataUrl: "", deleted: false, uploadedAt: null, expiresAt: null } }
                );
              }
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
        const prevSlot = await MediaSlot.findOne({ slotId: dressId });
        if (prevSlot?.dataUrl) {
          await deleteUploadedImageFile(prevSlot.dataUrl);
        }
        await MediaSlot.deleteOne({ slotId: dressId });

        const prevItem = await CustomItem.findOne({ kind: "dress", itemId: dressId });
        if (prevItem?.payload?.image) {
          await deleteUploadedImageFile(prevItem.payload.image);
        }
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
        const rawCard = payload.card;
        const storedImage = await saveUploadedImage(rawCard.image, rawCard.id || "rail");
        const card = { ...rawCard, image: storedImage };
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
          const isNewDataUrl = Boolean(updates.image && updates.image.startsWith("data:"));
          const nextImage =
            updates.image !== undefined
              ? await saveUploadedImage(updates.image, cardId)
              : doc.payload.image;
          if (
            updates.image !== undefined &&
            doc.payload?.image &&
            doc.payload.image !== nextImage
          ) {
            await deleteUploadedImageFile(doc.payload.image);
          }

          doc.payload = {
            ...doc.payload,
            ...updates,
            image: nextImage,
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
        const prevSlot = await MediaSlot.findOne({ slotId: payload.cardId });
        if (prevSlot?.dataUrl) await deleteUploadedImageFile(prevSlot.dataUrl);
        await MediaSlot.deleteOne({ slotId: payload.cardId });

        const prevItem = await CustomItem.findOne({ kind: "rail", itemId: payload.cardId });
        if (prevItem?.payload?.image) await deleteUploadedImageFile(prevItem.payload.image);
        await CustomItem.deleteOne({ kind: "rail", itemId: payload.cardId });
        break;
      }

      case "resetRailCards": {
        const oldRailItems = await CustomItem.find({ kind: "rail" }).lean();
        for (const item of oldRailItems) {
          if (item?.payload?.image) {
            await deleteUploadedImageFile(item.payload.image);
          }
        }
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
        const rawCat = payload.category;
        const storedImage = await saveUploadedImage(rawCat.image, rawCat.id || "cat");
        const cat = { ...rawCat, image: storedImage };
        await CustomItem.create({
          kind: "category",
          itemId: cat.id,
          payload: cat,
          expiresAt: cat.expiresAt || null,
        });
        break;
      }

      case "removeCategory":
      case "removeCustomCategory": {
        const { catId } = payload;
        const slotKeys = [catId, `cat-${catId}`];
        for (const sKey of slotKeys) {
          const prevSlot = await MediaSlot.findOne({ slotId: sKey });
          if (prevSlot?.dataUrl) await deleteUploadedImageFile(prevSlot.dataUrl);
          await MediaSlot.deleteOne({ slotId: sKey });
        }

        const prevItem = await CustomItem.findOne({ kind: "category", itemId: catId });
        if (prevItem?.payload?.image) await deleteUploadedImageFile(prevItem.payload.image);
        const deletedCat = await CustomItem.deleteOne({ kind: "category", itemId: catId });
        if (deletedCat.deletedCount === 0) {
          if (!config.hiddenCategoryIds) config.hiddenCategoryIds = [];
          if (!config.hiddenCategoryIds.includes(catId)) {
            config.hiddenCategoryIds.push(catId);
            await config.save();
          }
        }
        break;
      }

      case "addCustomCollection": {
        const rawCol = payload.collection;
        const storedImage = await saveUploadedImage(rawCol.image, rawCol.id || "col");
        const col = { ...rawCol, image: storedImage, coverExpiresAt: null };
        await CustomItem.create({
          kind: "collection",
          itemId: col.id,
          payload: col,
          expiresAt: null,
        });
        break;
      }

      case "editCollection": {
        const { colId, updates } = payload;
        const existingCustom = await CustomItem.findOne({
          kind: "collection",
          itemId: colId,
        });

        if (existingCustom) {
          const nextImage =
            updates.image !== undefined
              ? await saveUploadedImage(updates.image, colId)
              : existingCustom.payload.image;
          if (
            updates.image !== undefined &&
            existingCustom.payload?.image &&
            existingCustom.payload.image !== nextImage
          ) {
            await deleteUploadedImageFile(existingCustom.payload.image);
          }

          existingCustom.payload = {
            ...existingCustom.payload,
            ...updates,
            image: nextImage,
            coverExpiresAt: null,
          };
          existingCustom.markModified("payload");
          await existingCustom.save();
        } else {
          const { image, ...textUpdates } = updates;
          if (image !== undefined) {
            const prevSlot = await MediaSlot.findOne({ slotId: colId });
            if (image) {
              const storedImage = await saveUploadedImage(image, colId);
              if (prevSlot?.dataUrl && prevSlot.dataUrl !== storedImage) {
                await deleteUploadedImageFile(prevSlot.dataUrl);
              }
              await MediaSlot.findOneAndUpdate(
                { slotId: colId },
                {
                  $set: {
                    slotId: colId,
                    dataUrl: storedImage,
                    label: textUpdates.title || colId,
                    deleted: false,
                    uploadedAt: now,
                    expiresAt: null,
                  },
                },
                { upsert: true }
              );
            } else if (prevSlot) {
              if (prevSlot.dataUrl) {
                await deleteUploadedImageFile(prevSlot.dataUrl);
              }
              await MediaSlot.findOneAndUpdate(
                { _id: prevSlot._id },
                { $set: { dataUrl: "", deleted: true, uploadedAt: null, expiresAt: null } }
              );
            }
          }
          config.collectionOverrides = {
            ...(config.collectionOverrides || {}),
            [colId]: {
              ...((config.collectionOverrides || {})[colId] || {}),
              ...textUpdates,
            },
          };
          config.markModified("collectionOverrides");
          await config.save();
        }
        break;
      }

      case "removeCollection":
      case "removeCustomCollection": {
        const { colId } = payload;
        const prevSlot = await MediaSlot.findOne({ slotId: colId });
        if (prevSlot?.dataUrl) await deleteUploadedImageFile(prevSlot.dataUrl);
        await MediaSlot.deleteOne({ slotId: colId });

        const prevItem = await CustomItem.findOne({ kind: "collection", itemId: colId });
        if (prevItem?.payload?.image) await deleteUploadedImageFile(prevItem.payload.image);
        const deletedCol = await CustomItem.deleteOne({
          kind: "collection",
          itemId: colId,
        });
        if (config.collectionOverrides && config.collectionOverrides[colId]) {
          delete config.collectionOverrides[colId];
          config.markModified("collectionOverrides");
          await config.save();
        }
        if (deletedCol.deletedCount === 0) {
          if (!config.hiddenCollectionIds) config.hiddenCollectionIds = [];
          if (!config.hiddenCollectionIds.includes(colId)) {
            config.hiddenCollectionIds.push(colId);
            await config.save();
          }
        }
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
    return NextResponse.json({ ok: true, dbConnected: true, state });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err.message || "Failed to update MongoDB store." },
      { status: 500 }
    );
  }
}
