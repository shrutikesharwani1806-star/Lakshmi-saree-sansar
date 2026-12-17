"use client";

import { createContext, useContext, useEffect, useMemo, useRef, useState } from "react";
import {
  CATEGORIES,
  COLLECTIONS,
  CUSTOMER_REVIEWS,
  HERITAGE_EDIT,
  PRODUCTS,
  STORE_INFO,
  STYLING_LOOKS,
  getSuggestedDescription,
} from "@/data/catalog";
import {
  CONSTANT_SLOT_IDS,
  COVER_SLOT_IDS,
  DEFAULT_RAIL_CARDS,
  isPermanentCoverOrShopSlot,
} from "@/data/railDefaults";

export { CONSTANT_SLOT_IDS, COVER_SLOT_IDS, DEFAULT_RAIL_CARDS, isPermanentCoverOrShopSlot };

const THREE_MONTHS_MS = 90 * 24 * 60 * 60 * 1000; // 90 days (~3 months)
const EXPIRY_WARNING_MS = 14 * 24 * 60 * 60 * 1000; // Notify within last 14 days

// Frontend password hashing using Web Crypto SHA-256 (with safe deterministic fallback)
async function hashPassword(plainText, salt = "lss-dhanpuri-2024") {
  const input = `${salt}:${plainText}`;
  if (typeof window !== "undefined" && window.crypto?.subtle) {
    const encoded = new TextEncoder().encode(input);
    const digest = await window.crypto.subtle.digest("SHA-256", encoded);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
  }
  let hash = 2166136261;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return `fb-${(hash >>> 0).toString(16)}`;
}

const DEFAULT_RAIL_CARDS_UNUSED = null;

const STORAGE_KEYS = {
  shortlist: "lss_shortlist",
  users: "lss_users",
  authSession: "lss_auth_session",
  uploads: "lss_owner_uploads",
  deletedSlots: "lss_owner_deleted_slots",
  slotTextOverrides: "lss_owner_slot_text_overrides",
  customDresses: "lss_owner_custom_dresses",
  dressOverrides: "lss_owner_dress_overrides",
  hiddenDressIds: "lss_owner_hidden_dresses",
  railCards: "lss_owner_rail_cards",
  customCategories: "lss_owner_custom_categories",
  customCollections: "lss_owner_custom_collections",
  expiredLog: "lss_owner_expired_log",
  customReviews: "lss_customer_reviews",
  deletedReviewIds: "lss_deleted_review_ids",
};

