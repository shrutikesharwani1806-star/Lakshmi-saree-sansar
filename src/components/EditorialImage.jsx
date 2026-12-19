"use client";

import { useEffect, useRef, useState } from "react";
import { Camera, Crown, Loader2 } from "lucide-react";
import { CONSTANT_SLOT_IDS } from "@/data/railDefaults";
import { useStore } from "@/context/StoreContext";

const MOTIF_TITLES = {
  hero: "Bridal Editorial Portrait",
  bridal: "Bridal Lehenga Couture",
  saree: "Handwoven Silk Saree",
  lehenga: "Festive Designer Lehenga",
  poshak: "Royal Rajputi Poshak",
  suit: "Embroidered Silk Suit",
  party: "Evening Party Drape",
  craft: "Karigar Zardozi Craft",
  owner: "Founder Portrait",
};

export default function EditorialImage({
  src,
  alt,
  slotId,
  slotLabel,
  motif = "saree",
  variant = "dark",
  className = "",
  imgPosition = "object-center",
  aspect = "3/4",
  cardData = null,
  badgeText,
  showSlotHint = true,
  priority = false,
}) {
  const { isOwnerLoggedIn, setActiveImageAction, slotTextOverrides, storeLoaded } =
    useStore();
  const [pressing, setPressing] = useState(false);
  const [imgError, setImgError] = useState(false);
  const [imgLoaded, setImgLoaded] = useState(false);
  const imgRef = useRef(null);
  const timerRef = useRef(null);
  const longPressFiredRef = useRef(false);

  useEffect(() => {
    setImgError(false);
    if (
      src &&
      imgRef.current &&
      imgRef.current.complete &&
      imgRef.current.naturalWidth > 0
    ) {
      setImgLoaded(true);
    } else {
      setImgLoaded(false);
    }
  }, [src]);

  const isConstantSlot = Boolean(slotId && CONSTANT_SLOT_IDS.includes(slotId));
  const canAdminManage = Boolean(isOwnerLoggedIn && slotId && !isConstantSlot);
  const savedFocalPosition = slotId
    ? slotTextOverrides?.[slotId]?.focalPosition
    : undefined;
  const savedLaptopFocal = slotId
    ? slotTextOverrides?.[slotId]?.laptopFocalPosition
    : undefined;
  const isOwnerUploadedCrop = Boolean(
    src &&
      (src.startsWith("data:") ||
        src.startsWith("/uploads/") ||
        src.startsWith("/api/media/") ||
        src.includes("res.cloudinary.com"))
  );
  const laptopWantsCover =
    Boolean(savedLaptopFocal && savedLaptopFocal !== "contain");

  const defaultImgPosition =
    imgPosition === "object-bottom"
      ? "50% 100%"
      : imgPosition === "object-top"
      ? "50% 0%"
      : imgPosition === "object-center"
      ? "50% 50%"
      : imgPosition?.startsWith("object-[")
      ? imgPosition.slice(8, -1).replace(/_/g, " ")
      : "50% 25%";

  const startPress = () => {
    if (!canAdminManage) return;
    longPressFiredRef.current = false;
    setPressing(true);
    timerRef.current = setTimeout(() => {
      longPressFiredRef.current = true;
      setPressing(false);
      setActiveImageAction({
        slotId,
        label: alt || slotLabel || slotId,
        src: src || "",
        aspect,
        cardData,
      });
    }, 550);
  };

  const cancelPress = () => {
    setPressing(false);
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  const handleClickCapture = (e) => {
    if (longPressFiredRef.current) {
      e.preventDefault();
      e.stopPropagation();
      longPressFiredRef.current = false;
    }
  };

  // While live store state is still fetching for a dynamic slot, show clean loader
  if (!src && !storeLoaded && slotId && !isConstantSlot) {
    const isDarkLoader = variant === "dark";
    return (
      <div
        className={`relative flex flex-col items-center justify-center overflow-hidden ${
          isDarkLoader
            ? "bg-maroon-950/90 text-gold-300"
            : "bg-ivory-200/80 text-maroon-800"
        } ${className}`}
      >
        <div className="pointer-events-none absolute inset-0 animate-pulse bg-gradient-to-br from-transparent via-gold-400/10 to-transparent" />
        <Loader2 className="relative z-10 h-6 w-6 animate-spin" />
        <span className="relative z-10 mt-2 text-[10px] font-medium uppercase tracking-[0.18em] opacity-80">
          Loading...
        </span>
      </div>
    );
  }

  // Deleted or empty slot when Admin is signed in -> Camera Icon Add Image box
  if (!src && canAdminManage) {
    return (
      <div
        tabIndex={0}
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setActiveImageAction({
            slotId,
            label: alt || slotLabel || slotId,
            src: "",
            aspect,
            cardData,
          });
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            setActiveImageAction({
              slotId,
              label: alt || slotLabel || slotId,
              src: "",
              aspect,
              cardData,
            });
          }
        }}
        className={`relative flex cursor-pointer flex-col items-center justify-center overflow-hidden border-2 border-dashed border-gold-400/60 bg-maroon-950/90 text-ivory-50 transition hover:border-gold-300 hover:bg-maroon-900 ${className}`}
      >
        <div className="flex h-14 w-14 items-center justify-center rounded-full border border-gold-400/50 bg-maroon-800 text-gold-300 shadow-royal">
          <Camera className="h-7 w-7" />
        </div>
        <p className="mt-3 text-xs font-semibold uppercase tracking-wider text-gold-300">
          Add Image
        </p>
        <p className="mt-1 px-4 text-center text-[11px] text-ivory-200/70">
          Tap camera to upload &amp; crop
        </p>
      </div>
    );
  }

  if (src && !imgError) {
    return (
      <div
        onPointerDown={startPress}
        onPointerUp={cancelPress}
        onPointerLeave={cancelPress}
        onPointerCancel={cancelPress}
        onClickCapture={handleClickCapture}
        onContextMenu={(e) => {
          if (canAdminManage) {
            e.preventDefault();
            setActiveImageAction({
              slotId,
              label: alt || slotLabel || slotId,
              src,
              aspect,
              cardData,
            });
          }
        }}
        title={canAdminManage ? "Admin: Long-press to Delete, Crop, or Edit" : undefined}
        className={`relative overflow-hidden ${
          pressing ? "ring-4 ring-gold-400/80" : ""
        } ${canAdminManage ? "select-none" : ""} ${className}`}
      >
        <img
          ref={imgRef}
          src={src}
          alt={alt || MOTIF_TITLES[motif] || "Lakshmi Saree Sansar"}
          draggable={false}
          loading="eager"
          decoding="async"
          fetchPriority={priority ? "high" : "auto"}
          onLoad={() => setImgLoaded(true)}
          onError={() => {
            setImgError(true);
            setImgLoaded(true);
          }}
          style={{
            "--lss-pos-mobile": savedFocalPosition || defaultImgPosition,
            "--lss-pos-laptop":
              laptopWantsCover
                ? savedLaptopFocal
                : savedFocalPosition || defaultImgPosition,
          }}
          className={`lss-responsive-img-pos h-full w-full ${
            isOwnerUploadedCrop
              ? laptopWantsCover
                ? "bg-maroon-950/95 object-contain md:object-cover"
                : "bg-maroon-950/95 object-contain"
              : `object-cover ${savedFocalPosition || laptopWantsCover ? "" : imgPosition}`
          } transition-all duration-500 group-hover:scale-105 ${
            imgLoaded ? "opacity-100" : "opacity-0"
          }`}
        />
        {!imgLoaded && (
          <div
            className={`pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-center ${
              variant === "dark"
                ? "bg-maroon-950/90 text-gold-300"
                : "bg-ivory-200/85 text-maroon-800"
            }`}
          >
            <div className="absolute inset-0 animate-pulse bg-gradient-to-br from-transparent via-gold-400/10 to-transparent" />
            <Loader2 className="relative z-10 h-6 w-6 animate-spin" />
            <span className="relative z-10 mt-2 text-[10px] font-medium uppercase tracking-[0.18em] opacity-80">
              Loading image...
            </span>
          </div>
        )}
        {badgeText && (
          <span className="absolute left-3 top-3 rounded-full bg-maroon-950/80 px-3 py-1 text-[11px] uppercase tracking-widest text-gold-300 backdrop-blur-sm">
            {badgeText}
          </span>
        )}
        {canAdminManage && (
          <span
            tabIndex={0}
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              setActiveImageAction({
                slotId,
                label: alt || slotLabel || slotId,
                src,
                aspect,
                cardData,
              });
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                e.stopPropagation();
                setActiveImageAction({
                  slotId,
                  label: alt || slotLabel || slotId,
                  src,
                  aspect,
                  cardData,
                });
              }
            }}
            title="Admin: Change, Crop (Top/Middle/Bottom), or Delete Image"
            className="absolute bottom-2.5 right-2.5 z-20 inline-flex cursor-pointer items-center gap-1 rounded-full border border-gold-400/70 bg-maroon-950/90 px-2.5 py-1 text-[10px] font-semibold text-gold-300 shadow-md backdrop-blur-sm transition hover:bg-gold-400 hover:text-maroon-950"
          >
            <Camera className="h-3 w-3" />
            <span>Edit / Crop</span>
          </span>
        )}
      </div>
    );
  }

  const isDark = variant === "dark";

  return (
    <div
      className={`relative flex flex-col items-center justify-center overflow-hidden select-none ${
        isDark
          ? "bg-gradient-to-br from-[#4b1a14] via-[#34100c] to-[#1e0806] text-ivory-100"
          : "bg-gradient-to-br from-[#f2e4d3] via-[#ead7c0] to-[#dfc6a8] text-maroon-900"
      } ${className}`}
    >
      <svg
        viewBox="0 0 240 280"
        className={`pointer-events-none absolute inset-0 h-full w-full ${
          isDark ? "opacity-25 text-gold-400" : "opacity-20 text-maroon-700"
        }`}
        fill="none"
        preserveAspectRatio="xMidYMid slice"
      >
        <path
          d="M24 260V120C24 62 72 24 120 24C168 24 216 62 216 120V260"
          stroke="currentColor"
          strokeWidth="1.2"
        />
        <path
          d="M40 250V124C40 76 78 42 120 42C162 42 200 76 200 124V250"
          stroke="currentColor"
          strokeWidth="0.8"
          strokeDasharray="4 4"
        />
        <circle cx="120" cy="112" r="34" stroke="currentColor" strokeWidth="1" />
        <circle cx="120" cy="112" r="5" fill="currentColor" />
      </svg>

      {badgeText && (
        <span
          className={`absolute left-3 top-3 z-10 rounded-full px-3 py-1 text-[10px] font-medium uppercase tracking-[0.2em] ${
            isDark
              ? "border border-gold-400/30 bg-maroon-950/75 text-gold-300"
              : "border border-maroon-800/20 bg-ivory-50/85 text-maroon-800"
          }`}
        >
          {badgeText}
        </span>
      )}

      <div className="relative z-10 flex flex-col items-center px-5 text-center">
        <div
          className={`mb-3 flex h-11 w-11 items-center justify-center rounded-full border ${
            isDark
              ? "border-gold-400/40 bg-maroon-950/60 text-gold-400"
              : "border-maroon-800/25 bg-ivory-50/70 text-maroon-800"
          }`}
        >
          <Crown className="h-4 w-4" />
        </div>
        <p className="font-serif text-lg font-medium tracking-wide">
          {alt || MOTIF_TITLES[motif] || "Royal Couture"}
        </p>
        {showSlotHint && (
          <p
            className={`mt-1.5 rounded-full px-2.5 py-0.5 text-[10px] tracking-wider ${
              isDark
                ? "bg-maroon-950/65 text-ivory-200/75"
                : "bg-ivory-50/70 text-ink-muted"
            }`}
          >
            {slotLabel ? `Photo Slot: ${slotLabel}` : "Showroom Showcase"}
          </p>
        )}
      </div>
    </div>
  );
}
