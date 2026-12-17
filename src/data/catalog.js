export const SUGGESTED_DESCRIPTIONS = {
  "bridal-lehenga":
    "Handcrafted bridal lehenga featuring intricate zardozi and resham border work, paired with an embroidered choli and bordered bridal dupatta for wedding ceremonies.",
  "bridal-saree":
    "Rich bridal saree woven with traditional zari accents and festive borders, tailored for auspicious wedding rituals and bridal trousseau collections.",
  saree:
    "Elegant handloom silk and festive saree finished with detailed pallu weaving and graceful drape, curated for weddings, pujas, and family celebrations.",
  lehenga:
    "Flared festive lehenga highlighted with mirror, resham, and gota patti accents, designed for effortless dancing at haldi, mehendi, and sangeet functions.",
  poshak:
    "Authentic royal Rajputana poshak ensemble crafted with coordinated odhni, gota patti, and kundan-inspired detailing for traditional ceremonies.",
  suits:
    "Comfortable and richly detailed festive suit paired with a coordinated dupatta, offering timeless elegance for family gatherings and celebrations.",
  "party-wear":
    "Contemporary ready-to-wear party silhouette with sculpted draping and subtle shimmer, crafted for receptions and evening celebrations.",
};

export function getSuggestedDescription(categoryId, title = "", fabric = "") {
  const base =
    SUGGESTED_DESCRIPTIONS[categoryId] ||
    "Handpicked traditional Indian wear curated for quality fabric, fine detailing, and comfort at Lakshmi Saree Sansar.";
  const cleanTitle = String(title || "").trim();
  const cleanFabric = String(fabric || "").trim();
  if (cleanTitle && cleanFabric) {
    return `${cleanTitle} in ${cleanFabric} — ${base}`;
  }
  if (cleanTitle) {
    return `${cleanTitle} — ${base}`;
  }
  return base;
}

export const STORE_INFO = {
  name: "Lakshmi Saree Sansar",
  tagline: "Best Quality Cloths & All Types of Dresses — Sarees, Bridal Lehengas, Suits, Party Wear & Poshak",
  openedDate: "20 March 2024",
  experience: "2+ Years",
  locationShort: "Near NDC College, Burhar, Dhanpuri",
  address: "Lakshmi Saree Sansar, Near NDC College, Burhar, Dhanpuri (Behind Siddharth Institute)",
  mapsUrl:
    "https://www.google.com/maps/search/?api=1&query=Lakshmi+Saree+Sansar+Burhar+Dhanpuri+Madhya+Pradesh",
  mapsEmbedUrl:
    "https://maps.google.com/maps?q=Lakshmi%20Saree%20Sansar,%20Burhar,%20Dhanpuri,%20Madhya%20Pradesh&t=&z=15&ie=UTF8&iwloc=B&output=embed",
  phone: "8319266057",
  phoneDisplay: "+91 83192 66057",
  whatsapp: "919893866118",
  whatsappDisplay: "+91 98938 66118",
  email: "",
  hours: "Daily: 10:30 AM – 9:30 PM",
  owner: {
    name: "Ramakant Soni",
    title: "Owner & Proprietor — Lakshmi Saree Sansar",
    quote:
      "Since opening Lakshmi Saree Sansar on 20 March 2024, our promise has been simple — to provide best quality cloths, retail & bulk orders, full wedding outfits in one place, and all types of dresses at affordable rates in a comfortable showroom.",
    bio: "Led by owner Ramakant Soni and opened on 20 March 2024 near NDC College, Dhanpuri, behind Siddharth Institute, Lakshmi Saree Sansar brings 2+ years of trusted experience in bridal lehengas, sarees, suits, party wears, and poshaks — serving both individual shoppers and bulk cloth orders.",
    highlights: [
      { label: "Shop Opened", value: "20 Mar 2024" },
      { label: "Experience", value: "2+ Years" },
      { label: "Open Daily", value: "10:30 AM – 9:30 PM" },
    ],
    image: "/images/owner image.jpeg",
    imageSlot: "/images/owner image.jpeg",
  },
  showroomImages: {
    exteriorWindow: "/images/shop.jpeg",
    interiorOne: "/images/shop image.jpeg",
    interiorTwo: "/images/shop image2.jpeg",
  },
};

