export const CONSTANT_SLOT_IDS = [
  "site-owner",
  "showroom-window",
  "service-interior-1",
  "service-interior-2",
];

export const COVER_SLOT_IDS = [
  "site-hero",
  "heritage-bridal",
  "heritage-saree",
  "heritage-poshak",
  "look-pheras",
  "look-mehendi",
  "look-reception",
  "cat-bridal-lehenga",
  "cat-bridal-saree",
  "cat-saree",
  "cat-lehenga",
  "cat-poshak",
  "cat-suits",
  "cat-party-wear",
  "royal-bridal-edit",
  "sangeet-festive-lehengas",
  "sarees-and-suits-showroom",
  "party-ready-drapes",
];

export function isPermanentCoverOrShopSlot(slotId) {
  if (!slotId) return false;
  return (
    CONSTANT_SLOT_IDS.includes(slotId) ||
    COVER_SLOT_IDS.includes(slotId) ||
    slotId.startsWith("col-")
  );
}

export const DEFAULT_RAIL_CARDS = [];
