"use client";

import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { useStore } from "@/context/StoreContext";

const OUTFIT_STAGES = [
  {
    id: "party",
    category: "party-wear",
    label: "Party Wear",
    title: "Glamorous Party Wear",
    subtitle: "Sculpted Wine Pleated Drape & Gold Belt",
    dressTop: "#8B1C2B",
    dressBottom: "#4F0D18",
    gold: "#F2CD7D",
    goldLight: "#FFF0C2",
    sheer: "rgba(242, 205, 125, 0.34)",
  },
  {
    id: "suit",
    category: "suits",
    label: "Suit",
    title: "Graceful Festive Suit",
    subtitle: "Emerald & Gold Embroidered Anarkali",
    dressTop: "#1A6B52",
    dressBottom: "#0E4232",
    gold: "#F0C86E",
    goldLight: "#FFF5D6",
    sheer: "rgba(240, 200, 110, 0.36)",
  },
  {
    id: "lehenga",
    category: "bridal-lehenga",
    label: "Lehenga",
    title: "Royal Bridal Lehenga",
    subtitle: "Crimson Velvet Zardozi & Bridal Veil",
    dressTop: "#9E1322",
    dressBottom: "#5C0913",
    gold: "#F4D186",
    goldLight: "#FFF1C9",
    sheer: "rgba(244, 209, 134, 0.34)",
  },
  {
    id: "poshak",
    category: "poshak",
    label: "Poshak",
    title: "Traditional Rajputi Poshak",
    subtitle: "Rani Gotta Patti Odhani & Kundan",
    dressTop: "#B81D52",
    dressBottom: "#700E31",
    gold: "#F5D388",
    goldLight: "#FFF4D9",
    sheer: "rgba(245, 211, 136, 0.38)",
  },
];

