"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import EditorialImage from "@/components/EditorialImage";
import { useStore } from "@/context/StoreContext";

export default function StylingLooksGrid() {
  const { siteMedia } = useStore();

  return (
    <div className="grid grid-cols-1 gap-[3.5vw] md:grid-cols-3 md:gap-[2.2vw]">
      {siteMedia.stylingLooks.map((look) => (
        <div
          key={look.id}
          className="overflow-hidden rounded-2xl border border-maroon-800/15 bg-ivory-50 p-4 shadow-card"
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
            className="aspect-[3/4] w-full rounded-xl"
          />
          <h2 className="mt-4 font-serif text-2xl font-medium text-maroon-900">
            {look.title}
          </h2>
          <p className="text-xs font-semibold uppercase tracking-wider text-gold-600">
            {look.subtitle}
          </p>
          <p className="mt-2 text-sm leading-relaxed text-ink-muted">
            {look.description}
          </p>
          <Link
            href={`/shop?category=${look.category}`}
            className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-maroon-800 hover:text-gold-600"
          >
            <span>Shop This Look</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      ))}
    </div>
  );
}
