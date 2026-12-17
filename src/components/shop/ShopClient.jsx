"use client";

import { useMemo, useState, useEffect } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Camera, Crop, Plus, Search, SlidersHorizontal, X } from "lucide-react";
import ProductCard from "@/components/ProductCard";
import ImageCropEditor from "@/components/owner/ImageCropEditor";
import { CATEGORIES } from "@/data/catalog";
import { matchesDressSearch } from "@/lib/searchHelpers";
import { useStore } from "@/context/StoreContext";

function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Could not read file"));
    reader.onload = () => resolve(reader.result);
    reader.readAsDataURL(file);
  });
}

export default function ShopClient() {
  const { dresses, isAdmin, addCustomDress } = useStore();
  const searchParams = useSearchParams();
  const router = useRouter();

  const initialCategory = searchParams.get("category") || "all";
  const initialQuery = searchParams.get("q") || "";

  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [searchTerm, setSearchTerm] = useState(initialQuery);
  const [sortBy, setSortBy] = useState("featured");

  // Admin quick upload into current category list
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [uploadCatId, setUploadCatId] = useState(
    initialCategory !== "all" ? initialCategory : "saree"
  );
  const [uploadImage, setUploadImage] = useState("");
  const [uploadTitle, setUploadTitle] = useState("");
  const [uploadFabric, setUploadFabric] = useState("");
  const [uploadOccasion, setUploadOccasion] = useState("");
  const [uploadDesc, setUploadDesc] = useState("");
  const [cropSrc, setCropSrc] = useState("");

  useEffect(() => {
    const cat = searchParams.get("category") || "all";
    setSelectedCategory(cat);
    setSearchTerm(searchParams.get("q") || "");
    if (cat !== "all") {
      setUploadCatId(cat);
    }
  }, [searchParams]);

  const handleOpenCategoryUpload = () => {
    setUploadCatId(selectedCategory !== "all" ? selectedCategory : "saree");
    setShowUploadModal(true);
  };

  const handleQuickFilePick = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const rawUrl = await readFileAsDataUrl(file);
      setCropSrc(rawUrl);
    } catch {
      // ignore
    }
    e.target.value = "";
  };

  const handleQuickUploadSubmit = (e) => {
    e.preventDefault();
    if (!uploadImage) return;
    const catObj = CATEGORIES.find((c) => c.id === uploadCatId) || CATEGORIES[0];
    const ok = addCustomDress({
      name: uploadTitle.trim() || `${catObj.name} Design`,
      category: catObj.id,
      categoryLabel: catObj.name,
      collectionId: "",
      fabric: uploadFabric.trim() || catObj.countLabel,
      work: "Lakshmi Saree Sansar Showroom",
      occasion: uploadOccasion.trim() || catObj.name,
      color: "Showroom Special",
      description:
        uploadDesc.trim() ||
        `Available at Lakshmi Saree Sansar, Near NDC College, Dhanpuri.`,
      bestseller: true,
      motif: catObj.motif || "bridal",
      image: uploadImage,
    });
    if (ok) {
      setUploadImage("");
      setUploadTitle("");
      setUploadFabric("");
      setUploadOccasion("");
      setUploadDesc("");
      setShowUploadModal(false);
    }
  };

  const handleCategoryChange = (catId) => {
    setSelectedCategory(catId);
    const params = new URLSearchParams();
    if (catId !== "all") params.set("category", catId);
    if (searchTerm.trim()) params.set("q", searchTerm.trim());
    const qs = params.toString();
    router.replace(qs ? `/shop?${qs}` : "/shop", { scroll: false });
  };

  const filteredProducts = useMemo(() => {
    let list = [...dresses];

    if (selectedCategory !== "all") {
      list = list.filter((p) => p.category === selectedCategory);
    }

    if (searchTerm.trim()) {
      list = list.filter((p) => matchesDressSearch(p, searchTerm));
    }

    if (sortBy === "bestseller") {
      list.sort((a, b) => Number(b.bestseller) - Number(a.bestseller));
    } else if (sortBy === "name-asc") {
      list.sort((a, b) => a.name.localeCompare(b.name));
    }

    return list;
  }, [dresses, selectedCategory, searchTerm, sortBy]);

  const activeCategoryObj = CATEGORIES.find((c) => c.id === selectedCategory);

  return (
    <div className="min-h-[82vh] bg-ivory-100">
      {/* Page Hero Banner */}
      <section className="border-b border-gold-400/20 bg-gradient-to-r from-maroon-900 via-maroon-800 to-maroon-900 py-[5.5vh] text-ivory-50 sm:py-[7vh]">
        <div className="royal-container">
          <p className="text-xs font-medium uppercase tracking-[0.26em] text-gold-300">
            Lakshmi Saree Sansar Showcase
          </p>
          <h1 className="fluid-section-title mt-2 font-serif font-normal text-ivory-50">
            {activeCategoryObj ? activeCategoryObj.name : "All Indian Couture"}
          </h1>
          <p className="fluid-subtitle mt-3 max-w-2xl text-ivory-200/80">
            {activeCategoryObj
              ? activeCategoryObj.description
              : "Browse our curated showroom showcase of Sarees, Bridal Lehengas, Bridal Sarees, Lehengas, Rajputi Poshaks, Suits, and Party Wears."}
          </p>
        </div>
      </section>

      {/* Filter & Showcase Grid */}
      <section className="royal-container py-[5vh]">
        {/* Category Pills */}
        <div className="no-scrollbar flex flex-nowrap gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0">
          <button
            type="button"
            onClick={() => handleCategoryChange("all")}
            className={`shrink-0 rounded-full px-4 py-2 text-xs font-semibold transition ${
              selectedCategory === "all"
                ? "bg-maroon-800 text-ivory-50"
                : "border border-maroon-800/20 bg-ivory-50 text-maroon-900 hover:border-maroon-800"
            }`}
          >
            All Attire ({dresses.length})
          </button>
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => handleCategoryChange(cat.id)}
              className={`shrink-0 rounded-full px-4 py-2 text-xs font-semibold transition ${
                selectedCategory === cat.id
                  ? "bg-maroon-800 text-ivory-50"
                  : "border border-maroon-800/20 bg-ivory-50 text-maroon-900 hover:border-maroon-800"
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>

        {/* Search & Sort Controls */}
        <div className="mt-[3vh] flex flex-col justify-between gap-4 rounded-xl border border-maroon-800/15 bg-ivory-50 p-4 sm:flex-row sm:items-center">
          <div className="relative flex-1 sm:max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Filter by fabric, zari, occasion..."
              className="w-full rounded-lg border border-maroon-800/20 bg-white py-2 pl-9 pr-8 text-sm text-ink-dark placeholder:text-ink-muted/60 focus:border-maroon-800 focus:outline-none"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm("")}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-ink-muted hover:text-maroon-800"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="flex items-center justify-between gap-3 sm:justify-end">
            <span className="text-xs text-ink-muted">
              Showing <strong>{filteredProducts.length}</strong> designs
            </span>
            <div className="flex items-center gap-2">
              <SlidersHorizontal className="h-4 w-4 text-maroon-800" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="rounded-lg border border-maroon-800/20 bg-white px-3 py-2 text-xs font-medium text-ink-dark focus:border-maroon-800 focus:outline-none"
              >
                <option value="featured">Sort: Featured</option>
                <option value="bestseller">Sort: Top Sellers</option>
                <option value="name-asc">Sort: Name (A - Z)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Admin Quick Upload Bar for Selected Category */}
        {isAdmin && (
          <div className="mt-4 flex flex-col justify-between gap-3 rounded-xl border border-gold-600/35 bg-maroon-950 p-4 text-ivory-50 sm:flex-row sm:items-center">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-gold-300">
                Admin Category Upload •{" "}
                {activeCategoryObj ? activeCategoryObj.name : "All Categories"}
              </p>
              <p className="mt-0.5 text-xs text-ivory-200/80">
                {activeCategoryObj
                  ? `Upload ${activeCategoryObj.name} photos here, or click Update on any card below to change its image.`
                  : "Pick a category folder above or upload new dress photos directly into any category list."}
              </p>
            </div>
            <button
              type="button"
              onClick={handleOpenCategoryUpload}
              className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg bg-gold-400 px-4 py-2 text-xs font-semibold text-maroon-950 transition hover:bg-gold-300"
            >
              <Plus className="h-4 w-4" />
              <span>
                Upload to{" "}
                {activeCategoryObj ? activeCategoryObj.name : "Category"}
              </span>
            </button>
          </div>
        )}

        {/* Dresses Grid */}
        {filteredProducts.length > 0 ? (
          <div className="mt-[4vh] grid grid-cols-1 gap-[3.5vw] sm:grid-cols-2 sm:gap-[2.2vw] lg:grid-cols-4 lg:gap-[1.5vw]">
            {filteredProducts.map((product) => (
              <ProductCard key={product.id} product={product} theme="light" />
            ))}
          </div>
        ) : (
          <div className="mt-[6vh] rounded-2xl border border-maroon-800/15 bg-ivory-50 p-10 text-center sm:p-12">
            <p className="font-serif text-2xl text-maroon-900">
              No matching garments found
            </p>
            <p className="mt-2 text-sm text-ink-muted">
              Try clearing your search filter or exploring another attire
              category.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchTerm("");
                handleCategoryChange("all");
              }}
              className="mt-5 rounded-md bg-maroon-800 px-5 py-2.5 text-sm font-medium text-ivory-50 hover:bg-maroon-700"
            >
              Show All Attire
            </button>
          </div>
        )}
      </section>

      {/* Admin Quick Upload Modal */}
      {showUploadModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <div className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl border border-gold-400/35 bg-maroon-950 p-6 text-ivory-50 shadow-royal">
            <div className="flex items-center justify-between border-b border-gold-400/20 pb-3">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-gold-300">
                  Admin Upload Into List
                </p>
                <h3 className="font-serif text-xl text-ivory-50">
                  Add{" "}
                  {CATEGORIES.find((c) => c.id === uploadCatId)?.name ||
                    "Dress"}{" "}
                  Photo
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowUploadModal(false)}
                className="rounded-full p-1.5 text-ivory-200 hover:bg-maroon-800"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleQuickUploadSubmit} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-medium text-gold-300">
                  Target Category List
                </label>
                <select
                  value={uploadCatId}
                  onChange={(e) => setUploadCatId(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-gold-400/25 bg-maroon-900 px-3.5 py-2 text-sm text-ivory-50 focus:border-gold-400 focus:outline-none"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-gold-300">
                  Dress Image *
                </label>
                {uploadImage && (
                  <div className="mt-2 overflow-hidden rounded-xl border border-gold-400/30 bg-maroon-900">
                    <img
                      src={uploadImage}
                      alt="Upload preview"
                      className="h-44 w-full object-cover object-bottom"
                    />
                  </div>
                )}
                <div className="mt-2 flex flex-wrap gap-2">
                  <label className="inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg bg-gold-400 px-3 py-2 text-xs font-semibold text-maroon-950 hover:bg-gold-300">
                    <Camera className="h-4 w-4" />
                    <span>
                      {uploadImage ? "Change Photo" : "Choose & Crop Photo"}
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleQuickFilePick}
                      className="hidden"
                    />
                  </label>
                  {uploadImage && (
                    <button
                      type="button"
                      onClick={() => setCropSrc(uploadImage)}
                      className="inline-flex items-center gap-1 rounded-lg border border-gold-400/35 px-3 py-2 text-xs font-medium text-gold-300 hover:bg-maroon-800"
                    >
                      <Crop className="h-3.5 w-3.5" />
                      <span>Re-Crop</span>
                    </button>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-gold-300">
                  Item Name / Title (Optional)
                </label>
                <input
                  type="text"
                  value={uploadTitle}
                  onChange={(e) => setUploadTitle(e.target.value)}
                  placeholder={`e.g. Royal ${
                    CATEGORIES.find((c) => c.id === uploadCatId)?.name || "Dress"
                  }`}
                  className="mt-1.5 w-full rounded-lg border border-gold-400/25 bg-maroon-900 px-3.5 py-2 text-sm text-ivory-50 focus:border-gold-400 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-gold-300">
                    Fabric / Work (Optional)
                  </label>
                  <input
                    type="text"
                    value={uploadFabric}
                    onChange={(e) => setUploadFabric(e.target.value)}
                    placeholder="e.g. Pure Silk & Zari"
                    className="mt-1.5 w-full rounded-lg border border-gold-400/25 bg-maroon-900 px-3 py-2 text-sm text-ivory-50 focus:border-gold-400 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gold-300">
                    Occasion (Optional)
                  </label>
                  <input
                    type="text"
                    value={uploadOccasion}
                    onChange={(e) => setUploadOccasion(e.target.value)}
                    placeholder="Wedding / Festive"
                    className="mt-1.5 w-full rounded-lg border border-gold-400/25 bg-maroon-900 px-3 py-2 text-sm text-ivory-50 focus:border-gold-400 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-gold-300">
                  Notes / Description (Optional)
                </label>
                <textarea
                  rows={2}
                  value={uploadDesc}
                  onChange={(e) => setUploadDesc(e.target.value)}
                  placeholder="Add description if needed..."
                  className="mt-1.5 w-full rounded-lg border border-gold-400/25 bg-maroon-900 px-3 py-2 text-sm text-ivory-50 focus:border-gold-400 focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={!uploadImage}
                className="w-full rounded-lg bg-gold-400 py-2.5 text-sm font-semibold text-maroon-950 transition hover:bg-gold-300 disabled:opacity-50"
              >
                Publish to{" "}
                {CATEGORIES.find((c) => c.id === uploadCatId)?.name || "List"}
              </button>
            </form>
          </div>
        </div>
      )}

      {cropSrc && (
        <ImageCropEditor
          src={cropSrc}
          initialAspect="3/4"
          title={`Crop ${
            CATEGORIES.find((c) => c.id === uploadCatId)?.name || "Dress"
          } Photo`}
          onCancel={() => setCropSrc("")}
          onApply={(cropped) => {
            setUploadImage(cropped);
            setCropSrc("");
          }}
        />
      )}
    </div>
  );
}
