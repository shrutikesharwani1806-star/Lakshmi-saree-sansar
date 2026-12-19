"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Award, Camera, Crown, Loader2, MapPin } from "lucide-react";
import { useStore } from "@/context/StoreContext";

function HeroTextContent() {
  return (
    <>
      {/* Location Tag Pill */}
      <div className="inline-flex items-center gap-2 rounded-full border border-gold-400/35 bg-maroon-950/75 px-4 py-1 text-[10px] font-semibold uppercase tracking-[0.22em] text-gold-300 sm:text-[11px]">
        <Crown className="h-3 w-3 text-gold-400" />
        <span>Near NDC College, Dhanpuri</span>
      </div>

      {/* Main Heading */}
      <h1 className="fluid-hero-title mt-3.5 font-serif font-normal tracking-tight text-ivory-50">
        The Elegance of{" "}
        <span className="mt-0.5 block italic text-gold-300">
          Timeless Indian Tradition
        </span>
      </h1>

      {/* Description */}
      <p className="mx-auto mt-3.5 max-w-xl text-sm leading-relaxed text-ivory-100/90 sm:text-base">
        Discover authentic traditional Indian wear at Lakshmi Saree Sansar.
        Explore beautiful sarees, bridal lehengas, suits, poshaks and party
        wear, thoughtfully brought together for every celebration.
      </p>

      {/* Primary Actions */}
      <div className="mt-5 flex flex-col items-center justify-center gap-3 sm:flex-row sm:gap-4">
        <Link
          href="/shop"
          className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-gold-400 px-6 py-3 text-sm font-semibold text-maroon-950 shadow-royal transition hover:bg-gold-300 sm:w-auto"
        >
          <span>Explore Dresses</span>
          <ArrowRight className="h-4 w-4" />
        </Link>
        <Link
          href="/contact"
          className="inline-flex w-full items-center justify-center gap-2 rounded-md border border-gold-400/35 bg-maroon-950/55 px-6 py-3 text-sm font-medium text-ivory-100 transition hover:border-gold-300 hover:bg-maroon-800/75 sm:w-auto"
        >
          Visit Dhanpuri Showroom
        </Link>
      </div>

      {/* Bottom 3 Highlights Row */}
      <div className="mt-6 grid grid-cols-1 gap-3 border-t border-gold-400/20 pt-4 text-xs font-medium text-ivory-100/95 sm:grid-cols-3 sm:gap-4">
        <div className="flex items-center justify-center gap-2">
          <Crown className="h-3.5 w-3.5 shrink-0 text-gold-300" />
          <span>Traditional &amp; Bridal Collections</span>
        </div>
        <div className="flex items-center justify-center gap-2 border-gold-400/20 sm:border-l sm:pl-3">
          <Award className="h-3.5 w-3.5 shrink-0 text-gold-300" />
          <span>Sarees, Suits &amp; Poshaks</span>
        </div>
        <div className="flex items-center justify-center gap-2 border-gold-400/20 sm:border-l sm:pl-3">
          <MapPin className="h-3.5 w-3.5 shrink-0 text-gold-300" />
          <span>Your Local Fashion Destination</span>
        </div>
      </div>
    </>
  );
}

