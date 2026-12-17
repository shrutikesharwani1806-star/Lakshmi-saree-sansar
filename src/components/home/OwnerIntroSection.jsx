"use client";

import Link from "next/link";
import {
  ArrowRight,
  Award,
  Calendar,
  MapPin,
  MessageCircle,
  Phone,
  Quote,
  Sparkles,
} from "lucide-react";
import EditorialImage from "@/components/EditorialImage";
import { STORE_INFO } from "@/data/catalog";
import { useStore } from "@/context/StoreContext";

export default function OwnerIntroSection() {
  const { siteMedia } = useStore();
  const { owner } = STORE_INFO;

  return (
    <section
      id="owner-intro"
      className="royal-section-py relative overflow-hidden border-t border-gold-400/20 bg-gradient-to-b from-maroon-800 to-maroon-900 text-ivory-50"
    >
      <div className="royal-container">
        <div className="grid grid-cols-1 items-center gap-[5vh] lg:grid-cols-12 lg:gap-[4vw]">
          {/* Owner Portrait Frame */}
          <div className="lg:col-span-5">
            <div className="mx-auto w-full max-w-[85vw] overflow-hidden rounded-2xl border border-gold-400/35 bg-maroon-950 p-2 shadow-royal sm:max-w-[60vw] md:max-w-[46vw] lg:max-w-none">
              <EditorialImage
                src={siteMedia.owner}
                slotId="site-owner"
                alt={`${owner.name} — Owner of Lakshmi Saree Sansar`}
                slotLabel={owner.imageSlot}
                motif="owner"
                variant="dark"
                imgPosition="object-center"
                badgeText={`Opened ${STORE_INFO.openedDate}`}
                priority
                className="aspect-[3/4] w-full max-h-[650px] rounded-xl"
              />
            </div>
          </div>

          {/* Owner Intro, Experience & About Shop Details */}
          <div className="lg:col-span-7">
            <p className="text-xs font-medium uppercase tracking-[0.28em] text-gold-300">
              Owner Introduction &amp; About Our Shop
            </p>
            <h2 className="fluid-section-title mt-2 font-serif font-normal text-ivory-50">
              {owner.name}
            </h2>
            <p className="mt-1 text-sm font-medium text-gold-300">
              {owner.title} • {STORE_INFO.experience} Experience
            </p>

            <blockquote className="mt-[2.8vh] rounded-xl border border-gold-400/25 bg-maroon-950/65 p-5">
              <Quote className="mb-2 h-5 w-5 text-gold-400" />
              <p className="font-serif text-lg italic leading-relaxed text-ivory-50 sm:text-xl">
                &ldquo;{owner.quote}&rdquo;
              </p>
            </blockquote>

            <p className="fluid-subtitle mt-[2.4vh] leading-relaxed text-ivory-200/85">
              {owner.bio}
            </p>

            {/* About the Shop Detail Cards */}
            <div className="mt-[3vh] grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="flex items-start gap-3 rounded-xl border border-gold-400/20 bg-maroon-950/50 p-3.5">
                <Calendar className="mt-0.5 h-4 w-4 shrink-0 text-gold-300" />
                <div>
                  <p className="text-[11px] uppercase tracking-wider text-gold-300">
                    Shop Opened On
                  </p>
                  <p className="mt-0.5 text-sm font-semibold text-ivory-50">
                    {STORE_INFO.openedDate}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 rounded-xl border border-gold-400/20 bg-maroon-950/50 p-3.5">
                <Award className="mt-0.5 h-4 w-4 shrink-0 text-gold-300" />
                <div>
                  <p className="text-[11px] uppercase tracking-wider text-gold-300">
                    Experience &amp; Timings
                  </p>
                  <p className="mt-0.5 text-sm font-semibold text-ivory-50">
                    {STORE_INFO.experience} • {STORE_INFO.hours}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 rounded-xl border border-gold-400/20 bg-maroon-950/50 p-3.5">
                <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-gold-300" />
                <div>
                  <p className="text-[11px] uppercase tracking-wider text-gold-300">
                    Retail &amp; Bulk Supply
                  </p>
                  <p className="mt-0.5 text-sm font-semibold text-ivory-50">
                    Best Quality Cloths, All Dresses &amp; Bulk Orders
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 rounded-xl border border-gold-400/20 bg-maroon-950/50 p-3.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold-300" />
                <div>
                  <p className="text-[11px] uppercase tracking-wider text-gold-300">
                    Showroom Location
                  </p>
                  <p className="mt-0.5 text-xs font-medium leading-snug text-ivory-50">
                    {STORE_INFO.address}
                  </p>
                  <a
                    href={STORE_INFO.mapsUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-1 inline-block text-[11px] font-semibold text-gold-300 underline underline-offset-4 hover:text-gold-400"
                  >
                    Open in Google Maps →
                  </a>
                </div>
              </div>
            </div>

            <div className="mt-[3.5vh] flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:gap-4">
              <a
                href={`tel:+91${STORE_INFO.phone}`}
                className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-gold-400 px-5 py-2.5 text-sm font-semibold text-maroon-950 transition hover:bg-gold-300 sm:w-auto"
              >
                <Phone className="h-4 w-4" />
                <span>Call {STORE_INFO.phone}</span>
              </a>
              <a
                href={`https://wa.me/${STORE_INFO.whatsapp}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex w-full items-center justify-center gap-2 rounded-md border border-gold-400/45 px-5 py-2.5 text-sm font-medium text-ivory-100 transition hover:bg-maroon-800 sm:w-auto"
              >
                <MessageCircle className="h-4 w-4 text-gold-300" />
                <span>WhatsApp {STORE_INFO.whatsappDisplay}</span>
              </a>
              <Link
                href="/our-story"
                className="inline-flex w-full items-center justify-center gap-2 rounded-md border border-gold-400/25 px-4 py-2.5 text-sm font-medium text-gold-300 transition hover:bg-maroon-800 sm:w-auto"
              >
                <span>See Showroom</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
