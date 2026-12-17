"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import EditorialImage from "@/components/EditorialImage";
import { useStore } from "@/context/StoreContext";

export default function StylingGuideSection() {
  const { siteMedia } = useStore();

  return (
    <section className="royal-section-py relative overflow-hidden bg-gradient-to-r from-maroon-800 via-maroon-700 to-maroon-800 text-ivory-50">
      <div className="royal-container grid grid-cols-1 items-center gap-[5vh] lg:grid-cols-12 lg:gap-[3.5vw]">
        {/* Left Copy */}
        <div className="lg:col-span-4">
          <p className="text-xs font-medium uppercase tracking-[0.26em] text-gold-300">
            Celebration Lookbook
          </p>
          <h2 className="fluid-section-title mt-2 font-serif font-normal text-ivory-50">
            Every Occasion,{" "}
            <span className="block italic text-gold-300">
              Gracefully Styled
            </span>
          </h2>
          <p className="fluid-subtitle mt-4 leading-relaxed text-ivory-100/85">
            From haldi and sangeet to wedding pheras and receptions, find the
            perfect saree, bridal lehenga, suit, poshak, or party wear for
            every celebration.
          </p>
          <Link
            href="/styling-guide"
            className="mt-6 inline-flex items-center gap-2 rounded-md bg-gold-400 px-5 py-2.5 text-sm font-semibold text-maroon-950 transition hover:bg-gold-300"
          >
            <span>Get Styling Tips</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {/* Right 3 Lookbook Cards */}
        <div className="grid grid-cols-1 gap-5 px-2 sm:grid-cols-3 sm:gap-[2.2vw] sm:px-0 lg:col-span-8">
          {siteMedia.stylingLooks.map((look) => (
            <Link
              key={look.id}
              href={`/shop?category=${look.category}`}
              className={`group block transform rounded-sm bg-ivory-50 p-2.5 pb-4 text-ink-dark shadow-royal transition duration-300 hover:rotate-0 hover:-translate-y-1.5 ${look.rotation}`}
            >
              <EditorialImage
                src={look.image}
                slotId={look.id}
                alt={look.title}
                slotLabel={look.imageSlot}
                motif={look.motif}
                variant="dark"
                imgPosition="object-top"
                cardData={{
                  kind: "slotText",
                  id: look.id,
                  title: look.title,
                  subtitle: look.subtitle,
                }}
                className="aspect-[3/4] w-full"
              />
              <div className="mt-3 text-center">
                <h3 className="font-serif text-lg font-semibold text-maroon-900">
                  {look.title}
                </h3>
                <p className="text-xs text-ink-muted">{look.subtitle}</p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
