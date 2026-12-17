"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import ProductCard from "@/components/ProductCard";
import { CATEGORIES } from "@/data/catalog";
import { useStore } from "@/context/StoreContext";

const FEATURED_CATEGORY_ORDER = ["bridal-lehenga", "suits", "saree", "poshak"];

export default function TopSellersSection() {
  const { dresses } = useStore();
  const [activeCategory, setActiveCategory] = useState("all");

  const topSellers =
    activeCategory === "all"
      ? FEATURED_CATEGORY_ORDER.map(
          (catId) =>
            dresses.find((p) => p.category === catId && p.bestseller) ||
            dresses.find((p) => p.category === catId)
        ).filter(Boolean)
      : dresses
          .filter((product) => product.category === activeCategory)
          .slice(0, 4);

  return (
    <section className="royal-section-py bg-maroon-900 text-ivory-50">
      <div className="royal-container">
        {/* Section Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.26em] text-gold-300">
              Most Loved in Showroom
            </p>
            <h2 className="fluid-section-title mt-1.5 font-serif font-normal text-ivory-50">
              Top Sellers &amp; Bridal Picks
            </h2>
          </div>

          <Link
            href="/shop"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-gold-300 transition hover:text-gold-400"
          >
            <span>View All</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {/* Swipeable on Phones, Wrapped on Tablets & Laptops */}
        <div className="no-scrollbar mt-[3vh] flex flex-nowrap gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0">
          <button
            type="button"
            onClick={() => setActiveCategory("all")}
            suppressHydrationWarning
            className={`shrink-0 rounded-full px-4 py-1.5 text-xs font-medium transition ${
              activeCategory === "all"
                ? "bg-gold-400 text-maroon-950"
                : "border border-gold-400/25 bg-maroon-950/60 text-ivory-200 hover:border-gold-400/60"
            }`}
          >
            All Top Sellers
          </button>
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setActiveCategory(cat.id)}
              suppressHydrationWarning
              className={`shrink-0 rounded-full px-4 py-1.5 text-xs font-medium transition ${
                activeCategory === cat.id
                  ? "bg-gold-400 text-maroon-950"
                  : "border border-gold-400/25 bg-maroon-950/60 text-ivory-200 hover:border-gold-400/60"
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>

        {/* Responsive Product Grid */}
        {topSellers.length > 0 ? (
          <div className="mt-[4vh] grid grid-cols-1 gap-[3.5vw] sm:grid-cols-2 sm:gap-[2.2vw] lg:grid-cols-4 lg:gap-[1.5vw]">
            {topSellers.map((product) => (
              <ProductCard key={product.id} product={product} theme="dark" />
            ))}
          </div>
        ) : (
          <div className="mt-[4vh] rounded-2xl border border-gold-400/20 bg-maroon-950/60 px-6 py-10 text-center">
            <p className="font-serif text-xl text-gold-300">
              No live dresses added in this category yet
            </p>
            <p className="mt-1 text-xs text-ivory-200/80">
              Live showroom creations uploaded by the admin appear here immediately.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
