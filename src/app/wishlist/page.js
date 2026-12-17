"use client";

import Link from "next/link";
import { ArrowRight, Heart, MessageCircle } from "lucide-react";
import ProductCard from "@/components/ProductCard";
import { STORE_INFO } from "@/data/catalog";
import { useStore } from "@/context/StoreContext";

export default function WishlistPage() {
  const { wishlist } = useStore();
  const whatsappShortlist = encodeURIComponent(
    `Namaste Lakshmi Saree Sansar! I saved these dresses on your website and would like to view them at your Dhanpuri showroom:\n${wishlist
      .map((item) => `- ${item.name} (${item.categoryLabel})`)
      .join("\n")}`
  );

  return (
    <div className="min-h-[75vh] bg-ivory-100 py-[6vh] text-ink-dark">
      <div className="royal-container">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h1 className="fluid-section-title font-serif font-medium text-maroon-900">
              Saved Dresses Shortlist
            </h1>
            <p className="mt-1 text-sm text-ink-muted">
              Your shortlisted sarees, bridal lehengas, poshaks, and festive
              outfits to view at {STORE_INFO.name}, {STORE_INFO.address}.
            </p>
          </div>

          {wishlist.length > 0 && (
            <a
              href={`https://wa.me/${STORE_INFO.whatsapp}?text=${whatsappShortlist}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-md bg-maroon-800 px-5 py-2.5 text-xs font-semibold text-ivory-50 transition hover:bg-maroon-700"
            >
              <MessageCircle className="h-4 w-4 text-gold-300" />
              <span>Share Shortlist on WhatsApp</span>
            </a>
          )}
        </div>

        {wishlist.length === 0 ? (
          <div className="mt-[5vh] rounded-2xl border border-maroon-800/15 bg-ivory-50 p-10 text-center shadow-card sm:p-12">
            <Heart className="mx-auto h-10 w-10 text-maroon-800/40" />
            <h2 className="mt-4 font-serif text-2xl text-maroon-900">
              No saved dresses yet
            </h2>
            <p className="mt-2 text-sm text-ink-muted">
              Tap the heart icon on any saree, lehenga, or poshak to save it to
              your shortlist.
            </p>
            <Link
              href="/shop"
              className="mt-6 inline-flex items-center gap-2 rounded-md bg-maroon-800 px-6 py-3 text-sm font-semibold text-ivory-50 hover:bg-maroon-700"
            >
              <span>Explore Collections</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        ) : (
          <div className="mt-[4vh] grid grid-cols-1 gap-[3.5vw] sm:grid-cols-2 sm:gap-[2.2vw] lg:grid-cols-4 lg:gap-[1.5vw]">
            {wishlist.map((product) => (
              <ProductCard key={product.id} product={product} theme="light" />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