export const CATEGORIES = [
  {
    id: "bridal-lehenga",
    name: "Bridal Lehenga",
    shortName: "Bridal Lehengas",
    tagline: "Heavy Zardozi, Velvet & Bridal Veil Lehengas",
    description:
      "Bridal lehengas crafted for wedding ceremonies with rich embroidery and matching dupattas.",
    motif: "bridal",
    image: "/images/cat-bridal-lehenga.jpg",
    imageSlot: "/images/cat-bridal-lehenga.jpg",
    countLabel: "Zardozi & Velvet",
  },
  {
    id: "bridal-saree",
    name: "Bridal Saree",
    shortName: "Bridal Sarees",
    tagline: "Embroidered & Zari Bridal Sarees",
    description:
      "Bridal sarees in festive reds, maroons, and rich silk tones curated for wedding rituals.",
    motif: "saree",
    image: "/images/cat-bridal-saree.jpg",
    imageSlot: "/images/cat-bridal-saree.jpg",
    countLabel: "Banarasi & Silk",
  },
  {
    id: "saree",
    name: "Sarees",
    shortName: "Sarees",
    tagline: "Silk, Embroidered & Festive Sarees",
    description:
      "Classic and festive sarees available across silk, zari, and modern drape styles.",
    motif: "saree",
    image: "/images/cat-saree.jpg",
    imageSlot: "/images/cat-saree.jpg",
    countLabel: "Handloom & Festive",
  },
  {
    id: "lehenga",
    name: "Lehenga",
    shortName: "Lehengas",
    tagline: "Haldi, Mehendi & Sangeet Lehengas",
    description:
      "Flared festive and sangeet lehengas featuring mirror work, resham embroidery, and vibrant colours.",
    motif: "lehenga",
    image: "/images/cat-lehenga.jpg",
    imageSlot: "/images/cat-lehenga.jpg",
    countLabel: "Sangeet & Reception",
  },
  {
    id: "poshak",
    name: "Poshak",
    shortName: "Poshak",
    tagline: "Traditional Royal Poshak Sets",
    description:
      "Traditional poshak ensembles featuring coordinated ghaghra, kurti-kanchli, and odhani work.",
    motif: "poshak",
    image: "/images/cat-poshak.jpg",
    imageSlot: "/images/cat-poshak.jpg",
    countLabel: "Royal Rajputana",
  },
  {
    id: "suits",
    name: "Suits",
    shortName: "Suits",
    tagline: "Anarkali, Festive & Embroidered Suits",
    description:
      "Graceful salwar suits, Anarkalis, and festive ethnic sets for family functions and celebrations.",
    motif: "suit",
    image: "/images/cat-suits.jpg",
    imageSlot: "/images/cat-suits.jpg",
    countLabel: "Unstitched & Festive",
  },
  {
    id: "party-wear",
    name: "Party Wears",
    shortName: "Party Wears",
    tagline: "Ready-to-Wear Drapes & Evening Couture",
    description:
      "Pre-pleated ready-to-wear sarees, modern silhouettes, and reception party wear.",
    motif: "party",
    image: "/images/cat-party-wear.jpg",
    imageSlot: "/images/cat-party-wear.jpg",
    countLabel: "Indo-Western & Drapes",
  },
];

export const HERITAGE_EDIT = [
  {
    id: "heritage-bridal",
    title: "Bridal Lehengas",
    subtitle: "Wedding & Bridal Collection",
    category: "bridal-lehenga",
    image: "/images/bridal.jpeg",
    imageSlot: "/images/bridal.jpeg",
    motif: "bridal",
  },
  {
    id: "heritage-saree",
    title: "Sarees & Suits",
    subtitle: "Traditional & Everyday Wear",
    category: "saree",
    image: "/images/shop.jpeg",
    imageSlot: "/images/shop.jpeg",
    motif: "saree",
  },
  {
    id: "heritage-poshak",
    title: "Poshaks & Party Wear",
    subtitle: "Festive & Occasion Wear",
    category: "party-wear",
    image: "/images/ready to wear.jpeg",
    imageSlot: "/images/ready to wear.jpeg",
    motif: "party",
  },
];

export const PRODUCTS = [];

