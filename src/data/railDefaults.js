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

export const DEFAULT_RAIL_CARDS = [
  {
    id: "rail-1",
    badge: "Bridal Lehenga",
    title: "Royal Maroon Zardozi",
    subtitle: "Heavy Velvet & Arch Borders",
    category: "bridal-lehenga",
    image: "/images/cat-bridal-lehenga.jpg",
  },
  {
    id: "rail-2",
    badge: "Saree",
    title: "Banarasi Katan Silk",
    subtitle: "Pure Zari & Woven Pallu",
    category: "saree",
    image: "/images/cat-saree.jpg",
  },
  {
    id: "rail-3",
    badge: "Suit",
    title: "Festive Embroidered Suit",
    subtitle: "Anarkali & Dupatta Sets",
    category: "suits",
    image: "/images/cat-suits.jpg",
  },
  {
    id: "rail-4",
    badge: "Poshak",
    title: "Royal Rajputana Poshak",
    subtitle: "Gotta Patti & Kundan Work",
    category: "poshak",
    image: "/images/cat-poshak.jpg",
  },
  {
    id: "rail-5",
    badge: "Lehenga",
    title: "Sangeet Resham Lehenga",
    subtitle: "Flared Net & Floral Motifs",
    category: "lehenga",
    image: "/images/cat-lehenga.jpg",
  },
  {
    id: "rail-6",
    badge: "Party Wear",
    title: "Pleated Ready-to-Wear",
    subtitle: "Sculpted Evening Drapes",
    category: "party-wear",
    image: "/images/cat-party-wear.jpg",
  },
];
