"use client";

import {
  Armchair,
  BadgeIndianRupee,
  Crown,
  MessageCircle,
  PackageCheck,
  Phone,
  Wind,
} from "lucide-react";
import EditorialImage from "@/components/EditorialImage";
import { CUSTOMER_SERVICES, STORE_INFO } from "@/data/catalog";
import { useStore } from "@/context/StoreContext";

const SERVICE_ICONS = [
  Wind,
  Armchair,
  Crown,
  BadgeIndianRupee,
  PackageCheck,
];

export default function CustomerServicesSection() {
  const { siteMedia } = useStore();
  return (
    <section
      id="customer-services"
      className="royal-section-py bg-maroon-900 text-ivory-50"
    >
      <div className="royal-container">
        {/* Header + Showroom Comfort Intro */}
        <div className="grid grid-cols-1 items-center gap-[4.5vh] lg:grid-cols-12 lg:gap-[3.5vw]">
          <div className="lg:col-span-6">
            <p className="text-xs font-medium uppercase tracking-[0.26em] text-gold-300">
              Showroom Comfort &amp; Bulk Supply
            </p>
            <h2 className="fluid-section-title mt-2 font-serif font-normal text-ivory-50">
              Designed for{" "}
              <span className="italic text-gold-300">
                Comfortable Family Shopping
              </span>
            </h2>
            <p className="fluid-subtitle mt-4 max-w-xl leading-relaxed text-ivory-200/85">
              At {STORE_INFO.name}, shopping for weddings and festivals is
              designed to feel comfortable, unhurried, and memorable — with good
              quality dresses at affordable rates for both single and bulk
              orders.
            </p>

            {/* 5 Service Cards (5th spans full width neatly on sm+) */}
            <div className="mt-[4vh] grid grid-cols-1 gap-4 sm:grid-cols-2">
              {CUSTOMER_SERVICES.map((service, idx) => {
                const Icon = SERVICE_ICONS[idx % SERVICE_ICONS.length];
                const isLastOdd = idx === CUSTOMER_SERVICES.length - 1;
                return (
                  <div
                    key={service.id}
                    className={`rounded-xl border border-gold-400/20 bg-maroon-950/75 p-5 transition hover:border-gold-400/45 ${
                      isLastOdd ? "sm:col-span-2" : ""
                    }`}
                  >
                    <div className="flex items-start gap-3.5">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-gold-400/35 bg-maroon-800 text-gold-300">
                        <Icon className="h-5 w-5" />
                      </div>
                      <div className="flex-1">
                        <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-gold-300">
                          {service.subtitle}
                        </p>
                        <h3 className="mt-1 font-serif text-xl font-medium text-ivory-50">
                          {service.title}
                        </h3>
                        <p className="mt-1.5 text-xs leading-relaxed text-ivory-200/75">
                          {service.description}
                        </p>

                        {service.id === "srv-bulk" && (
                          <div className="mt-3 flex flex-wrap gap-2">
                            <a
                              href={`tel:+91${STORE_INFO.phone}`}
                              className="inline-flex items-center gap-1.5 rounded-md bg-gold-400 px-3 py-1.5 text-[11px] font-semibold text-maroon-950 hover:bg-gold-300"
                            >
                              <Phone className="h-3 w-3" />
                              <span>Bulk Inquiry: {STORE_INFO.phone}</span>
                            </a>
                            <a
                              href={`https://wa.me/${STORE_INFO.whatsapp}?text=${encodeURIComponent(
                                "Namaste Lakshmi Saree Sansar, I would like to inquire about bulk cloth / wedding orders."
                              )}`}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1.5 rounded-md border border-gold-400/40 px-3 py-1.5 text-[11px] font-medium text-gold-300 hover:bg-maroon-800"
                            >
                              <MessageCircle className="h-3 w-3" />
                              <span>WhatsApp Bulk Order</span>
                            </a>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right Real Showroom Sitting & AC Interior Photos */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-6 lg:grid-cols-1">
            <div className="overflow-hidden rounded-2xl border border-gold-400/30 bg-maroon-950 p-2 shadow-royal">
              <EditorialImage
                src={siteMedia.showroomInterior1}
                slotId="service-interior-1"
                alt="Air-Conditioned Showroom & Family Sitting Arrangement at Lakshmi Saree Sansar"
                variant="dark"
                aspect="4/3"
                imgPosition="object-center"
                badgeText="AC Showroom & Seating"
                className="h-[34vh] min-h-[220px] max-h-[360px] w-full rounded-xl"
              />
            </div>
            <div className="overflow-hidden rounded-2xl border border-gold-400/30 bg-maroon-950 p-2 shadow-royal">
              <EditorialImage
                src={siteMedia.showroomInterior2}
                slotId="service-interior-2"
                alt="Complete Wedding Outfits & Bulk Cloth Stock inside Lakshmi Saree Sansar"
                variant="dark"
                aspect="4/3"
                imgPosition="object-center"
                badgeText="Wedding & Bulk Collection"
                className="h-[30vh] min-h-[200px] max-h-[320px] w-full rounded-xl"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
