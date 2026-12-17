"use client";

import {
  Clock,
  ExternalLink,
  MapPin,
  MessageCircle,
  PackageCheck,
  Phone,
  User,
} from "lucide-react";
import EditorialImage from "@/components/EditorialImage";
import ReviewsQrCard from "@/components/ReviewsQrCard";
import { STORE_INFO } from "@/data/catalog";
import { useStore } from "@/context/StoreContext";

export default function ContactPage() {
  const { siteMedia } = useStore();

  return (
    <div className="bg-ivory-100 text-ink-dark">
      <section className="bg-maroon-900 py-[7vh] text-ivory-50 sm:py-[8.5vh]">
        <div className="royal-container text-center">
          <p className="text-xs font-medium uppercase tracking-[0.26em] text-gold-300">
            Visit Showroom • {STORE_INFO.hours}
          </p>
          <h1 className="fluid-section-title mt-2 font-serif font-normal">
            {STORE_INFO.name} — Dhanpuri
          </h1>
          <p className="fluid-subtitle mx-auto mt-3 max-w-2xl text-ivory-200/80">
            Visit our air-conditioned showroom at {STORE_INFO.address} for full
            wedding outfits, best sitting arrangement, bulk cloth orders, and
            quality dresses at affordable rates.
          </p>
        </div>
      </section>

      <section className="royal-container royal-section-py">
        <div className="grid grid-cols-1 gap-[4.5vh] lg:grid-cols-12 lg:gap-[3.5vw]">
          {/* Real Showroom Info & Photo */}
          <div className="space-y-6 lg:col-span-5">
            <div className="overflow-hidden rounded-2xl border border-maroon-800/15 bg-ivory-50 shadow-card">
              <EditorialImage
                src={siteMedia.showroomWindow}
                slotId="showroom-window"
                alt="Lakshmi Saree Sansar Showroom"
                variant="dark"
                aspect="4/3"
                imgPosition="object-[50%_38%]"
                badgeText="AC Showroom • Dhanpuri"
                className="h-[28vh] min-h-[200px] w-full"
              />
              <div className="p-6">
                <h2 className="font-serif text-2xl font-medium text-maroon-900">
                  {STORE_INFO.name}
                </h2>
                <p className="mt-1 text-xs uppercase tracking-widest text-gold-600">
                  Showroom &amp; Owner Details
                </p>

                <div className="mt-4 space-y-3.5 text-sm text-ink-muted">
                  <p className="flex items-center gap-3">
                    <User className="h-5 w-5 shrink-0 text-maroon-800" />
                    <span>
                      Owner: <strong>{STORE_INFO.owner.name}</strong>
                    </span>
                  </p>
                  <p className="flex items-start gap-3">
                    <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-maroon-800" />
                    <span>{STORE_INFO.address}</span>
                  </p>
                  <p className="flex items-center gap-3">
                    <Phone className="h-5 w-5 shrink-0 text-maroon-800" />
                    <a
                      href={`tel:+91${STORE_INFO.phone}`}
                      className="font-medium text-maroon-900 hover:text-maroon-700"
                    >
                      Phone: {STORE_INFO.phone}
                    </a>
                  </p>
                  <p className="flex items-center gap-3">
                    <MessageCircle className="h-5 w-5 shrink-0 text-maroon-800" />
                    <a
                      href={`https://wa.me/${STORE_INFO.whatsapp}`}
                      target="_blank"
                      rel="noreferrer"
                      className="font-medium text-maroon-900 hover:text-maroon-700"
                    >
                      WhatsApp: 9893866118
                    </a>
                  </p>
                  <p className="flex items-center gap-3">
                    <Clock className="h-5 w-5 shrink-0 text-maroon-800" />
                    <span>{STORE_INFO.hours} (Opens 10:30 AM, Closes 9:30 PM)</span>
                  </p>
                  <p className="flex items-center gap-3">
                    <PackageCheck className="h-5 w-5 shrink-0 text-maroon-800" />
                    <span>Retail &amp; Bulk Cloth Orders Available</span>
                  </p>
                </div>

                <a
                  href={STORE_INFO.mapsUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-maroon-800 px-4 py-2.5 text-xs font-semibold text-ivory-50 transition hover:bg-maroon-700"
                >
                  <ExternalLink className="h-3.5 w-3.5 text-gold-300" />
                  <span>Get Directions on Google Maps</span>
                </a>
              </div>
            </div>
          </div>

          {/* Embedded Google Map — Lakshmi Saree Sansar, Burhar, Dhanpuri */}
          <div className="lg:col-span-7">
            <div className="flex h-full flex-col overflow-hidden rounded-2xl border border-maroon-800/20 bg-ivory-50 p-3 shadow-card sm:p-4">
              <div className="flex flex-col justify-between gap-2 px-2 pb-3 pt-1 sm:flex-row sm:items-center">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-gold-600">
                    Google Map Location • Burhar, Dhanpuri
                  </p>
                  <h2 className="font-serif text-2xl font-medium text-maroon-900">
                    Lakshmi Saree Sansar — Burhar, Dhanpuri (Near NDC College)
                  </h2>
                </div>
                <a
                  href={STORE_INFO.mapsUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-md bg-maroon-800 px-3.5 py-2 text-xs font-semibold text-ivory-50 hover:bg-maroon-700"
                >
                  <span>Open on Google Maps</span>
                  <ExternalLink className="h-3.5 w-3.5 text-gold-300" />
                </a>
              </div>
              <iframe
                title="Lakshmi Saree Sansar Burhar Dhanpuri Google Map"
                src={STORE_INFO.mapsEmbedUrl}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="min-h-[380px] w-full flex-1 rounded-xl border-0 lg:min-h-[480px]"
              />
            </div>
          </div>
        </div>

        <div className="mt-8">
          <ReviewsQrCard compact />
        </div>
      </section>
    </div>
  );
}