function FashionDollIllustration({ outfit }) {
  const isPoshak = outfit.id === "poshak";
  const isLehenga = outfit.id === "lehenga";
  const isSuit = outfit.id === "suit";
  const isParty = outfit.id === "party";

  return (
    <svg
      key={outfit.id}
      viewBox="0 0 320 440"
      className="animate-lss-doll-change h-[240px] w-[178px] drop-shadow-[0_22px_34px_rgba(0,0,0,0.6)] sm:h-[320px] sm:w-[235px] lg:h-[345px] lg:w-[255px]"
      fill="none"
    >
      <defs>
        <linearGradient id="skinGrad" x1="160" y1="50" x2="160" y2="220" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FAD5B8" />
          <stop offset="100%" stopColor="#E9B48F" />
        </linearGradient>
        <linearGradient id="hairGrad" x1="160" y1="30" x2="160" y2="140" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#2C1814" />
          <stop offset="100%" stopColor="#120806" />
        </linearGradient>
        <linearGradient id="dressGrad" x1="160" y1="130" x2="160" y2="410" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={outfit.dressTop} />
          <stop offset="100%" stopColor={outfit.dressBottom} />
        </linearGradient>
        <radialGradient id="stageGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="rgba(244,209,134,0.45)" />
          <stop offset="100%" stopColor="rgba(244,209,134,0)" />
        </radialGradient>
      </defs>

      {/* Soft Aura Behind Doll */}
      <ellipse cx="160" cy="220" rx="125" ry="165" fill="url(#stageGlow)" />
      {/* Golden Pedestal Shadow */}
      <ellipse cx="160" cy="416" rx="95" ry="13" fill="rgba(242,205,125,0.28)" />

      {/* Flowing Bridal Veil / Odhani Behind Shoulders */}
      {(isLehenga || isPoshak) && (
        <path
          d="M114 78 C84 140, 62 245, 56 368 Q160 392 264 368 C258 245, 236 140, 206 78 C188 46, 132 46, 114 78 Z"
          fill={outfit.sheer}
          stroke={outfit.gold}
          strokeWidth="1.8"
          strokeDasharray="5 3"
        />
      )}

      {/* Flowing Hair Locks + Royal Bun + White/Gold Gajra */}
      <ellipse cx="160" cy="54" rx="26" ry="22" fill="url(#hairGrad)" />
      <path
        d="M132 52 C138 30, 182 30, 188 52"
        stroke={outfit.goldLight}
        strokeWidth="5"
        strokeLinecap="round"
        strokeDasharray="2 7"
      />
      {/* Side Hair Curls */}
      <path
        d="M132 70 C122 92, 120 116, 128 134 C132 120, 134 98, 138 82 Z"
        fill="url(#hairGrad)"
      />
      <path
        d="M188 70 C198 92, 200 116, 192 134 C188 120, 186 98, 182 82 Z"
        fill="url(#hairGrad)"
      />

      {/* Graceful Face Silhouette */}
      <path
        d="M136 68 C136 52, 184 52, 184 68 C184 94, 174 114, 160 117 C146 114, 136 94, 136 68 Z"
        fill="url(#skinGrad)"
      />
      {/* Hair Parting */}
      <path d="M135 72 C136 50, 160 48, 160 58 C160 48, 184 50, 185 72 C178 58, 142 58, 135 72 Z" fill="url(#hairGrad)" />

      {/* Maang Tikka / Rajasthani Borla */}
      <line x1="160" y1="53" x2="160" y2="66" stroke={outfit.gold} strokeWidth="1.8" />
      <circle cx="160" cy="67" r={isPoshak ? "5" : "3.6"} fill={outfit.gold} stroke={outfit.goldLight} strokeWidth="1" />

      {/* Bindi */}
      <circle cx="160" cy="75" r="1.8" fill="#A6111B" />

      {/* Arched Eyebrows & Almond Eyes with Lashes */}
      <path d="M143 80 Q148 77 154 80" stroke="#2D1510" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M166 80 Q172 77 177 80" stroke="#2D1510" strokeWidth="1.6" strokeLinecap="round" />
      {/* Eye whites + dark iris + catchlight */}
      <path d="M143 85 Q148.5 81.5 154 85 Q148.5 88.5 143 85 Z" fill="#FFFDF9" />
      <path d="M166 85 Q171.5 81.5 177 85 Q171.5 88.5 166 85 Z" fill="#FFFDF9" />
      <circle cx="148.5" cy="85" r="2.6" fill="#23100C" />
      <circle cx="171.5" cy="85" r="2.6" fill="#23100C" />
      <circle cx="149.3" cy="84.2" r="0.8" fill="#FFFFFF" />
      <circle cx="172.3" cy="84.2" r="0.8" fill="#FFFFFF" />
      {/* Winged Eyeliner */}
      <path d="M141 84 Q148.5 81 154.5 84.5" stroke="#1E0C09" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M165.5 84.5 Q171.5 81 179 84" stroke="#1E0C09" strokeWidth="1.5" strokeLinecap="round" />

      {/* Soft Blush & Delicate Nose */}
      <ellipse cx="143" cy="93" rx="5" ry="2.6" fill="rgba(224,104,104,0.28)" />
      <ellipse cx="177" cy="93" rx="5" ry="2.6" fill="rgba(224,104,104,0.28)" />
      <path d="M160 85 L158.5 94 Q160 95.5 161.5 94" stroke="#C98A68" strokeWidth="1.2" strokeLinecap="round" />
      {/* Nose Ring (Nath) for Lehenga & Poshak */}
      {(isLehenga || isPoshak) && (
        <circle cx="155" cy="95" r="3.6" stroke={outfit.gold} strokeWidth="1.3" />
      )}

      {/* Rose Lips Smile */}
      <path d="M153 102 Q160 107 167 102 Q160 100 153 102 Z" fill="#B83546" />
      <path d="M154 102 Q160 105.5 166 102" stroke="#8C1D2D" strokeWidth="0.9" fill="none" />

      {/* Ornate Jhumka Earrings */}
      <circle cx="133" cy="91" r="3.2" fill={outfit.gold} />
      <path d="M128 95 Q133 93 138 95 L136 105 L130 105 Z" fill={outfit.gold} />
      <circle cx="187" cy="91" r="3.2" fill={outfit.gold} />
      <path d="M182 95 Q187 93 192 95 L190 105 L184 105 Z" fill={outfit.gold} />

      {/* Slender Neck & Shoulders */}
      <path d="M151 114 L151 132 L169 132 L169 114 Z" fill="url(#skinGrad)" />
      <path
        d="M128 138 C134 128, 186 128, 192 138 L184 192 L136 192 Z"
        fill="url(#skinGrad)"
      />

      {/* Kundan Choker + Layered Bridal Necklace */}
      <path d="M148 128 Q160 136 172 128" stroke={outfit.gold} strokeWidth="4" strokeLinecap="round" />
      <path d="M141 136 Q160 158 179 136" stroke={outfit.goldLight} strokeWidth="2.2" strokeDasharray="2 3" />

      {/* Graceful Arms & Hands */}
      <path
        d="M128 140 C106 168, 96 206, 114 234"
        stroke="url(#skinGrad)"
        strokeWidth="10"
        strokeLinecap="round"
      />
      <path
        d="M192 140 C214 168, 224 206, 206 234"
        stroke="url(#skinGrad)"
        strokeWidth="10"
        strokeLinecap="round"
      />
      {/* Gold Bangles */}
      <path d="M107 220 L116 224" stroke={outfit.gold} strokeWidth="4" strokeLinecap="round" />
      <path d="M213 220 L204 224" stroke={outfit.gold} strokeWidth="4" strokeLinecap="round" />

      {/* --- OUTFIT SILHOUETTE --- */}
      {isParty ? (
        /* Sculpted Party Wear Draped Gown */
        <>
          <path
            d="M132 136 L188 136 L178 202 L222 396 Q160 412 98 396 L142 202 Z"
            fill="url(#dressGrad)"
            stroke={outfit.gold}
            strokeWidth="2"
          />
          {/* Sculpted Bodice Vertical Pleats */}
          <line x1="146" y1="138" x2="148" y2="196" stroke={outfit.goldLight} strokeWidth="1" strokeOpacity="0.6" />
          <line x1="160" y1="138" x2="160" y2="196" stroke={outfit.goldLight} strokeWidth="1" strokeOpacity="0.6" />
          <line x1="174" y1="138" x2="172" y2="196" stroke={outfit.goldLight} strokeWidth="1" strokeOpacity="0.6" />
          {/* Waist Belt */}
          <rect x="139" y="194" width="42" height="8" rx="3" fill={outfit.gold} />
          {/* Draped Pallu Sash */}
          <path
            d="M130 136 L152 136 L204 392 L176 398 Z"
            fill={outfit.sheer}
            stroke={outfit.gold}
            strokeWidth="1.5"
          />
          <path d="M104 388 Q160 404 216 388" stroke={outfit.gold} strokeWidth="3.5" />
        </>
      ) : isSuit ? (
        /* Embroidered Emerald & Gold Anarkali Suit */
        <>
          <path
            d="M130 136 L190 136 L180 200 L238 390 Q160 412 82 390 L140 200 Z"
            fill="url(#dressGrad)"
            stroke={outfit.gold}
            strokeWidth="2"
          />
          {/* Zari Neckline Yoke */}
          <path d="M144 138 L176 138 L168 174 L152 174 Z" fill={outfit.gold} fillOpacity="0.28" stroke={outfit.gold} strokeWidth="1.4" />
          {/* Kalidar Flare Seams */}
          <line x1="160" y1="200" x2="160" y2="398" stroke={outfit.gold} strokeWidth="1.2" strokeOpacity="0.55" />
          <line x1="148" y1="200" x2="118" y2="394" stroke={outfit.gold} strokeWidth="1" strokeOpacity="0.45" />
          <line x1="172" y1="200" x2="202" y2="394" stroke={outfit.gold} strokeWidth="1" strokeOpacity="0.45" />
          {/* Wide Zari Hem */}
          <path d="M86 378 Q160 400 234 378" stroke={outfit.gold} strokeWidth="6" />
          <path d="M92 366 Q160 386 228 366" stroke={outfit.goldLight} strokeWidth="1.8" strokeDasharray="3 3" />
          {/* Sheer Flowing Dupatta */}
          <path
            d="M128 136 Q158 205 214 252 L202 290 Q140 230 112 162 Z"
            fill={outfit.sheer}
            stroke={outfit.gold}
            strokeWidth="1.5"
          />
        </>
      ) : (
        /* Bridal Lehenga & Traditional Rajputi Poshak */
        <>
          {/* Fitted Embroidered Choli / Kurti */}
          <path
            d="M130 136 L190 136 L181 186 L139 186 Z"
            fill="url(#dressGrad)"
            stroke={outfit.gold}
            strokeWidth="2"
          />
          <path d="M146 138 Q160 156 174 138" stroke={outfit.goldLight} strokeWidth="2" />
          {/* Gold Waist Belt / Kamarbandh */}
          <rect x="137" y="192" width="46" height="8" rx="2.5" fill={outfit.gold} />
          {/* Grand Flared Lehenga / Ghaghra */}
          <path
            d="M137 200 L183 200 L256 396 Q160 420 64 396 Z"
            fill="url(#dressGrad)"
            stroke={outfit.gold}
            strokeWidth="2.2"
          />
          {/* Architectural Zardozi / Gotta Arch Panels */}
          <path d="M108 308 Q128 272 148 308 L148 394 L98 392 Z" fill={outfit.gold} fillOpacity="0.22" stroke={outfit.gold} strokeWidth="1.3" />
          <path d="M144 304 Q160 264 176 304 L176 398 L144 398 Z" fill={outfit.goldLight} fillOpacity="0.22" stroke={outfit.gold} strokeWidth="1.3" />
          <path d="M172 308 Q192 272 212 308 L222 392 L172 394 Z" fill={outfit.gold} fillOpacity="0.22" stroke={outfit.gold} strokeWidth="1.3" />
          {/* Intricate Bottom Gotta / Zari Border */}
          <path d="M68 384 Q160 408 252 384" stroke={outfit.gold} strokeWidth="7" />
          <path d="M74 370 Q160 392 246 370" stroke={outfit.goldLight} strokeWidth="2" strokeDasharray="4 3" />
          {/* Front Diagonal Odhani / Bridal Dupatta */}
          <path
            d="M130 136 L150 136 L214 318 L188 326 Z"
            fill={outfit.sheer}
            stroke={outfit.gold}
            strokeWidth="1.6"
          />
        </>
      )}

      {/* Delicate Embroidered Mojari / Jutti */}
      <ellipse cx="140" cy="406" rx="11" ry="5" fill={outfit.gold} />
      <ellipse cx="180" cy="406" rx="11" ry="5" fill={outfit.gold} />
    </svg>
  );
}

