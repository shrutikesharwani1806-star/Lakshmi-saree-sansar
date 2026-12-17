"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import EditorialImage from "@/components/EditorialImage";
import { useStore } from "@/context/StoreContext";

export default function HeritageEditSection() {
  const { siteMedia } = useStore();
  return (
    <section className="royal-section-py relative overflow-hidden bg-ivory-100 text-ink-dark">
      {/* Subtle decorative corner motif */}
      <svg
        viewBox="0 0 180 220"
        className="pointer-events-none absolute bottom-0 left-0 h-[22vh] w-[18vw] max-h-48 max-w-36 text-maroon-800/10"
        fill="currentColor"
      >
        <path d="M20 220V115C20 75 50 52 80 36C110 52 140 75 140 115V220H116V122C116 98 98 82 80 72C62 82 44 98 44 122V220H20Z" />
      </svg>

      <div className="royal-container relative">
        <div className="grid grid-cols-1 items-center gap-[5vh] lg:grid-cols-12 lg:gap-[3.5vw]">
          {/* Left Text Block */}
          <div className="lg:col-span-4">
            <p className="text-xs font-semibold uppercase tracking-[0.26em] text-gold-600">
              Discover Our Collections
            </p>
            <h2 className="fluid-section-title mt-2 font-serif font-medium italic text-maroon-900">
              Celebrating the Beauty of Indian Tradition
            </h2>
            <p className="fluid-subtitle mt-4 leading-relaxed text-ink-muted">
              Explore traditional sarees, bridal lehengas, suits, poshaks and
              party wear for weddings, festivals and every special occasion.
            </p>
            <Link
              href="/collections"
              className="mt-6 inline-flex items-center gap-2 rounded-md bg-maroon-800 px-5 py-2.5 text-sm font-medium text-ivory-50 transition hover:bg-maroon-700"
            >
              <span>Explore Our Collections</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {/* Right 3 Jharokha Arch Cards */}
          <div className="grid grid-cols-1 gap-[3.5vh] sm:grid-cols-3 sm:gap-[2vw] lg:col-span-8">
            {siteMedia.heritageEdit.map((item) => (
              <Link
                key={item.id}
                href={`/shop?category=${item.category}`}
                className="group block"
              >
                <div className="jharokha-arch overflow-hidden border border-maroon-800/20 bg-maroon-900 p-1.5 shadow-card transition duration-300 group-hover:-translate-y-1 group-hover:border-gold-600/60">
                  <EditorialImage
                    src={item.image}
                    slotId={item.id}
                    alt={item.title}
                    slotLabel={item.imageSlot}
                    motif={item.motif}
                    variant="dark"
                    imgPosition="object-top"
                    cardData={{
                      kind: "slotText",
                      id: item.id,
                      title: item.title,
                      subtitle: item.subtitle,
                    }}
                    className="jharokha-arch aspect-[3/4] w-full"
                  />
                </div>
                <div className="mt-3 text-center">
                  <h3 className="font-serif text-xl font-medium text-maroon-900 group-hover:text-maroon-700">
                    {item.title}
                  </h3>
                  <p className="text-xs text-ink-muted">{item.subtitle}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
