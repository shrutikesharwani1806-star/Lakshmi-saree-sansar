import fs from "node:fs";
import path from "node:path";
import bcrypt from "bcryptjs";
import { CUSTOMER_REVIEWS } from "@/data/catalog";
import {
  CONSTANT_SLOT_IDS,
  DEFAULT_RAIL_CARDS,
  isPermanentCoverOrShopSlot,
} from "@/data/railDefaults";
import { THREE_MONTHS_MS } from "@/lib/storeServer";

const DATA_DIR = path.join(process.cwd(), ".lss-data");
const DB_FILE = path.join(DATA_DIR, "db.json");

function createInitialDb() {
  return {
    users: [],
    reviews: [],
    deletedReviewIds: [],
    uploads: {},
    deletedSlots: {},
    slotTextOverrides: {},
    customDresses: [],
    dressOverrides: {},
    hiddenDressIds: [],
    railCards: DEFAULT_RAIL_CARDS,
    customCategories: [],
    customCollections: [],
    expiredLog: [],
  };
}

function readDb() {
  try {
    if (!fs.existsSync(DB_FILE)) {
      return createInitialDb();
    }
    const raw = fs.readFileSync(DB_FILE, "utf8");
    const parsed = JSON.parse(raw);
    const base = createInitialDb();
    return {
      ...base,
      ...parsed,
      railCards:
        Array.isArray(parsed.railCards) && parsed.railCards.length > 0
          ? parsed.railCards
          : DEFAULT_RAIL_CARDS,
    };
  } catch {
    return createInitialDb();
  }
}

function writeDb(db) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.writeFileSync(DB_FILE, JSON.stringify(db), "utf8");
}

function normalizePhone(phone) {
  return String(phone || "").replace(/\D/g, "").slice(-10);
}

