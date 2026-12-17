import Link from "next/link";
import StylingLooksGrid from "@/components/styling-guide/StylingLooksGrid";

export const metadata = {
  title: "Draping & Styling Guide | Lakshmi Saree Sansar",
  description:
    "Learn how to style bridal lehengas, Banarasi sarees, Rajputi poshaks, and party wears for every Indian wedding ritual.",
};

const OCCASION_NOTES = [
  {
    ritual: "Haldi & Mehndi",
    palette: "Turmeric Saffron, Lime Green & Rose Pink",
    tip: "Opt for lightweight Bandhani Chanderi lehengas or breathable Chinon mirror work sets that stay luminous in outdoor daylight.",
    category: "lehenga",
  },
  {
    ritual: "Wedding Pheras",
    palette: "Sindoori Crimson, Raktambar Red & Antique Gold",
    tip: "Pair a pure zardozi bridal lehenga or Kadwa Banarasi bridal saree with a sheer double veil pinned gracefully over the crown.",
    category: "bridal-lehenga",
  },
  {
    ritual: "Sangeet & Gangaur",
    palette: "Kesariya Rani, Shahi Maroon & Jewel Tones",
    tip: "A four-piece Thakurji georgette Rajputi poshak or Banarasi sharara suit brings effortless royal movement to celebration dances.",
    category: "poshak",
  },
  {
    ritual: "Reception & Cocktail",
    palette: "Deep Wine Burgundy, Champagne & Bronze",
    tip: "Pre-pleated velvet cape sarees and Indo-western draped gowns give red-carpet elegance with unmistakable Indian richness.",
    category: "party-wear",
  },
];

export default function StylingGuidePage() {
  return (
    <div className="bg-ivory-100 text-ink-dark">
      <section className="bg-gradient-to-r from-maroon-900 via-maroon-800 to-maroon-900 py-[7.5vh] text-ivory-50">
        <div className="royal-container text-center">
          <p className="text-xs font-medium uppercase tracking-[0.26em] text-gold-300">
            Lakshmi Saree Sansar Lookbook
          </p>
          <h1 className="fluid-section-title mt-2 font-serif font-normal">
            One Heritage,{" "}
            <span className="italic text-gold-300">Many Celebrations</span>
          </h1>
          <p className="fluid-subtitle mx-auto mt-4 max-w-xl text-ivory-200/80">
            Curated styling notes from Lakshmi Saree Sansar on draping
            sarees, balancing jewellery, and choosing fabrics by occasion.
          </p>
        </div>
      </section>

      <section className="royal-container royal-section-py">
        <StylingLooksGrid />

        {/* Ritual by Ritual Cards */}
        <div className="mt-[6vh] grid grid-cols-1 gap-[3vw] md:grid-cols-2 md:gap-[2vw]">
          {OCCASION_NOTES.map((note) => (
            <div
              key={note.ritual}
              className="rounded-xl border border-maroon-800/15 bg-ivory-50 p-6"
            >
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-600">
                {note.palette}
              </p>
              <h3 className="mt-1.5 font-serif text-2xl font-medium text-maroon-900">
                {note.ritual}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                {note.tip}
              </p>
              <Link
                href={`/shop?category=${note.category}`}
                className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-maroon-800 underline underline-offset-4"
              >
                Browse {note.ritual} Attire
              </Link>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
