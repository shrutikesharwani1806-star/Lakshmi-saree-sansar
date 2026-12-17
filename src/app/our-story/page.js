import Link from "next/link";
import { ArrowRight, MapPin, Shirt, Sparkles } from "lucide-react";
import ShowroomGallery from "@/components/our-story/ShowroomGallery";
import OwnerIntroSection from "@/components/home/OwnerIntroSection";
import { STORE_INFO } from "@/data/catalog";

export const metadata = {
  title: "Our Showroom & Owner | Lakshmi Saree Sansar",
  description:
    "Visit Lakshmi Saree Sansar near NDC College, Dhanpuri, behind Siddharth Institute for sarees, bridal lehengas, suits, party wear, and poshaks.",
};

export default function OurStoryPage() {
  return (
    <div className="bg-ivory-100 text-ink-dark">
      {/* Intro Hero */}
      <section className="bg-maroon-900 py-[7.5vh] text-ivory-50 sm:py-[9.5vh]">
        <div className="royal-container text-center">
          <p className="text-xs font-medium uppercase tracking-[0.28em] text-gold-300">
            Opened {STORE_INFO.openedDate} • {STORE_INFO.experience} Experience
          </p>
          <h1 className="fluid-section-title mx-auto mt-3 max-w-4xl font-serif font-normal">
            Inside{" "}
            <span className="italic text-gold-300">Lakshmi Saree Sansar</span>
          </h1>
          <p className="fluid-subtitle mx-auto mt-5 max-w-2xl leading-relaxed text-ivory-200/85">
            Opened on {STORE_INFO.openedDate} at {STORE_INFO.address}, our
            showroom provides best quality cloths and all types of dresses —
            sarees, bridal sarees, lehengas, bridal lehengas, suits, party
            wears, and poshaks.
          </p>
        </div>
      </section>

      {/* Real Showroom Gallery */}
      <section id="karigars" className="royal-container royal-section-py">
        <ShowroomGallery />

        {/* 3 Real Highlights */}
        <div className="mt-[6vh] grid grid-cols-1 gap-[3vw] md:grid-cols-3 md:gap-[2vw]">
          <div className="rounded-xl border border-maroon-800/15 bg-ivory-50 p-6">
            <Sparkles className="h-5 w-5 text-gold-600" />
            <h3 className="mt-3 font-serif text-xl font-semibold text-maroon-900">
              Bridal &amp; Festive Variety
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-ink-muted">
              From heavy bridal lehengas and bridal sarees to haldi, sangeet,
              and reception attire, explore designs curated for every ceremony.
            </p>
          </div>
          <div className="rounded-xl border border-maroon-800/15 bg-ivory-50 p-6">
            <Shirt className="h-5 w-5 text-gold-600" />
            <h3 className="mt-3 font-serif text-xl font-semibold text-maroon-900">
              Suits, Party Wears &amp; Poshaks
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-ink-muted">
              Complete wardrobe selections for brides, bridesmaids, and family
              members in one comfortable showroom setting.
            </p>
          </div>
          <div className="rounded-xl border border-maroon-800/15 bg-ivory-50 p-6">
            <MapPin className="h-5 w-5 text-gold-600" />
            <h3 className="mt-3 font-serif text-xl font-semibold text-maroon-900">
              Easy Dhanpuri Location
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-ink-muted">
              {STORE_INFO.address}. Visit with your family to see colours,
              fabrics, and embroidery up close.
            </p>
          </div>
        </div>

        <div className="mt-[5vh] text-center">
          <Link
            href="/shop"
            className="inline-flex items-center gap-2 rounded-md bg-maroon-800 px-6 py-3 text-sm font-semibold text-ivory-50 hover:bg-maroon-700"
          >
            <span>Explore Our Dresses</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      {/* Owner Introduction */}
      <OwnerIntroSection />
    </div>
  );
}