function safeRead(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function safeWrite(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

function normalizePhone(phone) {
  return String(phone || "").replace(/\D/g, "").slice(-10);
}

const StoreContext = createContext(null);

export function StoreProvider({ children }) {
  const [wishlist, setWishlist] = useState([]);
  const [toast, setToast] = useState(null);
  const [searchOpen, setSearchOpen] = useState(false);

  // MongoDB + local fallback state
  const [dbConnected, setDbConnected] = useState(null);
  const [dbError, setDbError] = useState("");
  const [serverReviews, setServerReviews] = useState(null);
  const [users, setUsers] = useState([]);
  const [userCount, setUserCount] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);

  // Reviews state (Admin can delete any review)
  const [customReviews, setCustomReviews] = useState([]);
  const [deletedReviewIds, setDeletedReviewIds] = useState([]);

  // Media & Catalog state
  const [uploads, setUploads] = useState({});
  const [deletedSlots, setDeletedSlots] = useState({});
  const [slotTextOverrides, setSlotTextOverrides] = useState({});
  const [customDresses, setCustomDresses] = useState([]);
  const [dressOverrides, setDressOverrides] = useState({});
  const [hiddenDressIds, setHiddenDressIds] = useState([]);
  const [railCards, setRailCards] = useState(DEFAULT_RAIL_CARDS);
  const [customCategories, setCustomCategories] = useState([]);
  const [customCollections, setCustomCollections] = useState([]);
  const [expiredLog, setExpiredLog] = useState([]);
  const [hydrated, setHydrated] = useState(false);

  // Global active admin slot editor (long press or camera icon)
  const [activeImageAction, setActiveImageAction] = useState(null);
  const mutationQueueRef = useRef(Promise.resolve());

  const showToast = (message) => {
    setToast(message);
    setTimeout(() => {
      setToast((prev) => (prev === message ? null : prev));
    }, 3200);
  };

  // Purge any uploaded images whose 3-month (90-day) lifetime has elapsed
  const purgeExpiredMedia = (
    currentUploads,
    currentCustomDresses,
    currentCustomCollections,
    currentRailCards,
    currentCustomCategories,
    currentLog
  ) => {
    const now = Date.now();
    const newlyExpired = [];

    const nextUploads = {};
    Object.entries(currentUploads).forEach(([key, entry]) => {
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
      } else if (entry) {
        nextUploads[key] = entry;
      }
    });

    const nextCustomDresses = currentCustomDresses.filter((dress) => {
      if (dress.expiresAt && now >= dress.expiresAt) {
        newlyExpired.push({
          id: dress.id,
          label: dress.name,
          expiredAt: now,
        });
        return false;
      }
      return true;
    });

    const nextCustomCollections = currentCustomCollections;

    const nextRailCards = currentRailCards.filter((card) => {
      if (card.expiresAt && now >= card.expiresAt) {
        newlyExpired.push({
          id: card.id,
          label: `${card.title} (Rail Card)`,
          expiredAt: now,
        });
        return false;
      }
      return true;
    });

    const nextCustomCategories = (currentCustomCategories || []).filter((cat) => {
      if (cat.expiresAt && now >= cat.expiresAt) {
        newlyExpired.push({
          id: cat.id,
          label: `${cat.name} (Category Card)`,
          expiredAt: now,
        });
        return false;
      }
      return true;
    });

    const nextLog =
      newlyExpired.length > 0
        ? [...newlyExpired, ...currentLog].slice(0, 15)
        : currentLog;

    return {
      changed: newlyExpired.length > 0,
      newlyExpired,
      nextUploads,
      nextCustomDresses,
      nextCustomCollections,
      nextRailCards:
        nextRailCards.length > 0 ? nextRailCards : DEFAULT_RAIL_CARDS,
      nextCustomCategories,
      nextLog,
    };
  };

  const applyServerStoreState = (s) => {
    if (!s) return;
    if (s.uploads) setUploads(s.uploads);
    if (s.deletedSlots) setDeletedSlots(s.deletedSlots);
    if (s.slotTextOverrides) setSlotTextOverrides(s.slotTextOverrides);
    if (Array.isArray(s.customDresses)) setCustomDresses(s.customDresses);
    if (s.dressOverrides) setDressOverrides(s.dressOverrides);
    if (Array.isArray(s.hiddenDressIds)) setHiddenDressIds(s.hiddenDressIds);
    if (Array.isArray(s.railCards) && s.railCards.length > 0) {
      setRailCards(s.railCards);
    }
    if (Array.isArray(s.customCategories)) setCustomCategories(s.customCategories);
    if (Array.isArray(s.customCollections)) setCustomCollections(s.customCollections);
    if (Array.isArray(s.expiredLog)) setExpiredLog(s.expiredLog);
  };

  const syncStoreMutation = (action, payload = {}) => {
    mutationQueueRef.current = mutationQueueRef.current.then(async () => {
      try {
        const res = await fetch("/api/store/mutate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action, payload }),
        });
        const data = await res.json();
        if (res.ok && data.ok && data.state) {
          setDbConnected(Boolean(data.dbConnected));
          setDbError(
            data.dbConnected
              ? ""
              : "Using local server persistence until MongoDB Atlas connects."
          );
          applyServerStoreState(data.state);
        } else if (res.status >= 500) {
          setDbConnected(false);
        }
      } catch {
        // keep optimistic local state if network fails
      }
    });
    return mutationQueueRef.current;
  };

  const syncLiveData = async (notify = false) => {
    try {
      const [meRes, revRes, storeRes] = await Promise.all([
        fetch("/api/auth/me"),
        fetch("/api/reviews"),
        fetch("/api/store"),
      ]);
      const [meData, revData, storeData] = await Promise.all([
        meRes.json().catch(() => ({})),
        revRes.json().catch(() => ({})),
        storeRes.json().catch(() => ({})),
      ]);

      if (meRes.ok && meData.ok) {
        const resolvedDb =
          typeof storeData.dbConnected === "boolean"
            ? storeData.dbConnected
            : typeof revData.dbConnected === "boolean"
            ? revData.dbConnected
            : meData.dbConnected;
        if (typeof resolvedDb === "boolean") {
          setDbConnected(resolvedDb);
          setDbError(
            resolvedDb
              ? ""
              : meData.error ||
                  "MongoDB Atlas IP not whitelisted yet (using local server persistence)."
          );
        }
        if (typeof meData.userCount === "number") {
          setUserCount(meData.userCount);
        }
        if (meData.user) {
          setCurrentUser(meData.user);
          safeWrite(STORAGE_KEYS.authSession, meData.user);
        } else {
          setCurrentUser(null);
          try {
            localStorage.removeItem(STORAGE_KEYS.authSession);
          } catch {
            // ignore
          }
        }
        if (notify) {
          showToast(
            resolvedDb
              ? "Connected to MongoDB Atlas!"
              : "Atlas still unreachable — whitelist your IP in MongoDB Atlas Network Access."
          );
        }
      } else {
        setDbConnected(false);
        setDbError(meData.error || "MongoDB Atlas not reachable yet.");
        if (notify) {
          showToast("MongoDB Atlas not reachable yet.");
        }
      }

      if (revRes.ok && Array.isArray(revData.reviews)) {
        setServerReviews(revData.reviews);
      }

      if (storeRes.ok && storeData.state) {
        applyServerStoreState(storeData.state);
      }
    } catch (err) {
      setDbConnected(false);
      setDbError(err?.message || "MongoDB connection failed.");
      if (notify) {
        showToast("MongoDB connection check failed.");
      }
    }
  };

  useEffect(() => {
    const savedShortlist = safeRead(STORAGE_KEYS.shortlist, []);
    const savedUsers = safeRead(STORAGE_KEYS.users, []);
    const savedSession = safeRead(STORAGE_KEYS.authSession, null);
    const savedCustomReviews = safeRead(STORAGE_KEYS.customReviews, []);
    const savedDeletedReviews = safeRead(STORAGE_KEYS.deletedReviewIds, []);
    const savedUploads = safeRead(STORAGE_KEYS.uploads, {});
    const savedDeleted = safeRead(STORAGE_KEYS.deletedSlots, {});
    const savedSlotTexts = safeRead(STORAGE_KEYS.slotTextOverrides, {});
    const savedDresses = safeRead(STORAGE_KEYS.customDresses, []);
    const savedOverrides = safeRead(STORAGE_KEYS.dressOverrides, {});
    const savedHidden = safeRead(STORAGE_KEYS.hiddenDressIds, []);
    const savedRail = safeRead(STORAGE_KEYS.railCards, DEFAULT_RAIL_CARDS);
    const savedCustomCategories = safeRead(STORAGE_KEYS.customCategories, []);
    const savedCollections = safeRead(STORAGE_KEYS.customCollections, []);
    const savedLog = safeRead(STORAGE_KEYS.expiredLog, []);

    const cleaned = purgeExpiredMedia(
      savedUploads,
      savedDresses,
      savedCollections,
      Array.isArray(savedRail) && savedRail.length > 0
        ? savedRail
        : DEFAULT_RAIL_CARDS,
      Array.isArray(savedCustomCategories) ? savedCustomCategories : [],
      savedLog
    );

    setWishlist(savedShortlist);
    setUsers(Array.isArray(savedUsers) ? savedUsers : []);
    setCurrentUser(savedSession || null);
    setCustomReviews(Array.isArray(savedCustomReviews) ? savedCustomReviews : []);
    setDeletedReviewIds(
      Array.isArray(savedDeletedReviews) ? savedDeletedReviews : []
    );
    setUploads(cleaned.nextUploads);
    setDeletedSlots(savedDeleted);
    setSlotTextOverrides(savedSlotTexts);
    setCustomDresses(cleaned.nextCustomDresses);
    setDressOverrides(savedOverrides);
    setHiddenDressIds(savedHidden);
    setRailCards(cleaned.nextRailCards);
    setCustomCategories(cleaned.nextCustomCategories);
    setCustomCollections(cleaned.nextCustomCollections);
    setExpiredLog(cleaned.nextLog);
    setHydrated(true);

    const syncTimer = setTimeout(() => {
      syncLiveData(false);
    }, 50);
    return () => clearTimeout(syncTimer);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    safeWrite(STORAGE_KEYS.shortlist, wishlist);
  }, [wishlist, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    safeWrite(STORAGE_KEYS.users, users);
  }, [users, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    safeWrite(STORAGE_KEYS.customReviews, customReviews);
  }, [customReviews, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    safeWrite(STORAGE_KEYS.deletedReviewIds, deletedReviewIds);
  }, [deletedReviewIds, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    safeWrite(STORAGE_KEYS.uploads, uploads);
  }, [uploads, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    safeWrite(STORAGE_KEYS.deletedSlots, deletedSlots);
  }, [deletedSlots, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    safeWrite(STORAGE_KEYS.slotTextOverrides, slotTextOverrides);
  }, [slotTextOverrides, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    safeWrite(STORAGE_KEYS.customDresses, customDresses);
  }, [customDresses, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    safeWrite(STORAGE_KEYS.dressOverrides, dressOverrides);
  }, [dressOverrides, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    safeWrite(STORAGE_KEYS.hiddenDressIds, hiddenDressIds);
  }, [hiddenDressIds, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    safeWrite(STORAGE_KEYS.railCards, railCards);
  }, [railCards, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    safeWrite(STORAGE_KEYS.customCollections, customCollections);
  }, [customCollections, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    safeWrite(STORAGE_KEYS.customCategories, customCategories);
  }, [customCategories, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    safeWrite(STORAGE_KEYS.expiredLog, expiredLog);
  }, [expiredLog, hydrated]);

  // Periodic check every 60s for 3-month expiry
  useEffect(() => {
    if (!hydrated) return;
    const interval = setInterval(() => {
      const cleaned = purgeExpiredMedia(
        uploads,
        customDresses,
        customCollections,
        railCards,
        customCategories,
        expiredLog
      );
      if (cleaned.changed) {
        setUploads(cleaned.nextUploads);
        setCustomDresses(cleaned.nextCustomDresses);
        setCustomCollections(cleaned.nextCustomCollections);
        setRailCards(cleaned.nextRailCards);
        setCustomCategories(cleaned.nextCustomCategories);
        setExpiredLog(cleaned.nextLog);
      }
    }, 60000);
    return () => clearInterval(interval);
  }, [
    hydrated,
    uploads,
    customDresses,
    customCollections,
    railCards,
    customCategories,
    expiredLog,
  ]);

  // Shortlist actions
  const toggleWishlist = (product) => {
    setWishlist((prev) => {
      const exists = prev.some((item) => item.id === product.id);
      if (exists) {
        showToast(`Removed "${product.name}" from shortlist`);
        return prev.filter((item) => item.id !== product.id);
      }
      showToast(`Saved "${product.name}" to your shortlist`);
      return [...prev, product];
    });
  };

  const isInWishlist = (productId) =>
    wishlist.some((item) => item.id === productId);

  // Auth: Register (MongoDB Atlas primary + local fallback if DB unavailable)
  const registerUser = async ({ name, email, phone, password }) => {
    const cleanEmail = email.trim().toLowerCase();
    const cleanPhone = normalizePhone(phone);

    if (!name.trim()) {
      return { ok: false, error: "Please enter your name." };
    }
    if (!cleanEmail) {
      return { ok: false, error: "Please enter a valid email address." };
    }
    if (cleanPhone.length < 10) {
      return { ok: false, error: "Please enter a 10-digit mobile number." };
    }
    if (password.length < 6) {
      return { ok: false, error: "Password must be at least 6 characters." };
    }

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email: cleanEmail, phone: cleanPhone, password }),
      });
      const data = await res.json();
      if (res.status < 500) {
        if (!res.ok || !data.ok) {
          const isDuplicate = res.status === 409 || Boolean(data.alreadyExists);
          if (isDuplicate) {
            showToast("Account already exists! Please sign in instead.");
          }
          return {
            ok: false,
            alreadyExists: isDuplicate,
            error: data.error || "Registration failed.",
          };
        }
        setDbConnected(Boolean(data.dbConnected));
        setDbError(data.dbConnected ? "" : "Using local server persistence until MongoDB Atlas connects.");
        safeWrite(STORAGE_KEYS.authSession, data.user);
        setCurrentUser(data.user);
        setUserCount((prev) => (typeof prev === "number" ? prev + 1 : 1));
        showToast(
          data.role === "admin"
            ? `Registered as Admin: ${data.user.name}`
            : `Welcome, ${data.user.name}! Registered as User.`
        );
        return { ok: true, role: data.role, token: data.token };
      }
      setDbConnected(false);
      setDbError(data.error || "MongoDB connection unavailable.");
    } catch {
      // fallback below if network error
    }

    const currentUsers = safeRead(STORAGE_KEYS.users, users);
    const duplicate = currentUsers.find(
      (u) => u.email === cleanEmail || u.phone === cleanPhone
    );
    if (duplicate) {
      showToast("Account already exists! Please sign in instead.");
      return {
        ok: false,
        alreadyExists: true,
        error: "Account already exists with this email or mobile number. Please sign in instead.",
      };
    }

    const role = currentUsers.length === 0 ? "admin" : "user";
    const passwordHash = await hashPassword(password);
    const newUser = {
      id: `user-${Date.now()}`,
      name: name.trim(),
      email: cleanEmail,
      phone: cleanPhone,
      passwordHash,
      role,
      createdAt: Date.now(),
    };

    const nextUsers = [...currentUsers, newUser];
    const session = {
      id: newUser.id,
      name: newUser.name,
      email: newUser.email,
      phone: newUser.phone,
      role: newUser.role,
      loggedInAt: Date.now(),
    };

    safeWrite(STORAGE_KEYS.users, nextUsers);
    safeWrite(STORAGE_KEYS.authSession, session);
    setUsers(nextUsers);
    setCurrentUser(session);
    showToast(
      role === "admin"
        ? `Registered locally as Admin: ${newUser.name}`
        : `Welcome, ${newUser.name}! Registered locally as User.`
    );
    return { ok: true, role };
  };

  // Auth: Login with Email OR Mobile Number + Password (MongoDB primary + local fallback)
  const loginUser = async ({ identifier, password }) => {
    const raw = identifier.trim();
    const lowerEmail = raw.toLowerCase();
    const cleanPhone = normalizePhone(raw);

    if (!raw || !password) {
      return {
        ok: false,
        error: "Please enter your email or mobile number and password.",
      };
    }

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier: raw, password }),
      });
      const data = await res.json();
      if (res.status < 500) {
        if (!res.ok || !data.ok) {
          return { ok: false, error: data.error || "Sign in failed." };
        }
        setDbConnected(Boolean(data.dbConnected));
        setDbError(data.dbConnected ? "" : "Using local server persistence until MongoDB Atlas connects.");
        safeWrite(STORAGE_KEYS.authSession, data.user);
        setCurrentUser(data.user);
        showToast(
          data.role === "admin"
            ? `Signed in as Admin (${data.user.name})`
            : `Welcome back, ${data.user.name}!`
        );
        return { ok: true, role: data.role, token: data.token };
      }
      setDbConnected(false);
      setDbError(data.error || "MongoDB connection unavailable.");
    } catch {
      // fallback below
    }

    const currentUsers = safeRead(STORAGE_KEYS.users, users);
    const found = currentUsers.find(
      (u) =>
        u.email === lowerEmail ||
        (cleanPhone.length >= 10 && u.phone === cleanPhone)
    );
    if (!found) {
      return {
        ok: false,
        error: "No account found with that email or mobile number.",
      };
    }

    const enteredHash = await hashPassword(password);
    if (found.passwordHash !== enteredHash) {
      return { ok: false, error: "Incorrect password. Please try again." };
    }

    const role = found.role === "admin" ? "admin" : "user";
    const session = {
      id: found.id,
      name: found.name,
      email: found.email,
      phone: found.phone,
      role,
      loggedInAt: Date.now(),
    };
    safeWrite(STORAGE_KEYS.authSession, session);
    setCurrentUser(session);
    showToast(
      role === "admin"
        ? `Signed in as Admin (${found.name})`
        : `Welcome back, ${found.name}!`
    );
    return { ok: true, role };
  };

  const logoutUser = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } catch {
      // ignore
    }
    try {
      localStorage.removeItem(STORAGE_KEYS.authSession);
    } catch {
      // ignore
    }
    setCurrentUser(null);
    setActiveImageAction(null);
    showToast("Signed out");
  };

  const isLoggedIn = Boolean(currentUser);
  const isAdmin = currentUser?.role === "admin";

  // Reviews actions (All users can add, ONLY Admin can delete)
  const reviews = useMemo(() => {
    if (Array.isArray(serverReviews)) {
      return serverReviews;
    }
    return [...customReviews, ...CUSTOMER_REVIEWS].filter(
      (rev) => !deletedReviewIds.includes(rev.id)
    );
  }, [serverReviews, customReviews, deletedReviewIds]);

  const addReview = async ({ name, location, tag, rating, quote }) => {
    const newReview = {
      id: `rev-${Date.now()}`,
      name: name.trim(),
      location: location.trim() || "Dhanpuri",
      tag: tag.trim() || "Showroom Visit",
      rating: rating || 5,
      quote: quote.trim(),
    };

    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newReview),
      });
      const data = await res.json();
      if (res.ok && data.ok && data.review) {
        setServerReviews((prev) =>
          Array.isArray(prev) ? [data.review, ...prev] : [data.review, ...reviews]
        );
        showToast("Thank you! Your review has been saved.");
        return data.review;
      }
    } catch {
      // fallback to local state
    }

    setCustomReviews((prev) => [newReview, ...prev]);
    if (Array.isArray(serverReviews)) {
      setServerReviews((prev) => [newReview, ...(prev || [])]);
    }
    showToast("Thank you for sharing your review!");
    return newReview;
  };

  const deleteReview = async (reviewId) => {
    if (!isAdmin) return;
    setCustomReviews((prev) => prev.filter((r) => r.id !== reviewId));
    setDeletedReviewIds((prev) =>
      prev.includes(reviewId) ? prev : [...prev, reviewId]
    );
    if (Array.isArray(serverReviews)) {
      setServerReviews((prev) => (prev || []).filter((r) => r.id !== reviewId));
    }
    try {
      await fetch(`/api/reviews/${encodeURIComponent(reviewId)}`, {
        method: "DELETE",
      });
    } catch {
      // ignore
    }
    showToast("Review deleted by Admin");
  };

  // Upload or replace image on ANY slot (Admin only)
  // Cover & constant shop slots have expiresAt: null (only deleted/changed manually by owner)
  const uploadSlotImage = (targetId, label, dataUrl) => {
    if (!isAdmin) return false;
    const now = Date.now();
    const isPermanent = isPermanentCoverOrShopSlot(targetId);
    const nextExpiresAt = isPermanent ? null : now + THREE_MONTHS_MS;
    const newEntry = {
      dataUrl,
      label,
      uploadedAt: now,
      expiresAt: nextExpiresAt,
    };
    setUploads((prev) => ({
      ...prev,
      [targetId]: newEntry,
    }));
    syncStoreMutation("uploadSlotImage", { targetId, label, dataUrl });

    setDeletedSlots((prev) => {
      if (!prev[targetId]) return prev;
      const copy = { ...prev };
      delete copy[targetId];
      return copy;
    });

    setCustomDresses((prev) =>
      prev.map((d) =>
        d.id === targetId
          ? { ...d, image: dataUrl, uploadedAt: now, expiresAt: nextExpiresAt }
          : d
      )
    );
    setRailCards((prev) =>
      prev.map((c) =>
        c.id === targetId
          ? { ...c, image: dataUrl, uploadedAt: now, expiresAt: nextExpiresAt }
          : c
      )
    );

    showToast(`Updated photo for "${label}"`);
    return true;
  };

  const deleteImageSlot = (targetId, label = "") => {
    if (!isAdmin) return;
    if (CONSTANT_SLOT_IDS.includes(targetId)) {
      showToast("Shop and owner images remain constant and cannot be deleted.");
      return;
    }
    if (targetId === "site-hero") {
      removeSlotImage("site-hero");
      return;
    }
    setUploads((prev) => {
      if (!prev[targetId]) return prev;
      const copy = { ...prev };
      delete copy[targetId];
      return copy;
    });
    setDeletedSlots((prev) => ({ ...prev, [targetId]: true }));

    setCustomDresses((prev) =>
      prev.map((d) => (d.id === targetId ? { ...d, image: "" } : d))
    );
    setRailCards((prev) =>
      prev.map((c) => (c.id === targetId ? { ...c, image: "" } : c))
    );
    syncStoreMutation("deleteImageSlot", { targetId });

    showToast(
      `Deleted image${label ? ` from "${label}"` : ""}. Click the camera icon to add a new one.`
    );
  };

  const removeSlotImage = (targetId) => {
    if (!isAdmin) return;
    setUploads((prev) => {
      if (!prev[targetId]) return prev;
      const copy = { ...prev };
      delete copy[targetId];
      return copy;
    });
    const removedLabel = uploads[targetId]?.label || targetId;
    syncStoreMutation("removeSlotImage", { targetId });
    showToast(`Removed custom photo from "${removedLabel}"`);
  };

  const updateSlotText = (slotId, textUpdates) => {
    if (slotId.startsWith("rail-")) {
      updateRailCard(slotId, textUpdates);
      return;
    }
    setSlotTextOverrides((prev) => ({
      ...prev,
      [slotId]: {
        ...(prev[slotId] || {}),
        ...textUpdates,
      },
    }));
    syncStoreMutation("updateSlotText", { targetId: slotId, textFields: textUpdates });
    showToast("Updated card text");
  };

  const editDressCard = (dressId, updates) => {
    const isCustom = customDresses.some((d) => d.id === dressId);
    const now = Date.now();
    if (isCustom) {
      setCustomDresses((prev) =>
        prev.map((d) =>
          d.id === dressId
            ? {
                ...d,
                ...updates,
                uploadedAt: updates.image ? now : d.uploadedAt,
                expiresAt: updates.image ? now + THREE_MONTHS_MS : d.expiresAt,
              }
            : d
        )
      );
      if (updates.image) {
        setDeletedSlots((prev) => {
          const copy = { ...prev };
          delete copy[dressId];
          return copy;
        });
      }
    } else {
      const { image, ...textUpdates } = updates;
      if (image !== undefined) {
        if (image) {
          uploadSlotImage(dressId, textUpdates.name || dressId, image);
        } else {
          removeSlotImage(dressId);
        }
      }
      setDressOverrides((prev) => ({
        ...prev,
        [dressId]: {
          ...(prev[dressId] || {}),
          ...textUpdates,
        },
      }));
    }
    syncStoreMutation("editDressCard", { dressId, updates });
    showToast(`Saved changes to "${updates.name || "dress card"}"`);
    return true;
  };

  const removeDressCard = (dressId) => {
    if (!isAdmin) return;
    const isCustom = customDresses.some((d) => d.id === dressId);
    setUploads((prev) => {
      if (!prev[dressId]) return prev;
      const copy = { ...prev };
      delete copy[dressId];
      return copy;
    });
    setDressOverrides((prev) => {
      if (!prev[dressId]) return prev;
      const copy = { ...prev };
      delete copy[dressId];
      return copy;
    });
    if (isCustom) {
      const target = customDresses.find((d) => d.id === dressId);
      setCustomDresses((prev) => prev.filter((d) => d.id !== dressId));
      if (target) showToast(`Removed "${target.name}" from database`);
    } else {
      setHiddenDressIds((prev) =>
        prev.includes(dressId) ? prev : [...prev, dressId]
      );
      showToast("Removed card from storefront & database");
    }
    syncStoreMutation("removeDressCard", { dressId });
  };

  const restoreHiddenDresses = () => {
    setHiddenDressIds([]);
    syncStoreMutation("restoreHiddenDresses");
    showToast("Restored all default catalog cards");
  };

  const addRailCard = (cardInput) => {
    if (!isAdmin) return false;
    const now = Date.now();
    const uid = `${now}-${Math.random().toString(36).slice(2, 6)}`;
    const isDataUrl = cardInput.image?.startsWith("data:");
    const newCard = {
      id: `rail-${uid}`,
      badge: cardInput.badge?.trim() || "Collection",
      title: cardInput.title?.trim() || "New Arrival",
      subtitle: cardInput.subtitle?.trim() || "Lakshmi Saree Sansar",
      category: cardInput.category || "saree",
      image: cardInput.image,
      uploadedAt: isDataUrl ? now : null,
      expiresAt: isDataUrl ? now + THREE_MONTHS_MS : null,
    };
    setRailCards((prev) => [...prev, newCard]);
    syncStoreMutation("addRailCard", { card: newCard });
    showToast(`Added "${newCard.title}" to Dress Rail`);
    return true;
  };

  const updateRailCard = (cardId, updates) => {
    const now = Date.now();
    setRailCards((prev) =>
      prev.map((c) => {
        if (c.id !== cardId) return c;
        const isNewDataUrl = updates.image && updates.image.startsWith("data:");
        return {
          ...c,
          ...updates,
          uploadedAt: isNewDataUrl ? now : c.uploadedAt,
          expiresAt: isNewDataUrl ? now + THREE_MONTHS_MS : c.expiresAt,
        };
      })
    );
    syncStoreMutation("updateRailCard", { cardId, updates });
    if (updates.image) {
      setDeletedSlots((prev) => {
        if (!prev[cardId]) return prev;
        const copy = { ...prev };
        delete copy[cardId];
        return copy;
      });
    }
    showToast(`Updated rail card`);
    return true;
  };

  const removeRailCard = (cardId) => {
    if (!isAdmin) return;
    setUploads((prev) => {
      if (!prev[cardId]) return prev;
      const copy = { ...prev };
      delete copy[cardId];
      return copy;
    });
    setRailCards((prev) => prev.filter((c) => c.id !== cardId));
    syncStoreMutation("removeRailCard", { cardId });
    showToast("Removed card from Dress Rail & database");
  };

  const resetRailCards = () => {
    setRailCards(DEFAULT_RAIL_CARDS);
    syncStoreMutation("resetRailCards");
    showToast("Reset Dress Rail to default showroom cards");
  };

  const addCustomDress = (dressInput) => {
    if (!isAdmin) return false;
    const now = Date.now();
    const uid = `${now}-${Math.random().toString(36).slice(2, 6)}`;
    const safeName = String(dressInput?.name || "").trim() || "Couture Piece";
    const slugBase = safeName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
    const newDress = {
      id: `owner-dress-${uid}`,
      slug: `${slugBase || "couture-piece"}-${uid.slice(-6)}`,
      name: safeName,
      category: dressInput?.category || "saree",
      categoryLabel: dressInput?.categoryLabel || "Sarees",
      collectionId: dressInput?.collectionId || "",
      bestseller: Boolean(dressInput?.bestseller),
      featured: true,
      fabric: String(dressInput?.fabric || "").trim() || "Pure Handloom Silk",
      work:
        String(dressInput?.work || "").trim() || "Handcrafted Zari & Embroidery",
      color: String(dressInput?.color || "").trim() || "Royal Maroon & Gold",
      occasion:
        String(dressInput?.occasion || "").trim() || "Bridal & Festive",
      blouse:
        String(dressInput?.blouse || "").trim() || "Custom Boutique Tailoring",
      delivery: "Available at Dhanpuri Showroom",
      image: dressInput?.image || "",
      imageSlot: "Admin Uploaded Photo",
      motif: dressInput?.motif || "bridal",
      description:
        String(dressInput?.description || "").trim() ||
        getSuggestedDescription(
          dressInput?.category || "saree",
          safeName,
          String(dressInput?.fabric || "").trim()
        ),
      isOwnerUploaded: true,
      uploadedAt: now,
      expiresAt: now + THREE_MONTHS_MS,
    };

    setCustomDresses((prev) => [newDress, ...prev]);
    syncStoreMutation("addCustomDress", { dress: newDress });
    showToast(`Published "${newDress.name}"`);
    return true;
  };

  const removeCustomDress = (dressId) => {
    if (!isAdmin) return;
    const target = customDresses.find((d) => d.id === dressId);
    setUploads((prev) => {
      if (!prev[dressId]) return prev;
      const copy = { ...prev };
      delete copy[dressId];
      return copy;
    });
    setCustomDresses((prev) => prev.filter((d) => d.id !== dressId));
    syncStoreMutation("removeCustomDress", { dressId });
    if (target) showToast(`Removed "${target.name}" from database`);
  };

  const addCustomCollection = (colInput) => {
    if (!isAdmin) return false;
    const now = Date.now();
    const safeTitle = String(colInput?.title || "").trim() || "New Collection";
    const idBase = safeTitle
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
    const newCol = {
      id: `col-${idBase || "new"}-${now.toString().slice(-4)}`,
      title: safeTitle,
      eyebrow: String(colInput?.eyebrow || "").trim() || "New Collection",
      description:
        String(colInput?.description || "").trim() ||
        "Freshly curated seasonal collection from Lakshmi Saree Sansar.",
      categories: colInput?.categories?.length ? colInput.categories : ["saree"],
      motif: "bridal",
      image: colInput.image || "",
      imageSlot: "Admin Collection Cover",
      isOwnerCreated: true,
      coverUploadedAt: colInput.image ? now : null,
      coverExpiresAt: null,
    };
    setCustomCollections((prev) => [newCol, ...prev]);
    syncStoreMutation("addCustomCollection", { collection: newCol });
    showToast(`Added new collection "${newCol.title}"`);
    return true;
  };

  const removeCustomCollection = (colId) => {
    const target = customCollections.find((c) => c.id === colId);
    setCustomCollections((prev) => prev.filter((c) => c.id !== colId));
    syncStoreMutation("removeCustomCollection", { colId });
    if (target) showToast(`Removed collection "${target.title}"`);
  };

  const addCustomCategory = (catInput) => {
    if (!isAdmin) return false;
    const now = Date.now();
    const isDataUrl = catInput.image?.startsWith("data:");
    const id = `custom-cat-${now}`;
    const newCat = {
      id,
      slotId: id,
      name: catInput.name?.trim() || "New Category",
      countLabel: catInput.countLabel?.trim() || "New Collection",
      targetCategory: catInput.targetCategory || "saree",
      motif: "bridal",
      image: catInput.image || "",
      imageSlot: "Admin Category Photo",
      isCustom: true,
      uploadedAt: isDataUrl ? now : null,
      expiresAt: isDataUrl ? now + THREE_MONTHS_MS : null,
    };
    setCustomCategories((prev) => [...prev, newCat]);
    syncStoreMutation("addCustomCategory", { category: newCat });
    showToast(`Added "${newCat.name}" to Dress Categories`);
    return true;
  };

  const removeCustomCategory = (catId) => {
    const target = customCategories.find((c) => c.id === catId);
    setCustomCategories((prev) => prev.filter((c) => c.id !== catId));
    syncStoreMutation("removeCustomCategory", { catId });
    if (target) showToast(`Removed "${target.name}" card`);
  };

  const simulateImageAgeDays = (kind, id, ageDays) => {
    const simulatedUploadedAt = Date.now() - ageDays * 24 * 60 * 60 * 1000;
    const simulatedExpiresAt = simulatedUploadedAt + THREE_MONTHS_MS;

    if (kind === "slot") {
      setUploads((prev) => {
        if (!prev[id]) return prev;
        const updated = {
          ...prev,
          [id]: {
            ...prev[id],
            uploadedAt: simulatedUploadedAt,
            expiresAt: simulatedExpiresAt,
          },
        };
        const cleaned = purgeExpiredMedia(
          updated,
          customDresses,
          customCollections,
          railCards,
          customCategories,
          expiredLog
        );
        if (cleaned.changed) {
          setExpiredLog(cleaned.nextLog);
          showToast("3-month limit reached — photo deleted automatically!");
          return cleaned.nextUploads;
        }
        showToast(`Simulated ${ageDays} days old — expiry warning triggered!`);
        return updated;
      });
    } else if (kind === "dress") {
      setCustomDresses((prev) => {
        const updated = prev.map((d) =>
          d.id === id
            ? {
                ...d,
                uploadedAt: simulatedUploadedAt,
                expiresAt: simulatedExpiresAt,
              }
            : d
        );
        const cleaned = purgeExpiredMedia(
          uploads,
          updated,
          customCollections,
          railCards,
          customCategories,
          expiredLog
        );
        if (cleaned.changed) {
          setExpiredLog(cleaned.nextLog);
          showToast("3-month limit reached — dress photo deleted automatically!");
          return cleaned.nextCustomDresses;
        }
        showToast(`Simulated ${ageDays} days old — expiry warning triggered!`);
        return updated;
      });
    }
    syncStoreMutation("simulateImageAgeDays", { kind, id, ageDays });
  };

  const clearExpiredLog = () => {
    setExpiredLog([]);
    syncStoreMutation("clearExpiredLog");
  };

  const resolveSlotSrc = (slotId, fallbackSrc) => {
    if (deletedSlots[slotId]) return "";
    return uploads[slotId]?.dataUrl || fallbackSrc;
  };

  const dresses = useMemo(() => {
    const baseDresses = PRODUCTS.filter(
      (p) => !hiddenDressIds.includes(p.id)
    ).map((p) => {
      const override = uploads[p.id];
      const textOverride = dressOverrides[p.id] || {};
      const isDeleted = Boolean(deletedSlots[p.id]);
      return {
        ...p,
        ...textOverride,
        image: isDeleted ? "" : override ? override.dataUrl : p.image,
        imageExpiresAt: override ? override.expiresAt : null,
      };
    });
    return [
      ...customDresses.map((d) => ({
        ...d,
        image: deletedSlots[d.id] ? "" : uploads[d.id]?.dataUrl || d.image,
      })),
      ...baseDresses,
    ];
  }, [customDresses, uploads, dressOverrides, hiddenDressIds, deletedSlots]);

  const categoriesList = useMemo(() => {
    const base = CATEGORIES.map((cat) => {
      const slotId = `cat-${cat.id}`;
      const textOv = slotTextOverrides[slotId] || {};
      return {
        ...cat,
        ...textOv,
        slotId,
        targetCategory: cat.id,
        image: resolveSlotSrc(slotId, cat.image),
      };
    });
    const custom = customCategories.map((cat) => {
      const textOv = slotTextOverrides[cat.slotId] || {};
      return {
        ...cat,
        ...textOv,
        image: resolveSlotSrc(cat.slotId, cat.image),
      };
    });
    return [...base, ...custom];
  }, [customCategories, uploads, deletedSlots, slotTextOverrides]);

  const collections = useMemo(() => {
    const baseCols = COLLECTIONS.map((c) => ({
      ...c,
      ...(slotTextOverrides[c.id] || {}),
      image: resolveSlotSrc(c.id, c.image),
    }));
    return [
      ...customCollections.map((c) => ({
        ...c,
        image: deletedSlots[c.id] ? "" : uploads[c.id]?.dataUrl || c.image,
      })),
      ...baseCols,
    ];
  }, [customCollections, uploads, deletedSlots, slotTextOverrides]);

  const siteMedia = useMemo(() => {
    return {
      hero: resolveSlotSrc("site-hero", "/images/shop outside.jpeg"),
      owner: resolveSlotSrc("site-owner", STORE_INFO.owner.image),
      showroomWindow: resolveSlotSrc(
        "showroom-window",
        STORE_INFO.showroomImages.exteriorWindow
      ),
      showroomInterior1: resolveSlotSrc(
        "service-interior-1",
        STORE_INFO.showroomImages.interiorOne
      ),
      showroomInterior2: resolveSlotSrc(
        "service-interior-2",
        STORE_INFO.showroomImages.interiorTwo
      ),
      heritageEdit: HERITAGE_EDIT.map((item) => ({
        ...item,
        ...(slotTextOverrides[item.id] || {}),
        image: resolveSlotSrc(item.id, item.image),
      })),
      stylingLooks: STYLING_LOOKS.map((look) => ({
        ...look,
        ...(slotTextOverrides[look.id] || {}),
        image: resolveSlotSrc(look.id, look.image),
      })),
    };
  }, [uploads, deletedSlots, slotTextOverrides]);

  const liveRailCards = useMemo(() => {
    return railCards.map((card) => ({
      ...card,
      image: deletedSlots[card.id]
        ? ""
        : uploads[card.id]?.dataUrl || card.image,
    }));
  }, [railCards, deletedSlots, uploads]);

  const uploadedRecords = useMemo(() => {
    const records = [];
    Object.entries(uploads).forEach(([id, entry]) => {
      if (!isPermanentCoverOrShopSlot(id) && entry?.expiresAt) {
        records.push({
          kind: "slot",
          id,
          label: entry.label || id,
          dataUrl: entry.dataUrl,
          uploadedAt: entry.uploadedAt,
          expiresAt: entry.expiresAt,
        });
      }
    });
    customDresses.forEach((d) => {
      if (d.image) {
        records.push({
          kind: "dress",
          id: d.id,
          label: `${d.name} (${d.categoryLabel})`,
          dataUrl: d.image,
          uploadedAt: d.uploadedAt,
          expiresAt: d.expiresAt,
        });
      }
    });
    railCards.forEach((c) => {
      if (c.expiresAt && c.image?.startsWith("data:")) {
        records.push({
          kind: "rail",
          id: c.id,
          label: `${c.title} (Dress Rail)`,
          dataUrl: c.image,
          uploadedAt: c.uploadedAt,
          expiresAt: c.expiresAt,
        });
      }
    });
    customCategories.forEach((c) => {
      if (c.expiresAt && c.image?.startsWith("data:")) {
        records.push({
          kind: "category",
          id: c.id,
          label: `${c.name} (Category Card)`,
          dataUrl: c.image,
          uploadedAt: c.uploadedAt,
          expiresAt: c.expiresAt,
        });
      }
    });
    return records.sort((a, b) => a.expiresAt - b.expiresAt);
  }, [uploads, customDresses, railCards, customCategories]);

  const expiringSoonItems = useMemo(() => {
    if (!hydrated || uploadedRecords.length === 0) return [];
    const now = Date.now();
    return uploadedRecords
      .filter((r) => r.expiresAt - now <= EXPIRY_WARNING_MS && r.expiresAt > now)
      .map((r) => ({
        ...r,
        daysLeft: Math.max(1, Math.ceil((r.expiresAt - now) / (24 * 60 * 60 * 1000))),
      }));
  }, [hydrated, uploadedRecords]);

  return (
    <StoreContext.Provider
      value={{
        wishlist,
        toggleWishlist,
        isInWishlist,
        dbConnected,
        dbError,
        retryDatabaseConnection: () => syncLiveData(true),
        showToast,
        searchOpen,
        setSearchOpen,
        dresses,
        categoriesList,
        collections,
        siteMedia,
        railCards: liveRailCards,
        addRailCard,
        updateRailCard,
        removeRailCard,
        resetRailCards,
        users,
        userCount,
        currentUser,
        isLoggedIn,
        isAdmin,
        // Keep compatibility aliases for existing components:
        ownerSession: currentUser,
        isOwnerLoggedIn: isAdmin,
        registerUser,
        loginUser,
        logoutUser,
        logoutOwner: logoutUser,
        reviews,
        addReview,
        deleteReview,
        uploads,
        deletedSlots,
        slotTextOverrides,
        customDresses,
        hiddenDressIds,
        customCollections,
        uploadSlotImage,
        deleteImageSlot,
        removeSlotImage,
        updateSlotText,
        editDressCard,
        removeDressCard,
        restoreHiddenDresses,
        addCustomDress,
        removeCustomDress,
        addCustomCollection,
        removeCustomCollection,
        customCategories,
        addCustomCategory,
        removeCustomCategory,
        uploadedRecords,
        expiringSoonItems,
        expiredLog,
        clearExpiredLog,
        simulateImageAgeDays,
        activeImageAction,
        setActiveImageAction,
      }}
    >
      {children}
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-3 rounded-full border border-gold-400/50 bg-maroon-950 px-5 py-3 text-sm text-ivory-50 shadow-royal">
          <span className="h-2 w-2 rounded-full bg-gold-400" />
          <span>{toast}</span>
        </div>
      )}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error("useStore must be used inside StoreProvider");
  }
  return ctx;
}