export async function registerLocalUser({ name, email, phone, password }) {
  const db = readDb();
  const cleanEmail = email.trim().toLowerCase();
  const cleanPhone = normalizePhone(phone);

  const duplicate = db.users.find(
    (u) => u.email === cleanEmail || u.phone === cleanPhone
  );
  if (duplicate) {
    return {
      ok: false,
      status: 409,
      error: "An account with this email or mobile number already exists.",
    };
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const role = db.users.length === 0 ? "admin" : "user";
  const created = {
    id: `local-user-${Date.now()}`,
    name: name.trim(),
    email: cleanEmail,
    phone: cleanPhone,
    passwordHash,
    role,
    createdAt: new Date().toISOString(),
    lastLoginAt: new Date().toISOString(),
  };

  db.users.push(created);
  writeDb(db);

  return {
    ok: true,
    user: {
      id: created.id,
      name: created.name,
      email: created.email,
      phone: created.phone,
      role: created.role,
      loggedInAt: Date.now(),
    },
  };
}

export async function loginLocalUser({ identifier, password }) {
  const db = readDb();
  const raw = identifier.trim();
  const lowerEmail = raw.toLowerCase();
  const cleanPhone = normalizePhone(raw);

  const found = db.users.find(
    (u) =>
      u.email === lowerEmail ||
      (cleanPhone.length >= 10 && u.phone === cleanPhone)
  );
  if (!found) {
    return {
      ok: false,
      status: 401,
      error: "No account found with that email or mobile number.",
    };
  }

  const match = await bcrypt.compare(password, found.passwordHash);
  if (!match) {
    return {
      ok: false,
      status: 401,
      error: "Incorrect password. Please try again.",
    };
  }

  const role = found.role === "admin" ? "admin" : "user";
  found.lastLoginAt = new Date().toISOString();
  writeDb(db);

  return {
    ok: true,
    user: {
      id: found.id,
      name: found.name,
      email: found.email,
      phone: found.phone,
      role,
      loggedInAt: Date.now(),
    },
  };
}

export function getLocalUserInfo(userId) {
  const db = readDb();
  const found = userId ? db.users.find((u) => u.id === userId) : null;
  return {
    userCount: db.users.length,
    user: found
      ? {
          id: found.id,
          name: found.name,
          email: found.email,
          phone: found.phone,
          role: found.role === "admin" ? "admin" : "user",
        }
      : null,
  };
}

export function listLocalUsers() {
  const db = readDb();
  return db.users.map((u) => ({
    id: u.id,
    name: u.name,
    email: u.email,
    phone: u.phone,
    role: u.role,
    createdAt: u.createdAt,
    lastLoginAt: u.lastLoginAt,
  }));
}

export function updateLocalUserRole(userId, role) {
  const db = readDb();
  const idx = db.users.findIndex((u) => u.id === userId);
  if (idx === -1) {
    return { ok: false, status: 404, error: "User not found." };
  }
  if (role === "user") {
    const adminCount = db.users.filter((u) => u.role === "admin").length;
    if (db.users[idx].role === "admin" && adminCount <= 1) {
      return {
        ok: false,
        status: 400,
        error: "At least one Admin account must remain.",
      };
    }
  }
  db.users[idx].role = role;
  writeDb(db);
  const u = db.users[idx];
  return {
    ok: true,
    user: {
      id: u.id,
      name: u.name,
      email: u.email,
      phone: u.phone,
      role: u.role,
      createdAt: u.createdAt,
      lastLoginAt: u.lastLoginAt,
    },
  };
}

export function readAndPurgeLocalStoreState() {
  const db = readDb();
  const now = Date.now();
  const newlyExpired = [];
  let changed = false;

  const nextUploads = {};
  for (const [key, entry] of Object.entries(db.uploads || {})) {
    if (
      !isPermanentCoverOrShopSlot(key) &&
      entry &&
      entry.expiresAt &&
      now >= entry.expiresAt
    ) {
      newlyExpired.push({
        id: key,
        label: entry.label || key,
        expiredAt: now,
      });
      changed = true;
    } else if (entry) {
      nextUploads[key] = entry;
    }
  }

  const nextCustomDresses = (db.customDresses || []).filter((dress) => {
    if (dress.expiresAt && now >= dress.expiresAt) {
      newlyExpired.push({
        id: dress.id,
        label: dress.name,
        expiredAt: now,
      });
      changed = true;
      return false;
    }
    return true;
  });

  const nextCustomCollections = db.customCollections || [];

  const nextRailCards = (db.railCards || DEFAULT_RAIL_CARDS).filter((card) => {
    if (card.expiresAt && now >= card.expiresAt) {
      newlyExpired.push({
        id: card.id,
        label: `${card.title} (Rail Card)`,
        expiredAt: now,
      });
      changed = true;
      return false;
    }
    return true;
  });

  const nextCustomCategories = (db.customCategories || []).filter((cat) => {
    if (cat.expiresAt && now >= cat.expiresAt) {
      newlyExpired.push({
        id: cat.id,
        label: `${cat.name} (Category Card)`,
        expiredAt: now,
      });
      changed = true;
      return false;
    }
    return true;
  });

  if (changed) {
    db.uploads = nextUploads;
    db.customDresses = nextCustomDresses;
    db.customCollections = nextCustomCollections;
    db.railCards =
      nextRailCards.length > 0 ? nextRailCards : DEFAULT_RAIL_CARDS;
    db.customCategories = nextCustomCategories;
    db.expiredLog = [...newlyExpired, ...(db.expiredLog || [])].slice(0, 15);
    writeDb(db);
  }

  return {
    uploads: db.uploads || {},
    deletedSlots: db.deletedSlots || {},
    slotTextOverrides: db.slotTextOverrides || {},
    customDresses: db.customDresses || [],
    dressOverrides: db.dressOverrides || {},
    hiddenDressIds: db.hiddenDressIds || [],
    railCards:
      db.railCards && db.railCards.length > 0
        ? db.railCards
        : DEFAULT_RAIL_CARDS,
    customCategories: db.customCategories || [],
    customCollections: db.customCollections || [],
    expiredLog: db.expiredLog || [],
  };
}

export function applyLocalStoreMutation(action, payload = {}) {
  const db = readDb();
  const now = Date.now();

  switch (action) {
    case "uploadSlotImage": {
      const { targetId, label, dataUrl } = payload;
      const expiresAt = isPermanentCoverOrShopSlot(targetId)
        ? null
        : now + THREE_MONTHS_MS;
      db.uploads[targetId] = {
        dataUrl,
        label: label || targetId,
        uploadedAt: now,
        expiresAt,
      };
      if (db.deletedSlots[targetId]) {
        delete db.deletedSlots[targetId];
      }
      db.customDresses = (db.customDresses || []).map((d) =>
        d.id === targetId
          ? {
              ...d,
              image: dataUrl,
              uploadedAt: now,
              expiresAt,
            }
          : d
      );
      db.railCards = (db.railCards || DEFAULT_RAIL_CARDS).map((c) =>
        c.id === targetId
          ? {
              ...c,
              image: dataUrl,
              uploadedAt: now,
              expiresAt,
            }
          : c
      );
      break;
    }

    case "deleteImageSlot": {
      const { targetId } = payload;
      if (CONSTANT_SLOT_IDS.includes(targetId)) {
        return {
          ok: false,
          status: 400,
          error: "Shop and owner photos are constant and cannot be deleted.",
        };
      }
      delete db.uploads[targetId];
      if (targetId !== "site-hero") {
        db.deletedSlots[targetId] = true;
        db.customDresses = (db.customDresses || []).map((d) =>
          d.id === targetId ? { ...d, image: "", uploadedAt: null, expiresAt: null } : d
        );
        db.railCards = (db.railCards || DEFAULT_RAIL_CARDS).map((c) =>
          c.id === targetId ? { ...c, image: "", uploadedAt: null, expiresAt: null } : c
        );
      }
      break;
    }

    case "removeSlotImage": {
      delete db.uploads[payload.targetId];
      break;
    }

    case "updateSlotText": {
      const { targetId, textFields } = payload;
      db.slotTextOverrides[targetId] = {
        ...(db.slotTextOverrides[targetId] || {}),
        ...textFields,
      };
      db.railCards = (db.railCards || DEFAULT_RAIL_CARDS).map((c) =>
        c.id === targetId ? { ...c, ...textFields } : c
      );
      break;
    }

    case "addCustomDress": {
      const dress = payload.dress;
      db.customDresses = [
        dress,
        ...(db.customDresses || []).filter((d) => d.id !== dress.id),
      ];
      break;
    }

    case "editDressCard": {
      const { dressId, updates } = payload;
      const idx = (db.customDresses || []).findIndex((d) => d.id === dressId);
      if (idx !== -1) {
        const isNewImage = updates.image && updates.image.startsWith("data:");
        db.customDresses[idx] = {
          ...db.customDresses[idx],
          ...updates,
          uploadedAt: isNewImage ? now : db.customDresses[idx].uploadedAt,
          expiresAt: isNewImage
            ? now + THREE_MONTHS_MS
            : db.customDresses[idx].expiresAt,
        };
        if (updates.image && db.deletedSlots[dressId]) {
          delete db.deletedSlots[dressId];
        }
      } else {
        const { image, ...textUpdates } = updates;
        if (image !== undefined) {
          if (image) {
            db.uploads[dressId] = {
              dataUrl: image,
              label: textUpdates.name || dressId,
              uploadedAt: now,
              expiresAt: now + THREE_MONTHS_MS,
            };
            delete db.deletedSlots[dressId];
          } else {
            delete db.uploads[dressId];
          }
        }
        db.dressOverrides[dressId] = {
          ...(db.dressOverrides[dressId] || {}),
          ...textUpdates,
        };
      }
      break;
    }

    case "removeDressCard":
    case "removeCustomDress": {
      const { dressId } = payload;
      delete db.uploads[dressId];
      if (db.dressOverrides && db.dressOverrides[dressId]) {
        delete db.dressOverrides[dressId];
      }
      const prevLen = (db.customDresses || []).length;
      db.customDresses = (db.customDresses || []).filter((d) => d.id !== dressId);
      if (db.customDresses.length === prevLen && !db.hiddenDressIds.includes(dressId)) {
        db.hiddenDressIds.push(dressId);
      }
      break;
    }

    case "restoreHiddenDresses": {
      db.hiddenDressIds = [];
      break;
    }

    case "addRailCard": {
      const card = payload.card;
      db.railCards = [...(db.railCards || DEFAULT_RAIL_CARDS), card];
      break;
    }

    case "updateRailCard": {
      const { cardId, updates } = payload;
      db.railCards = (db.railCards || DEFAULT_RAIL_CARDS).map((c) => {
        if (c.id !== cardId) return c;
        const isNewDataUrl = updates.image && updates.image.startsWith("data:");
        return {
          ...c,
          ...updates,
          uploadedAt: isNewDataUrl ? now : c.uploadedAt,
          expiresAt: isNewDataUrl ? now + THREE_MONTHS_MS : c.expiresAt,
        };
      });
      if (updates.image) {
        delete db.deletedSlots[cardId];
      }
      break;
    }

    case "removeRailCard": {
      delete db.uploads[payload.cardId];
      db.railCards = (db.railCards || DEFAULT_RAIL_CARDS).filter(
        (c) => c.id !== payload.cardId
      );
      break;
    }

    case "resetRailCards": {
      db.railCards = DEFAULT_RAIL_CARDS;
      break;
    }

    case "addCustomCategory": {
      db.customCategories = [...(db.customCategories || []), payload.category];
      break;
    }

    case "removeCustomCategory": {
      delete db.uploads[payload.catId];
      db.customCategories = (db.customCategories || []).filter(
        (c) => c.id !== payload.catId
      );
      break;
    }

    case "addCustomCollection": {
      db.customCollections = [payload.collection, ...(db.customCollections || [])];
      break;
    }

    case "removeCustomCollection": {
      delete db.uploads[payload.colId];
      db.customCollections = (db.customCollections || []).filter(
        (c) => c.id !== payload.colId
      );
      break;
    }

    case "simulateImageAgeDays": {
      const { kind, id, ageDays } = payload;
      const simulatedUploadedAt = now - ageDays * 24 * 60 * 60 * 1000;
      const simulatedExpiresAt = simulatedUploadedAt + THREE_MONTHS_MS;
      if (kind === "slot" && db.uploads[id]) {
        db.uploads[id].uploadedAt = simulatedUploadedAt;
        db.uploads[id].expiresAt = simulatedExpiresAt;
      } else if (kind === "dress") {
        db.customDresses = (db.customDresses || []).map((d) =>
          d.id === id
            ? {
                ...d,
                uploadedAt: simulatedUploadedAt,
                expiresAt: simulatedExpiresAt,
              }
            : d
        );
      }
      break;
    }

    case "clearExpiredLog": {
      db.expiredLog = [];
      break;
    }

    default:
      return { ok: false, status: 400, error: `Unknown store action: ${action}` };
  }

  writeDb(db);
  return { ok: true, state: readAndPurgeLocalStoreState() };
}

export function listLocalReviews() {
  const db = readDb();
  const deletedIds = new Set(db.deletedReviewIds || []);
  const customList = (db.reviews || []).filter((r) => !deletedIds.has(r.id));
  const baseList = CUSTOMER_REVIEWS.filter((r) => !deletedIds.has(r.id));
  return [...customList, ...baseList];
}

export function addLocalReview({ name, location, tag, rating, quote }) {
  const db = readDb();
  const newReview = {
    id: `rev-${Date.now()}`,
    name,
    location,
    tag,
    rating,
    quote,
  };
  db.reviews = [newReview, ...(db.reviews || [])];
  writeDb(db);
  return newReview;
}

export function deleteLocalReview(id) {
  const db = readDb();
  db.reviews = (db.reviews || []).filter((r) => r.id !== id);
  if (!db.deletedReviewIds.includes(id)) {
    db.deletedReviewIds.push(id);
  }
  writeDb(db);
}
