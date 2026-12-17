"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, Camera, Crop, Plus, Trash2, X } from "lucide-react";
import EditorialImage from "@/components/EditorialImage";
import ImageCropEditor from "@/components/owner/ImageCropEditor";
import { CATEGORIES } from "@/data/catalog";
import { useStore } from "@/context/StoreContext";

function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Could not read file"));
    reader.onload = () => resolve(reader.result);
    reader.readAsDataURL(file);
  });
}

function CategoryCard({
  category,
  index,
  revealed,
  isFlowMode,
  isAdmin,
  onDeleteCustom,
}) {
  return (
    <div
      style={
        isFlowMode
          ? undefined
          : { transitionDelay: revealed ? `${index * 95}ms` : "0ms" }
      }
      className={`${
        isFlowMode
          ? "w-[46vw] min-w-[168px] max-w-[235px] shrink-0 pr-3 sm:w-[205px] sm:pr-4 lg:w-[215px]"
          : "h-full"
      } transition-all duration-700 ease-out ${
        isFlowMode || revealed
          ? "translate-x-0 opacity-100"
          : "translate-x-16 opacity-0"
      }`}
    >
      <div className="group relative flex h-full flex-col overflow-hidden rounded-xl border border-maroon-800/15 bg-ivory-50 shadow-card transition-all duration-300 hover:-translate-y-1 hover:border-gold-600/60">
        {isAdmin && category.isCustom && (
          <button
            type="button"
            onClick={() => onDeleteCustom(category.id)}
            aria-label={`Remove ${category.name}`}
            title="Admin: Remove this added card"
            className="absolute right-2 top-2 z-20 flex h-7 w-7 items-center justify-center rounded-full border border-red-300 bg-red-50/95 text-red-700 shadow-sm transition hover:bg-red-600 hover:text-white"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        )}

        <Link
          href={`/shop?category=${category.targetCategory || category.id}`}
          className="flex h-full flex-col"
        >
          <EditorialImage
            src={category.image}
            slotId={category.slotId}
            alt={category.name}
            slotLabel={category.imageSlot}
            motif={category.motif}
            variant="light"
            imgPosition="object-top"
            cardData={{
              kind: "slotText",
              id: category.slotId,
              title: category.name,
              subtitle: category.countLabel,
            }}
            showSlotHint={false}
            className="aspect-[3/4] w-full"
          />
          <div className="flex flex-1 flex-col justify-between p-3.5 text-center">
            <div>
              <h3 className="font-serif text-lg font-semibold text-maroon-900 group-hover:text-maroon-700">
                {category.name}
              </h3>
              <p className="mt-0.5 text-[11px] text-ink-muted">
                {category.countLabel}
              </p>
            </div>
            <span className="mt-2.5 inline-flex items-center justify-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-gold-600">
              <span>Explore</span>
              <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
            </span>
          </div>
        </Link>
      </div>
    </div>
  );
}

