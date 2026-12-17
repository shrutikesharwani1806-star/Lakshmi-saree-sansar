"use client";

import { use } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CalendarHeart,
  Heart,
  MapPin,
  MessageCircle,
  Sparkles,
} from "lucide-react";
import EditorialImage from "@/components/EditorialImage";
import ProductCard from "@/components/ProductCard";
import { STORE_INFO } from "@/data/catalog";
import { useStore } from "@/context/StoreContext";

export default function ProductDetailPage({ params }) {
  const { slug } = use(params);
  const { dresses, toggleWishlist, isInWishlist } = useStore();
  const product = dresses.find((p) => p.slug === slug);

  if (!product) {
    return (
      <div className="min-h-[75vh] bg-ivory-100 px-[4vw] py-[12vh] text-center">
        <h1 className="font-serif text-3xl text-maroon-900">
          Dress Not Found
        </h1>
        <p className="mt-2 text-sm text-ink-muted">
          The piece you are looking for may have moved to another collection.
        </p>
        <Link
          href="/shop"
          className="mt-6 inline-flex items-center gap-2 rounded-md bg-maroon-800 px-5 py-2.5 text-sm font-medium text-ivory-50"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Catalog</span>
        </Link>
      </div>
    );
  }

  const related = dresses
    .filter((p) => p.id !== product.id && p.category === product.category)
    .slice(0, 4);

  const wishlisted = isInWishlist(product.id);

  const whatsappText = encodeURIComponent(
    `Namaste Lakshmi Saree Sansar, I saw "${product.name}" (${product.categoryLabel}) on your website and would like to view it at your Dhanpuri showroom.`
  );

  return (
    <div className="bg-ivory-100 text-ink-dark">
      <div className="royal-container py-[4.5vh]">
        {/* Breadcrumb */}
        <div className="flex flex-wrap items-center gap-2 text-xs text-ink-muted">
          <Link href="/" className="hover:text-maroon-800">
            Home
          </Link>
          <span>/</span>
          <Link
            href={`/shop?category=${product.category}`}
            className="hover:text-maroon-800"
          >
            {product.categoryLabel}
          </Link>
          <span>/</span>
          <span className="truncate font-medium text-maroon-900">
            {product.name}
          </span>
        </div>

        {/* Main Showcase Detail Grid */}
        <div className="mt-[3.5vh] grid grid-cols-1 gap-[4.5vh] lg:grid-cols-12 lg:gap-[3.5vw]">
          {/* Left Gallery */}
          <div className="space-y-4 lg:col-span-6">
            <div className="overflow-hidden rounded-2xl border border-maroon-800/20 bg-maroon-900 p-2 shadow-card">
              <EditorialImage
                src={product.image}
                slotId={product.id}
                alt={product.name}
                slotLabel={product.imageSlot}
                motif={product.motif}
                variant="dark"
                imgPosition="object-top"
                badgeText={product.categoryLabel}
                cardData={{
                  kind: "dress",
                  id: product.id,
                  title: product.name,
                  subtitle: product.fabric,
                  occasion: product.occasion,
                }}
                className="aspect-[3/4] max-h-[75vh] w-full rounded-xl"
              />
            </div>
          </div>

          {/* Right Showcase Details (No Buy / No Cart) */}
          <div className="lg:col-span-6">
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-gold-600">
              {product.categoryLabel} • {product.occasion}
            </p>
            <h1 className="fluid-section-title mt-2 font-serif font-medium text-maroon-900">
              {product.name}
            </h1>

            <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-gold-600/30 bg-ivory-50 px-3.5 py-1 text-xs font-medium text-maroon-800">
              <Sparkles className="h-3.5 w-3.5 text-gold-600" />
              <span>Available to View at Dhanpuri Showroom</span>
            </div>

            <p className="fluid-subtitle mt-5 leading-relaxed text-ink-muted">
              {product.description}
            </p>

            {/* Craft Specs */}
            <div className="mt-6 grid grid-cols-1 gap-4 rounded-xl border border-maroon-800/15 bg-ivory-50 p-5 text-xs sm:grid-cols-2">
              <div>
                <span className="block text-ink-muted">Fabric</span>
                <span className="mt-0.5 block text-sm font-semibold text-maroon-900">
                  {product.fabric}
                </span>
              </div>
              <div>
                <span className="block text-ink-muted">Work / Detail</span>
                <span className="mt-0.5 block text-sm font-semibold text-maroon-900">
                  {product.work}
                </span>
              </div>
              <div>
                <span className="block text-ink-muted">Shade</span>
                <span className="mt-0.5 block text-sm font-semibold text-maroon-900">
                  {product.color}
                </span>
              </div>
              <div>
                <span className="block text-ink-muted">Set Includes</span>
                <span className="mt-0.5 block text-sm font-semibold text-maroon-900">
                  {product.blouse}
                </span>
              </div>
            </div>

            {/* Showcase Consultation Actions */}
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/contact"
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-maroon-800 px-6 py-3.5 text-sm font-semibold text-ivory-50 shadow-card transition hover:bg-maroon-700"
              >
                <CalendarHeart className="h-4 w-4 text-gold-300" />
                <span>Plan Showroom Visit</span>
              </Link>

              <button
                type="button"
                onClick={() => toggleWishlist(product)}
                className={`inline-flex items-center justify-center gap-2 rounded-lg border px-5 py-3.5 text-sm font-medium transition ${
                  wishlisted
                    ? "border-gold-500 bg-gold-400/20 text-maroon-900"
                    : "border-maroon-800/25 bg-ivory-50 text-maroon-900 hover:border-maroon-800"
                }`}
              >
                <Heart
                  className={`h-4 w-4 ${wishlisted ? "fill-current text-maroon-800" : ""}`}
                />
                <span>{wishlisted ? "Shortlisted" : "Save to Shortlist"}</span>
              </button>
            </div>

            {STORE_INFO.whatsapp && (
              <a
                href={`https://wa.me/${STORE_INFO.whatsapp}?text=${whatsappText}`}
                target="_blank"
                rel="noreferrer"
                className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg border border-gold-600/40 bg-ivory-50 px-5 py-3 text-sm font-medium text-maroon-900 transition hover:bg-gold-400/15"
              >
                <MessageCircle className="h-4 w-4 text-gold-600" />
                <span>Inquire on WhatsApp</span>
              </a>
            )}

            {/* Showroom Location */}
            <div className="mt-6 space-y-2.5 border-t border-maroon-800/15 pt-5 text-xs text-ink-muted">
              <p className="flex items-center gap-2">
                <MapPin className="h-4 w-4 shrink-0 text-maroon-800" />
                <span>Visit us: {STORE_INFO.address}</span>
              </p>
            </div>
          </div>
        </div>

        {/* Related Pieces */}
        {related.length > 0 && (
          <div className="mt-[8vh] border-t border-maroon-800/15 pt-[6vh]">
            <h2 className="fluid-section-title font-serif font-medium text-maroon-900">
              More in {product.categoryLabel}
            </h2>
            <div className="mt-[3.5vh] grid grid-cols-1 gap-[3.5vw] sm:grid-cols-2 sm:gap-[2.2vw] lg:grid-cols-4 lg:gap-[1.5vw]">
              {related.map((item) => (
                <ProductCard key={item.id} product={item} theme="light" />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
