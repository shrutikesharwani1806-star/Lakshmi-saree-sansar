"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Camera, ChevronLeft, ChevronRight, Plus } from "lucide-react";
import EditorialImage from "@/components/EditorialImage";
import ImageCropEditor from "@/components/owner/ImageCropEditor";
import { useStore } from "@/context/StoreContext";

function getCircularOffset(index, activeIndex, total) {
  let diff = (index - activeIndex) % total;
  if (diff < 0) diff += total;
  if (diff > total / 2) diff -= total;
  return diff;
}

export default function ClothCarouselRail() {
  const { railCards, isAdmin, addRailCard } = useStore();
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [cropModal, setCropModal] = useState(null);
  const prevOffsetsRef = useRef({});

  const total = railCards.length;

  useEffect(() => {
    if (total > 0 && activeIndex >= total) {
      setActiveIndex(0);
    }
  }, [total, activeIndex]);

  useEffect(() => {
    if (total === 0) return;
    const nextMap = {};
    railCards.forEach((card, index) => {
      nextMap[card.id] = getCircularOffset(index, activeIndex, total);
    });
    prevOffsetsRef.current = nextMap;
  }, [activeIndex, railCards, total]);

  useEffect(() => {
    if (paused || total <= 1 || cropModal) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % total);
    }, 2600);
    return () => clearInterval(timer);
  }, [paused, total, cropModal]);

  const autoFitRailImage = (file) =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error("Read error"));
      reader.onload = () => {
        const img = new Image();
        img.onerror = () => resolve(reader.result);
        img.onload = () => {
          const w = Math.min(720, Math.max(240, img.naturalWidth || 720));
          const h = Math.max(240, Math.round((w * (img.naturalHeight || 960)) / (img.naturalWidth || 720)));
          const canvas = document.createElement("canvas");
          canvas.width = w;
          canvas.height = h;
          canvas.getContext("2d").drawImage(img, 0, 0, w, h);
          resolve(canvas.toDataURL("image/jpeg", 0.78));
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });

  const handleQuickAddFiles = async (fileList) => {
    const files = Array.from(fileList || []).filter((f) =>
      f.type.startsWith("image/")
    );
    if (files.length === 0) return;
    if (files.length === 1) {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === "string") {
          setCropModal({
            src: reader.result,
            title: "Crop & Add to Timeline Rail",
          });
        }
      };
      reader.readAsDataURL(files[0]);
      return;
    }
    for (const file of files) {
      try {
        const fitted = await autoFitRailImage(file);
        const cleanTitle = file.name.replace(/\.[^/.]+$/, "").replace(/[-_]+/g, " ");
        addRailCard({
          badge: "New Arrival",
          title: cleanTitle || "Showroom Highlight",
          subtitle: "Lakshmi Saree Sansar",
          category: "saree",
          image: fitted,
        });
      } catch {
        // skip unreadable file
      }
    }
    setActiveIndex(total);
  };

  const step = (delta) => {
    if (total <= 1) return;
    setActiveIndex((prev) => (prev + delta + total) % total);
  };

  if (total === 0) {
    return (
      <div className="relative flex flex-col justify-between overflow-hidden rounded-2xl border border-gold-400/25 bg-gradient-to-b from-maroon-950 via-[#1b0806] to-maroon-950 p-6 text-center shadow-royal">
        <div className="flex h-[220px] flex-col items-center justify-center sm:h-[270px]">
          <p className="font-serif text-xl text-gold-300">Showroom Dress Timeline</p>
          <p className="mt-1.5 max-w-xs text-xs text-ivory-200/75">
            {isAdmin
              ? "Upload & crop photos below to start the rotating dress timeline."
              : "Live showroom highlights uploaded by our team will appear here."}
          </p>
          {isAdmin && (
            <label className="mt-4 inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-gold-400 px-4 py-2 text-xs font-semibold text-maroon-950 shadow-sm transition hover:bg-gold-300">
              <Camera className="h-3.5 w-3.5" />
              <Plus className="h-3 w-3 -ml-0.5" />
              <span>Add Timeline Photo(s)</span>
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={(e) => {
                  handleQuickAddFiles(e.target.files);
                  e.target.value = "";
                }}
                className="hidden"
              />
            </label>
          )}
        </div>
        {cropModal && (
          <ImageCropEditor
            src={cropModal.src}
            initialAspect="3/4"
            title={cropModal.title}
            onCancel={() => setCropModal(null)}
            onApply={(croppedDataUrl) => {
              const added = addRailCard({
                badge: "New Arrival",
                title: "Showroom Highlight",
                subtitle: "Lakshmi Saree Sansar",
                category: "saree",
                image: croppedDataUrl,
              });
              if (added) {
                setActiveIndex(0);
              }
              setCropModal(null);
            }}
          />
        )}
      </div>
    );
  }

  return (
    <div
      className="relative flex flex-col justify-between overflow-hidden rounded-2xl border border-gold-400/25 bg-gradient-to-b from-maroon-950 via-[#1b0806] to-maroon-950 p-4 shadow-royal sm:p-6"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {/* Pure Image Sliding Stage (No Texts, No Rotation: Right -> Front -> Left) */}
      <div className="relative mx-auto flex h-[230px] w-full items-center justify-center overflow-hidden sm:h-[295px] md:h-[315px] lg:h-[325px]">
        {railCards.map((card, index) => {
          const offset = getCircularOffset(index, activeIndex, total);
          const prevOffset = prevOffsetsRef.current[card.id] ?? offset;

          const isWrappingBack =
            Math.abs(offset - prevOffset) > 2 ||
            (Math.abs(offset) >= 2 && Math.abs(prevOffset) >= 2);

          let translateX = "0%";
          let scale = 1;
          let opacity = 1;
          let zIndex = 30;

          if (offset === 0) {
            translateX = "0%";
            scale = 1;
            opacity = 1;
            zIndex = 30;
          } else if (offset === 1) {
            translateX = "70%";
            scale = 0.82;
            opacity = 0.7;
            zIndex = 20;
          } else if (offset === -1) {
            translateX = "-70%";
            scale = 0.82;
            opacity = 0.7;
            zIndex = 20;
          } else if (offset > 1) {
            translateX = "135%";
            scale = 0.68;
            opacity = 0;
            zIndex = 10;
          } else {
            translateX = "-135%";
            scale = 0.68;
            opacity = 0;
            zIndex = 10;
          }

          return (
            <Link
              key={card.id}
              href={`/shop?category=${card.category || "saree"}`}
              aria-label={card.title}
              style={{
                transform: `translateX(${translateX}) scale(${scale})`,
                opacity,
                zIndex,
                transition: isWrappingBack
                  ? "none"
                  : "transform 700ms cubic-bezier(0.22, 1, 0.36, 1), opacity 700ms ease",
                pointerEvents: Math.abs(offset) <= 1 ? "auto" : "none",
              }}
              className={`group absolute block h-[210px] w-[150px] overflow-hidden rounded-xl border bg-maroon-900 shadow-royal sm:h-[270px] sm:w-[195px] md:h-[290px] md:w-[210px] ${
                offset === 0
                  ? "border-gold-400/75"
                  : "border-gold-400/25 hover:border-gold-400/60"
              }`}
            >
              <EditorialImage
                src={card.image}
                slotId={card.id}
                alt={card.title}
                variant="dark"
                showSlotHint={false}
                cardData={{
                  kind: "rail",
                  id: card.id,
                  title: card.title,
                  subtitle: card.subtitle,
                  badge: card.badge,
                }}
                className="h-full w-full"
              />
            </Link>
          );
        })}
      </div>

      {/* Minimal Icon-Only Controls & Dots */}
      <div className="mt-4 flex items-center justify-between gap-2 px-1">
        <button
          type="button"
          onClick={() => step(-1)}
          aria-label="Previous dress"
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-gold-400/35 bg-maroon-900 text-gold-300 transition hover:bg-gold-400 hover:text-maroon-950"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>

        <div className="flex flex-wrap items-center justify-center gap-1.5">
          {total <= 10 ? (
            railCards.map((c, idx) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setActiveIndex(idx)}
                aria-label={`Show slide ${idx + 1}`}
                className={`h-1.5 rounded-full transition-all ${
                  idx === activeIndex
                    ? "w-5 bg-gold-400"
                    : "w-1.5 bg-gold-400/30 hover:bg-gold-400/60"
                }`}
              />
            ))
          ) : (
            <span className="rounded-full border border-gold-400/30 bg-maroon-900/90 px-3 py-1 text-[11px] font-medium tracking-wider text-gold-300">
              Timeline {activeIndex + 1} / {total}
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={() => step(1)}
          aria-label="Next dress"
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-gold-400/35 bg-maroon-900 text-gold-300 transition hover:bg-gold-400 hover:text-maroon-950"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>

      {isAdmin && (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-gold-400/15 pt-3">
          <span className="text-[11px] text-ivory-200/75">
            {total} Timeline Photos • Plays sequentially before repeating
          </span>
          <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-gold-400 px-3 py-1 text-[11px] font-semibold text-maroon-950 shadow-sm transition hover:bg-gold-300">
            <Camera className="h-3.5 w-3.5" />
            <Plus className="h-3 w-3 -ml-0.5" />
            <span>Add Timeline Photo(s)</span>
            <input
              type="file"
              accept="image/*"
              multiple
              onChange={(e) => {
                handleQuickAddFiles(e.target.files);
                e.target.value = "";
              }}
              className="hidden"
            />
          </label>
        </div>
      )}

      {cropModal && (
        <ImageCropEditor
          src={cropModal.src}
          initialAspect="3/4"
          title={cropModal.title}
          onCancel={() => setCropModal(null)}
          onApply={(croppedDataUrl) => {
            const added = addRailCard({
              badge: "New Arrival",
              title: "Showroom Highlight",
              subtitle: "Lakshmi Saree Sansar",
              category: "sarees",
              image: croppedDataUrl,
            });
            if (added) {
              setActiveIndex(total);
            }
            setCropModal(null);
          }}
        />
      )}
    </div>
  );
}
