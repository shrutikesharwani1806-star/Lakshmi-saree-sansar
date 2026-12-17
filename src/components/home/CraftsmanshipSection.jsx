"use client";

import Link from "next/link";
import { ArrowRight, MapPin, Shirt, Sparkles } from "lucide-react";
import ClothCarouselRail from "@/components/home/ClothCarouselRail";
import { STORE_INFO } from "@/data/catalog";

export default function CraftsmanshipSection() {
  const pillars = [
    {
      icon: Sparkles,
      title: "Detailed Embroidery",
      desc: "Rich zari, resham, mirror, and gotta patti accents across bridal and festive wear.",
    },
    {
      icon: Shirt,
      title: "7 Attire Categories",
      desc: "Sarees, bridal sarees, lehengas, bridal lehengas, suits, party wears & poshaks.",
    },
    {
      icon: MapPin,
      title: "Visit in Dhanpuri",
      desc: STORE_INFO.address,
    },
  ];

  return (
    <section className="royal-section-py bg-ivory-100 text-ink-dark">
      <div className="royal-container">
        <div className="grid grid-cols-1 items-center gap-[4.5vh] md:grid-cols-2 lg:grid-cols-12 lg:gap-[3vw]">
          {/* Left 3D Circular Rotating Cloth Rail */}
          <div className="lg:col-span-5">
            <ClothCarouselRail />
          </div>

          {/* Center Editorial */}
          <div className="lg:col-span-4">
            <p className="text-xs font-semibold uppercase tracking-[0.26em] text-gold-600">
              Quality &amp; Variety
            </p>
            <h2 className="fluid-section-title mt-2 font-serif font-medium text-maroon-900">
              Best Quality Cloths, Chosen with Care
            </h2>
            <p className="fluid-subtitle mt-4 leading-relaxed text-ink-muted">
              Every saree, lehenga, suit, party wear, and poshak at Lakshmi
              Saree Sansar is chosen for fine fabric, detailed embroidery, and
              lasting comfort — available for single and bulk orders.
            </p>
            <Link
              href="/our-story"
              className="mt-6 inline-flex items-center gap-2 rounded-md bg-maroon-800 px-5 py-2.5 text-sm font-medium text-ivory-50 transition hover:bg-maroon-700"
            >
              <span>Explore Our Showroom</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {/* Right 3 Pillars */}
          <div className="grid grid-cols-1 gap-5 border-t border-maroon-800/15 pt-6 md:col-span-2 md:grid-cols-3 lg:col-span-3 lg:grid-cols-1 lg:border-l lg:border-t-0 lg:pl-[2vw] lg:pt-0">
            {pillars.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <div key={pillar.title} className="flex items-start gap-3.5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-gold-600/30 bg-ivory-50 text-maroon-800">
                    <Icon className="h-4 w-4" />
                  </div>
                  <div>
                    <h3 className="font-serif text-base font-semibold text-maroon-900">
                      {pillar.title}
                    </h3>
                    <p className="mt-0.5 text-xs leading-relaxed text-ink-muted">
                      {pillar.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