export default function HeroSection() {
  const { siteMedia, storeLoaded, isAdmin, setActiveImageAction, slotTextOverrides } =
    useStore();

  const heroSrc = siteMedia.hero || (storeLoaded ? "/images/shop outside.jpeg" : "");
  const [heroImgLoaded, setHeroImgLoaded] = useState(false);

  useEffect(() => {
    setHeroImgLoaded(false);
  }, [heroSrc]);
  const isCustomHeroUpload = Boolean(
    siteMedia.hero && siteMedia.hero !== "/images/shop outside.jpeg"
  );
  const heroFocal = slotTextOverrides?.["site-hero"]?.focalPosition || "50% 24%";
  const heroLaptopFocal =
    slotTextOverrides?.["site-hero"]?.laptopFocalPosition || heroFocal;
  const heroLaptopContain = heroLaptopFocal === "contain";

  const openCoverEditor = () =>
    setActiveImageAction({
      slotId: "site-hero",
      label: "Landing Background Cover (Outside Shop)",
      src: heroSrc,
      aspect: "16/9",
    });

  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-maroon-800 via-maroon-900 to-maroon-950 text-ivory-50">
      {/* LAPTOP & DESKTOP (lg+): Full-bleed outside shop background keeping shop name clear on top & maroon-opacity box in middle */}
      <div className="relative hidden min-h-[calc(90vh-4.5rem)] items-end justify-center pt-[22vh] pb-[5vh] lg:flex xl:pt-[24vh]">
        {heroSrc && (
          <img
            ref={(el) => {
              if (el?.complete && el.naturalWidth > 0 && !heroImgLoaded) {
                setHeroImgLoaded(true);
              }
            }}
            src={heroSrc}
            alt="Lakshmi Saree Sansar Outside Showroom"
            decoding="async"
            fetchPriority="high"
            onLoad={() => setHeroImgLoaded(true)}
            onError={() => setHeroImgLoaded(true)}
            style={{
              "--lss-pos-mobile": heroFocal,
              "--lss-pos-laptop": heroLaptopContain ? "50% 50%" : heroLaptopFocal,
            }}
            className={`lss-responsive-img-pos pointer-events-none absolute inset-0 h-full w-full transition-opacity duration-500 ${
              heroImgLoaded ? "opacity-100" : "opacity-0"
            } ${
              heroLaptopContain ? "bg-maroon-950 object-contain" : "object-cover"
            }`}
          />
        )}
        {(!heroSrc || !heroImgLoaded) && (
          <div className="pointer-events-none absolute inset-0 flex items-start justify-center pt-10">
            <div className="inline-flex items-center gap-2 rounded-full border border-gold-400/35 bg-maroon-950/75 px-3.5 py-1.5 text-[11px] font-medium text-gold-300">
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              <span>Loading cover image...</span>
            </div>
          </div>
        )}

        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/10 via-maroon-950/20 to-maroon-950/60" />

        {isAdmin && (
          <button
            type="button"
            onClick={openCoverEditor}
            className="absolute right-4 top-4 z-20 inline-flex items-center gap-1.5 rounded-full border border-gold-400/75 bg-maroon-950/90 px-3.5 py-1.5 text-xs font-semibold text-gold-300 shadow-royal backdrop-blur-sm transition hover:bg-gold-400 hover:text-maroon-950"
          >
            <Camera className="h-3.5 w-3.5" />
            <span>Change Background Cover</span>
          </button>
        )}

        <div className="royal-container relative z-10 flex justify-center">
          <div
            style={{ backgroundColor: "rgba(42, 12, 9, 0.84)" }}
            className="w-full max-w-[44rem] rounded-2xl border border-gold-400/30 px-7 py-6 text-center shadow-[0_24px_60px_rgba(0,0,0,0.55)] backdrop-blur-md xl:px-9 xl:py-7"
          >
            <HeroTextContent />
          </div>
        </div>
      </div>

      {/* PHONE & TABLET (< lg): Maroon hero text block on top + full outside shop photo in separate box below */}
      <div className="royal-container relative py-[5vh] sm:py-[6vh] lg:hidden">
        <div className="text-center">
          <HeroTextContent />
        </div>

        <div className="relative mt-6 overflow-hidden rounded-2xl border border-gold-400/35 bg-maroon-950 p-1.5 shadow-royal">
          {isAdmin && (
            <button
              type="button"
              onClick={openCoverEditor}
              className="absolute right-3 top-3 z-20 inline-flex items-center gap-1.5 rounded-full border border-gold-400/75 bg-maroon-950/90 px-3 py-1.5 text-[11px] font-semibold text-gold-300 shadow-royal backdrop-blur-sm transition hover:bg-gold-400 hover:text-maroon-950"
            >
              <Camera className="h-3.5 w-3.5" />
              <span>Change Cover</span>
            </button>
          )}
          {heroSrc ? (
            <div className="relative overflow-hidden rounded-xl bg-maroon-900/70">
              <img
                ref={(el) => {
                  if (el?.complete && el.naturalWidth > 0 && !heroImgLoaded) {
                    setHeroImgLoaded(true);
                  }
                }}
                src={heroSrc}
                alt="Lakshmi Saree Sansar Outside Showroom"
                onLoad={() => setHeroImgLoaded(true)}
                onError={() => setHeroImgLoaded(true)}
                style={{ objectPosition: heroFocal }}
                className={`aspect-[4/3] w-full rounded-xl transition-opacity duration-500 ${
                  heroImgLoaded ? "opacity-100" : "opacity-0"
                } ${
                  isCustomHeroUpload
                    ? "bg-maroon-950 object-contain"
                    : "object-cover object-top"
                }`}
              />
              {!heroImgLoaded && (
                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-gold-300">
                  <Loader2 className="h-6 w-6 animate-spin" />
                  <span className="mt-1.5 text-[10px] uppercase tracking-widest">
                    Loading...
                  </span>
                </div>
              )}
            </div>
          ) : (
            <div className="flex aspect-[4/3] w-full flex-col items-center justify-center rounded-xl bg-maroon-900/70 text-gold-300">
              <Loader2 className="h-6 w-6 animate-spin" />
              <span className="mt-1.5 text-[10px] uppercase tracking-widest">
                Loading...
              </span>
            </div>
          )}
          <div className="flex items-center justify-between gap-2 px-3 py-2 text-[11px] text-gold-300">
            <span className="truncate font-medium">Lakshmi Saree Sansar • Dhanpuri</span>
            <span className="shrink-0 text-ivory-200/80">10:30 AM – 9:30 PM</span>
          </div>
        </div>
      </div>
    </section>
  );
}