export const COLLECTIONS = [
  {
    id: "royal-bridal-edit",
    title: "Bridal Lehenga Edit",
    eyebrow: "Wedding Showcase",
    description:
      "Heavy zardozi, velvet, and kalidar bridal lehengas curated for wedding ceremonies and bridal trousseaus.",
    categories: ["bridal-lehenga"],
    motif: "bridal",
    image: "/images/new lahenga.jpeg",
    imageSlot: "/images/new lahenga.jpeg",
  },
  {
    id: "sangeet-festive-lehengas",
    title: "Sangeet & Festive Lehengas",
    eyebrow: "Haldi, Mehendi & Sangeet",
    description:
      "Mirror work, pastel resham, and striped festive lehengas designed for joyful pre-wedding celebrations.",
    categories: ["lehenga"],
    motif: "lehenga",
    image: "/images/sangeet lahenga.jpeg",
    imageSlot: "/images/sangeet lahenga.jpeg",
  },
  {
    id: "sarees-and-suits-showroom",
    title: "Sarees, Suits & Poshak",
    eyebrow: "Showroom Classics",
    description:
      "Bridal sarees, silk drapes, traditional poshaks, and festive suits displayed at our Dhanpuri showroom.",
    categories: ["saree", "bridal-saree", "suits", "poshak"],
    motif: "saree",
    image: "/images/shop.jpeg",
    imageSlot: "/images/shop.jpeg",
  },
  {
    id: "party-ready-drapes",
    title: "Ready-to-Wear & Party Wear",
    eyebrow: "Modern Indian Drapes",
    description:
      "Pre-pleated ready-to-wear sarees and evening silhouettes for receptions and cocktail celebrations.",
    categories: ["party-wear"],
    motif: "party",
    image: "/images/ready to wear.jpeg",
    imageSlot: "/images/ready to wear.jpeg",
  },
];

export const STYLING_LOOKS = [
  {
    id: "look-pheras",
    title: "Wedding Bridal",
    subtitle: "Veiled Bridal Lehengas",
    description:
      "Rich maroon, rani pink, and tangerine bridal lehengas styled with bordered bridal dupattas.",
    category: "bridal-lehenga",
    rotation: "md:-rotate-2",
    motif: "bridal",
    image: "/images/lahenga.jpeg",
    imageSlot: "/images/lahenga.jpeg",
  },
  {
    id: "look-mehendi",
    title: "Haldi & Sangeet",
    subtitle: "Resham & Mirror Lehengas",
    description:
      "Vibrant haldi-yellow and pastel sage lehengas crafted for comfortable dancing and daytime rituals.",
    category: "lehenga",
    rotation: "md:rotate-1",
    motif: "lehenga",
    image: "/images/dress2.jpeg",
    imageSlot: "/images/dress2.jpeg",
  },
  {
    id: "look-reception",
    title: "Party & Reception",
    subtitle: "Ready-to-Wear Drapes",
    description:
      "Structured pre-pleated party wear sarees and evening ensembles for effortless celebration styling.",
    category: "party-wear",
    rotation: "md:rotate-2",
    motif: "party",
    image: "/images/ready to wear.jpeg",
    imageSlot: "/images/ready to wear.jpeg",
  },
];

export const CUSTOMER_SERVICES = [
  {
    id: "srv-ac",
    title: "Air-Conditioned Showroom",
    subtitle: "Cool & Relaxed Shopping",
    description:
      "Enjoy browsing sarees, bridal lehengas, and festive wear comfortably in our fully air-conditioned Dhanpuri showroom.",
  },
  {
    id: "srv-seating",
    title: "Best Sitting Arrangement",
    subtitle: "Comfort for Whole Family",
    description:
      "Spacious cushioned gaddi & sofa seating arranged so brides and families can take their time comparing outfits with ease.",
  },
  {
    id: "srv-wedding",
    title: "Full Wedding Outfits in One Place",
    subtitle: "Complete Trousseau Destination",
    description:
      "Find bridal lehengas, bridal sarees, sangeet & haldi outfits, suits, poshaks, and party wears all under one roof.",
  },
  {
    id: "srv-rates",
    title: "Best Quality at Affordable Rates",
    subtitle: "Honest Value & Fine Cloths",
    description:
      "Handpicked fabrics and detailed embroidery offering dependable quality and elegant style at fair, affordable prices.",
  },
  {
    id: "srv-bulk",
    title: "Bulk & Wholesale Cloth Orders",
    subtitle: "Wedding, Gifting & Bulk Supply",
    description:
      "We also supply sarees, suits, lehengas, and festive cloths in bulk quantities for weddings, family gifting, and bulk buyers at best rates.",
  },
];

export const CUSTOMER_REVIEWS = [];
