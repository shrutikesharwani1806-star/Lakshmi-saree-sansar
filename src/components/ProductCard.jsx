"use client";

import Link from "next/link";
import { ArrowUpRight, Camera, Heart, Trash2 } from "lucide-react";
import EditorialImage from "@/components/EditorialImage";
import { useStore } from "@/context/StoreContext";

export default function ProductCard({ product, theme = "dark" }) {
  const {
    toggleWishlist,
    isInWishlist,
    isAdmin,
    setActiveImageAction,
    removeDressCard,
  } = useStore();
  const wishlisted = isInWishlist(product.id);
  const isDark = theme === "dark";

  return (
    <div
      className={`group relative flex flex-col overflow-hidden rounded-xl transition-all duration-300 ${
        isDark
          ? "border border-gold-400/20 bg-maroon-900/90 hover:border-gold-400/50 hover:shadow-royal"
          : "border border-maroon-800/15 bg-ivory-50 hover:border-gold-600/50 hover:shadow-card"
      }`}
    >
      {/* Admin Delete Card Button */}
      {isAdmin && (
        <button
          type="button"
          onClick={() => removeDressCard(product.id)}
          aria-label={`Delete ${product.name} card`}
          title="Admin: Delete this card permanently"
          className="absolute right-12 top-3 z-20 flex h-8 w-8 items-center justify-center rounded-full border border-red-300/70 bg-red-950/85 text-red-200 backdrop-blur-sm transition hover:bg-red-600 hover:text-white"
        >
          <Trash2 className="h-3.5 w-3.5" />
        </button>
      )}

      {/* Shortlist / Favorite Button */}
      <button
        type="button"
        onClick={() => toggleWishlist(product)}
        aria-label={wishlisted ? "Remove from shortlist" : "Save to shortlist"}
        title={wishlisted ? "Remove from shortlist" : "Save to shortlist"}
        className={`absolute right-3 top-3 z-20 flex h-8 w-8 items-center justify-center rounded-full backdrop-blur-sm transition ${
          wishlisted
            ? "bg-gold-400 text-maroon-950"
            : isDark
            ? "border border-ivory-100/20 bg-maroon-950/60 text-ivory-100 hover:border-gold-400 hover:text-gold-400"
            : "border border-maroon-800/15 bg-ivory-50/85 text-maroon-800 hover:bg-maroon-800 hover:text-ivory-50"
        }`}
      >
        <Heart className={`h-4 w-4 ${wishlisted ? "fill-current" : ""}`} />
      </button>

      {/* Dress Visual */}
      <Link href={`/product/${product.slug}`} className="block overflow-hidden">
        <EditorialImage
          src={product.image}
          slotId={product.id}
          alt={product.name}
          slotLabel={product.imageSlot}
          motif={product.motif}
          variant={isDark ? "dark" : "light"}
          imgPosition="object-top"
          badgeText={product.categoryLabel}
          cardData={{
            kind: "dress",
            id: product.id,
            category: product.category,
            title: product.name,
            subtitle: product.fabric,
            occasion: product.occasion,
            description: product.description,
          }}
          className="aspect-[3/4] w-full"
        />
      </Link>

      {/* Dress Details (Showcase Only - No Buy / Cart) */}
      <div className="flex flex-1 flex-col justify-between p-4">
        <div>
          <Link href={`/product/${product.slug}`}>
            <h3
              className={`font-serif text-lg font-medium leading-snug transition group-hover:text-gold-400 ${
                isDark ? "text-ivory-50" : "text-ink-dark group-hover:text-maroon-700"
              }`}
            >
              {product.name}
            </h3>
          </Link>
          <p
            className={`mt-1 line-clamp-1 text-xs leading-relaxed ${
              isDark ? "text-gold-300/90" : "text-maroon-800/80"
            }`}
          >
            {product.fabric}
          </p>
          {product.description && (
            <p
              className={`mt-1 line-clamp-2 text-[11px] leading-relaxed ${
                isDark ? "text-ivory-200/75" : "text-ink-muted"
              }`}
            >
              {product.description}
            </p>
          )}
        </div>

        <div className="mt-4 flex items-center justify-between gap-2 border-t border-gold-400/15 pt-3">
          <div className="min-w-0">
            <span
              className={`block truncate text-xs font-medium ${
                isDark ? "text-gold-300" : "text-maroon-800"
              }`}
            >
              {product.occasion}
            </span>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            {isAdmin && (
              <button
                type="button"
                onClick={() =>
                  setActiveImageAction({
                    slotId: product.id,
                    label: product.name,
                    src: product.image || "",
                    aspect: "3/4",
                    cardData: {
                      kind: "dress",
                      id: product.id,
                      category: product.category,
                      title: product.name,
                      subtitle: product.fabric,
                      occasion: product.occasion,
                      description: product.description,
                    },
                  })
                }
                title="Admin: Update Image, Crop, or Edit Text"
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1.5 text-[11px] font-semibold transition ${
                  isDark
                    ? "border border-gold-400/45 bg-maroon-950/80 text-gold-300 hover:bg-gold-400 hover:text-maroon-950"
                    : "border border-maroon-800/25 bg-ivory-100 text-maroon-900 hover:bg-maroon-800 hover:text-ivory-50"
                }`}
              >
                <Camera className="h-3 w-3" />
                <span>Update</span>
              </button>
            )}
            <Link
              href={`/product/${product.slug}`}
              aria-label={`View ${product.name}`}
              className={`inline-flex shrink-0 items-center gap-1 rounded-full px-3 py-1.5 text-xs font-medium transition ${
                isDark
                  ? "bg-gold-400/15 text-gold-300 hover:bg-gold-400 hover:text-maroon-950"
                  : "bg-maroon-800/10 text-maroon-800 hover:bg-maroon-800 hover:text-ivory-50"
              }`}
            >
              <span>View</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