export default function CategoriesSection() {
  const {
    categoriesList,
    isAdmin,
    addCustomCategory,
    removeCustomCategory,
  } = useStore();
  const sectionRef = useRef(null);
  const [revealed, setRevealed] = useState(false);

  // Admin quick-add card modal state
  const [showAddModal, setShowAddModal] = useState(false);
  const [cardName, setCardName] = useState("");
  const [cardSubtitle, setCardSubtitle] = useState("");
  const [cardTarget, setCardTarget] = useState(CATEGORIES[0].id);
  const [cardImage, setCardImage] = useState("");
  const [cropSrc, setCropSrc] = useState("");

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setRevealed(true);
          observer.disconnect();
        }
      },
      { threshold: 0.12 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Static grid when 8 or fewer cards; continuous right-to-left repeating flow when > 8 cards
  const shouldFlow = categoriesList.length > 8;
  const flowDurationSeconds = Math.max(24, categoriesList.length * 4);

  const handleFilePick = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await readFileAsDataUrl(file);
      setCropSrc(dataUrl);
    } catch {
      // ignore read failure
    }
    e.target.value = "";
  };

  const handleAddSubmit = (e) => {
    e.preventDefault();
    if (!cardName.trim() || !cardImage) return;
    const ok = addCustomCategory({
      name: cardName,
      countLabel: cardSubtitle || "Showroom Collection",
      targetCategory: cardTarget,
      image: cardImage,
    });
    if (ok) {
      setCardName("");
      setCardSubtitle("");
      setCardImage("");
      setShowAddModal(false);
    }
  };

  return (
    <section
      ref={sectionRef}
      className="royal-section-py overflow-x-hidden bg-ivory-100 text-ink-dark"
    >
      <div className="royal-container">
        <div
          className={`flex flex-col justify-between gap-4 transition-all duration-700 sm:flex-row sm:items-end ${
            revealed ? "translate-x-0 opacity-100" : "translate-x-8 opacity-0"
          }`}
        >
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.26em] text-gold-600">
              All Dress Categories
            </p>
            <h2 className="fluid-section-title mt-1.5 font-serif font-medium text-maroon-900">
              Sarees, Bridal Lehengas, Suits &amp; More
            </h2>
          </div>

          <div className="flex flex-col items-start gap-3 sm:items-end">
            <p className="fluid-subtitle max-w-md leading-relaxed text-ink-muted sm:text-right">
              Every traditional and festive category available at Lakshmi Saree
              Sansar — sarees, bridal sarees, lehengas, bridal lehengas, suits,
              poshaks, and party wear.
            </p>

            {isAdmin && (
              <button
                type="button"
                onClick={() => setShowAddModal(true)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-maroon-800 px-4 py-2 text-xs font-semibold text-ivory-50 shadow-card transition hover:bg-maroon-700"
              >
                <Plus className="h-3.5 w-3.5 text-gold-300" />
                <span>
                  Add Category Card ({categoriesList.length}{" "}
                  {shouldFlow ? "• Flowing" : "• Static ≤ 8"})
                </span>
              </button>
            )}
          </div>
        </div>

        {/* Continuous Right-to-Left Flow when > 8 cards; Static Responsive Grid when <= 8 */}
        {shouldFlow ? (
          <div className="relative mt-[4.5vh] overflow-hidden py-1">
            <div
              className="animate-lss-category-flow"
              style={{ "--lss-flow-duration": `${flowDurationSeconds}s` }}
            >
              <div className="flex items-stretch">
                {categoriesList.map((category, index) => (
                  <CategoryCard
                    key={`flow-a-${category.id}`}
                    category={category}
                    index={index}
                    revealed={revealed}
                    isFlowMode
                    isAdmin={isAdmin}
                    onDeleteCustom={removeCustomCategory}
                  />
                ))}
              </div>
              <div className="flex items-stretch" aria-hidden="true">
                {categoriesList.map((category, index) => (
                  <CategoryCard
                    key={`flow-b-${category.id}`}
                    category={category}
                    index={index}
                    revealed={revealed}
                    isFlowMode
                    isAdmin={isAdmin}
                    onDeleteCustom={removeCustomCategory}
                  />
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div
            className={`mt-[4.5vh] grid grid-cols-2 gap-[3vw] sm:grid-cols-3 sm:gap-[2vw] md:grid-cols-4 ${
              categoriesList.length === 8 ? "xl:grid-cols-8" : "xl:grid-cols-7"
            } xl:gap-[1.1vw]`}
          >
            {categoriesList.map((category, index) => (
              <CategoryCard
                key={category.id}
                category={category}
                index={index}
                revealed={revealed}
                isFlowMode={false}
                isAdmin={isAdmin}
                onDeleteCustom={removeCustomCategory}
              />
            ))}
          </div>
        )}
      </div>

      {/* Admin Add Category Card Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <div className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl border border-gold-400/35 bg-maroon-950 p-6 text-ivory-50 shadow-royal">
            <div className="flex items-center justify-between border-b border-gold-400/20 pb-3">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-gold-300">
                  Admin • Dress Categories
                </p>
                <h3 className="font-serif text-xl text-ivory-50">
                  Add New Category Card
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="rounded-full p-1.5 text-ivory-200 hover:bg-maroon-800"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="mt-2.5 text-xs text-ivory-200/75">
              Currently showing <strong>{categoriesList.length}</strong> cards.
              When more than 8 cards are added, they continuously flow right to
              left in a repeating loop.
            </p>

            <form onSubmit={handleAddSubmit} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-medium text-gold-300">
                  Card Image *
                </label>
                {cardImage && (
                  <div className="mt-2 overflow-hidden rounded-xl border border-gold-400/30 bg-maroon-900">
                    <img
                      src={cardImage}
                      alt="Category preview"
                      className="h-44 w-full object-cover object-bottom"
                    />
                  </div>
                )}
                <div className="mt-2 flex flex-wrap gap-2">
                  <label className="inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg bg-gold-400 px-3 py-2 text-xs font-semibold text-maroon-950 hover:bg-gold-300">
                    <Camera className="h-4 w-4" />
                    <span>
                      {cardImage ? "Upload Different Photo" : "Choose & Crop Photo"}
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleFilePick}
                      className="hidden"
                    />
                  </label>
                  {cardImage && (
                    <button
                      type="button"
                      onClick={() => setCropSrc(cardImage)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-gold-400/35 px-3 py-2 text-xs font-medium text-gold-300 hover:bg-maroon-800"
                    >
                      <Crop className="h-3.5 w-3.5" />
                      <span>Re-Crop</span>
                    </button>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-gold-300">
                  Card Title *
                </label>
                <input
                  type="text"
                  required
                  value={cardName}
                  onChange={(e) => setCardName(e.target.value)}
                  placeholder="e.g. Haldi Special / Dulhan Choli"
                  className="mt-1.5 w-full rounded-lg border border-gold-400/25 bg-maroon-900 px-3.5 py-2 text-sm text-ivory-50 focus:border-gold-400 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-gold-300">
                  Short Sub-Label (2–3 words)
                </label>
                <input
                  type="text"
                  value={cardSubtitle}
                  onChange={(e) => setCardSubtitle(e.target.value)}
                  placeholder="e.g. Handcrafted & Festive"
                  className="mt-1.5 w-full rounded-lg border border-gold-400/25 bg-maroon-900 px-3.5 py-2 text-sm text-ivory-50 focus:border-gold-400 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-gold-300">
                  Opens Showcase Category
                </label>
                <select
                  value={cardTarget}
                  onChange={(e) => setCardTarget(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-gold-400/25 bg-maroon-900 px-3.5 py-2 text-sm text-ivory-50 focus:border-gold-400 focus:outline-none"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="submit"
                disabled={!cardImage || !cardName.trim()}
                className="w-full rounded-lg bg-gold-400 py-2.5 text-sm font-semibold text-maroon-950 transition hover:bg-gold-300 disabled:opacity-50"
              >
                Add Card to Section
              </button>
            </form>
          </div>
        </div>
      )}

      {cropSrc && (
        <ImageCropEditor
          src={cropSrc}
          initialAspect="3/4"
          title="Crop Category Card Image"
          onCancel={() => setCropSrc("")}
          onApply={(cropped) => {
            setCardImage(cropped);
            setCropSrc("");
          }}
        />
      )}
    </section>
  );
}