export default function AnimatedDollShowcase() {
  const { dresses, categoriesList } = useStore();
  const [stageIdx, setStageIdx] = useState(0);
  const [previewLoaded, setPreviewLoaded] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => {
      setStageIdx((prev) => (prev + 1) % OUTFIT_STAGES.length);
    }, 3200);
    return () => clearInterval(timer);
  }, []);

  const current = OUTFIT_STAGES[stageIdx];
  const livePhoto =
    dresses.find((d) => d.category === current.category && d.image)?.image ||
    categoriesList.find((c) => c.id === current.category && c.image)?.image ||
    "";

  useEffect(() => {
    setPreviewLoaded(false);
  }, [livePhoto]);

  return (
    <div className="relative flex flex-col items-center justify-between overflow-hidden rounded-3xl border border-gold-400/35 bg-gradient-to-b from-maroon-800/90 via-maroon-900 to-maroon-950 p-6 text-center text-ivory-50 shadow-royal sm:p-8">
      {/* Ornate Jharokha Arch Backdrop */}
      <div className="pointer-events-none absolute inset-x-8 top-6 bottom-24 rounded-t-full border border-gold-400/20 bg-maroon-950/35" />

      {/* Top Tag */}
      <div className="relative z-10">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-gold-400/40 bg-maroon-950/75 px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.22em] text-gold-300">
          Lakshmi Saree Sansar • Dressing Doll
        </span>
        <h2 className="mt-3 font-serif text-2xl font-medium text-ivory-50 sm:text-3xl">
          {current.title}
        </h2>
        <p className="mt-1 text-xs text-gold-300/90">{current.subtitle}</p>
      </div>

      {/* Animated Fashion Doll + Live Showroom Dress Card */}
      <div className="relative z-10 my-3 flex w-full flex-col items-center justify-center gap-3 sm:flex-row sm:gap-4">
        <div className="animate-lss-doll-float relative flex items-center justify-center">
          <FashionDollIllustration outfit={current} />
        </div>

        {/* Floating Mini Live Dress Preview Card (shown when owner uploaded live photo) */}
        {livePhoto && (
          <div className="relative w-24 overflow-hidden rounded-xl border border-gold-400/45 bg-maroon-950 shadow-royal sm:w-28">
            <div className="relative h-28 w-full sm:h-36">
              <img
                ref={(el) => {
                  if (el?.complete && el.naturalWidth > 0 && !previewLoaded) {
                    setPreviewLoaded(true);
                  }
                }}
                src={livePhoto}
                alt={current.label}
                onLoad={() => setPreviewLoaded(true)}
                onError={() => setPreviewLoaded(true)}
                className={`h-full w-full object-cover object-top transition-opacity duration-300 ${
                  previewLoaded ? "opacity-100" : "opacity-0"
                }`}
              />
              {!previewLoaded && (
                <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-maroon-950 text-gold-300">
                  <Loader2 className="h-5 w-5 animate-spin" />
                </div>
              )}
            </div>
            <p className="py-1 text-[10px] font-semibold uppercase tracking-wider text-gold-300 sm:py-1.5">
              {current.label}
            </p>
          </div>
        )}
      </div>

      {/* Clickable Outfit Selector Pills */}
      <div className="relative z-10 flex flex-wrap items-center justify-center gap-2">
        {OUTFIT_STAGES.map((stage, idx) => (
          <button
            key={stage.id}
            type="button"
            onClick={() => setStageIdx(idx)}
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
              idx === stageIdx
                ? "bg-gold-400 text-maroon-950 shadow-sm"
                : "border border-gold-400/30 bg-maroon-950/60 text-ivory-200 hover:border-gold-400/60"
            }`}
          >
            {stage.label}
          </button>
        ))}
      </div>
    </div>
  );
}
