"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import EditorialImage from "@/components/EditorialImage";
import ProductCard from "@/components/ProductCard";
import { useStore } from "@/context/StoreContext";

export default function CollectionsClient() {
  const { collections, dresses } = useStore();

  return (
    <div className="bg-ivory-100 text-ink-dark">
      {/* Header */}
      <section className="bg-maroon-900 py-[7vh] text-ivory-50 sm:py-[9vh]">
        <div className="royal-container text-center">
          <p className="text-xs font-medium uppercase tracking-[0.28em] text-gold-300">
            Curated Edits
          </p>
          <h1 className="fluid-section-title mt-2 font-serif font-normal text-ivory-50">
            Royal Heritage Collections
          </h1>
          <p className="fluid-subtitle mx-auto mt-4 max-w-2xl leading-relaxed text-ivory-200/80">
            Each collection at Lakshmi Saree Sansar brings together regional
            Indian weaving traditions, heirloom embroidery, and bridal grace.
          </p>
        </div>
      </section>

      {/* Collection Sections */}
      <div className="divide-y divide-maroon-800/15">
        {collections.map((col, idx) => {
          const isDark = idx % 2 === 1;
          const items = dresses
            .filter(
              (p) =>
                p.collectionId === col.id || col.categories.includes(p.category)
            )
            .slice(0, 4);

          return (
            <section
              key={col.id}
              className={`royal-section-py ${
                isDark ? "bg-maroon-900 text-ivory-50" : "bg-ivory-100 text-ink-dark"
              }`}
            >
              <div className="royal-container">
                <div className="grid grid-cols-1 items-center gap-[4.5vh] lg:grid-cols-12 lg:gap-[3.5vw]">
                  <div className="lg:col-span-5">
                    <div className="jharokha-arch overflow-hidden border border-gold-400/30 bg-maroon-950 p-1.5 shadow-card">
                      <EditorialImage
                        src={col.image}
                        slotId={col.id}
                        alt={col.title}
                        slotLabel={col.imageSlot}
                        motif={col.motif}
                        variant="dark"
                        imgPosition="object-top"
                        badgeText={col.eyebrow}
                        className="jharokha-arch aspect-[3/4] max-h-[520px] w-full"
                      />
                    </div>
                  </div>
                  <div className="lg:col-span-7">
                    <p
                      className={`text-xs font-semibold uppercase tracking-[0.25em] ${
                        isDark ? "text-gold-300" : "text-gold-600"
                      }`}
                    >
                      {col.eyebrow}
                    </p>
                    <h2
                      className={`fluid-section-title mt-2 font-serif font-medium ${
                        isDark ? "text-ivory-50" : "text-maroon-900"
                      }`}
                    >
                      {col.title}
                    </h2>
                    <p
                      className={`fluid-subtitle mt-4 max-w-xl leading-relaxed ${
                        isDark ? "text-ivory-200/80" : "text-ink-muted"
                      }`}
                    >
                      {col.description}
                    </p>
                    <Link
                      href={`/shop?category=${col.categories[0]}`}
                      className={`mt-6 inline-flex items-center gap-2 rounded-md px-5 py-2.5 text-sm font-semibold transition ${
                        isDark
                          ? "bg-gold-400 text-maroon-950 hover:bg-gold-300"
                          : "bg-maroon-800 text-ivory-50 hover:bg-maroon-700"
                      }`}
                    >
                      <span>Explore {col.title}</span>
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                </div>

                {/* Preview Pieces */}
                <div className="mt-[5vh] grid grid-cols-1 gap-[3.5vw] sm:grid-cols-2 sm:gap-[2.2vw] lg:grid-cols-4 lg:gap-[1.5vw]">
                  {items.map((product) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      theme={isDark ? "dark" : "light"}
                    />
                  ))}
                </div>
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
