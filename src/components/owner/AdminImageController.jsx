"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import {
  Camera,
  Check,
  Crop,
  LogOut,
  ShieldCheck,
  Trash2,
  Type,
  X,
} from "lucide-react";
import ImageCropEditor from "@/components/owner/ImageCropEditor";
import { getSuggestedDescription } from "@/data/catalog";
import { CONSTANT_SLOT_IDS } from "@/data/railDefaults";
import { useStore } from "@/context/StoreContext";

function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Could not read file"));
    reader.onload = () => resolve(reader.result);
    reader.readAsDataURL(file);
  });
}

export default function AdminImageController() {
  const {
    isOwnerLoggedIn,
    ownerSession,
    logoutOwner,
    activeImageAction,
    setActiveImageAction,
    uploadSlotImage,
    deleteImageSlot,
    editDressCard,
    removeDressCard,
    editCollection,
    updateSlotText,
  } = useStore();

  const fileInputRef = useRef(null);
  const [cropPayload, setCropPayload] = useState(null); // { src, aspect, title, slotId, label, cardData }
  const [editingText, setEditingText] = useState(false);
  const [titleVal, setTitleVal] = useState("");
  const [subtitleVal, setSubtitleVal] = useState("");
  const [badgeVal, setBadgeVal] = useState("");
  const [descriptionVal, setDescriptionVal] = useState("");

  if (!isOwnerLoggedIn) return null;

  const openTextEditor = () => {
    const card = activeImageAction?.cardData || {};
    setTitleVal(card.title || "");
    setSubtitleVal(card.subtitle || "");
    setBadgeVal(card.badge || card.occasion || "");
    setDescriptionVal(card.description || "");
    setEditingText(true);
  };

  const handleSaveCardText = (e) => {
    e.preventDefault();
    if (!activeImageAction?.cardData) return;
    const { kind, id } = activeImageAction.cardData;
    if (kind === "dress") {
      editDressCard(id, {
        name: titleVal,
        fabric: subtitleVal,
        occasion: badgeVal,
        description: descriptionVal,
      });
    } else if (kind === "rail") {
      updateSlotText(id, {
        title: titleVal,
        subtitle: subtitleVal,
        badge: badgeVal,
      });
    } else if (kind === "collection") {
      editCollection(id, {
        title: titleVal,
        eyebrow: subtitleVal,
        description: descriptionVal,
      });
    } else if (kind === "slotText") {
      updateSlotText(id, {
        title: titleVal,
        name: titleVal,
        subtitle: subtitleVal,
        countLabel: subtitleVal,
      });
    }
    setEditingText(false);
    setActiveImageAction(null);
  };

  const handleTriggerUpload = () => {
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
      fileInputRef.current.click();
    }
  };

  const handleFileChosen = async (e) => {
    const file = e.target.files?.[0];
    if (!file || !activeImageAction) return;
    try {
      const rawUrl = await readFileAsDataUrl(file);
      setCropPayload({
        src: rawUrl,
        aspect: activeImageAction.aspect || "3/4",
        title: `Crop Image — ${activeImageAction.label || "Photo"}`,
        slotId: activeImageAction.slotId,
        label: activeImageAction.label || activeImageAction.slotId,
        cardData: activeImageAction.cardData,
      });
    } catch {
      // ignore
    }
  };

  const closeModal = () => {
    setEditingText(false);
    setActiveImageAction(null);
  };

  return (
    <>
      {/* Discreet Admin Mode Status Pill */}
      <div className="fixed bottom-3 left-3 right-3 z-40 flex max-w-[calc(100vw-1.5rem)] flex-wrap items-center justify-between gap-2 rounded-2xl border border-gold-400/50 bg-maroon-950/95 px-3.5 py-2 text-[11px] text-ivory-50 shadow-royal backdrop-blur-md sm:bottom-4 sm:left-4 sm:right-auto sm:rounded-full">
        <ShieldCheck className="h-4 w-4 text-gold-300" />
        <span className="font-medium">
          Admin ({ownerSession?.name}) • Long-press any image to Delete/Crop
        </span>
        <Link
          href="/owner"
          className="rounded-full bg-gold-400 px-2.5 py-0.5 font-semibold text-maroon-950 hover:bg-gold-300"
        >
          Studio
        </Link>
        <button
          type="button"
          onClick={logoutOwner}
          aria-label="Logout Admin"
          className="rounded-full p-1 text-ivory-200 hover:bg-maroon-800 hover:text-gold-300"
        >
          <LogOut className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Hidden File Input for Camera Icon / Replace */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileChosen}
        className="hidden"
      />

      {/* Admin Long-Press / Camera-Add Modal */}
      {activeImageAction && !cropPayload && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-gold-400/35 bg-maroon-950 p-6 text-ivory-50 shadow-royal">
            <div className="flex items-start justify-between gap-3 border-b border-gold-400/20 pb-3">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-gold-300">
                  Admin Image Control
                </p>
                <h3 className="mt-0.5 font-serif text-xl text-ivory-50">
                  {activeImageAction.label || "Manage Image"}
                </h3>
              </div>
              <button
                type="button"
                onClick={closeModal}
                className="rounded-full p-1.5 text-ivory-200 hover:bg-maroon-800"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {activeImageAction.src && !editingText && (
              <div className="mt-4 overflow-hidden rounded-xl border border-gold-400/25 bg-maroon-900">
                <img
                  src={activeImageAction.src}
                  alt={activeImageAction.label || "Selected"}
                  className="max-h-60 w-full bg-maroon-950 object-contain"
                />
              </div>
            )}

            {editingText ? (
              <form onSubmit={handleSaveCardText} className="mt-4 space-y-3">
                <div>
                  <label className="block text-xs font-medium text-gold-300">
                    Card Title
                  </label>
                  <input
                    type="text"
                    required
                    value={titleVal}
                    onChange={(e) => setTitleVal(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-gold-400/25 bg-maroon-900 px-3 py-2 text-sm text-ivory-50 focus:border-gold-400 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gold-300">
                    Subtitle / Fabric &amp; Work
                  </label>
                  <input
                    type="text"
                    value={subtitleVal}
                    onChange={(e) => setSubtitleVal(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-gold-400/25 bg-maroon-900 px-3 py-2 text-sm text-ivory-50 focus:border-gold-400 focus:outline-none"
                  />
                </div>
                {badgeVal !== undefined &&
                  activeImageAction.cardData?.kind !== "slotText" && (
                    <div>
                      <label className="block text-xs font-medium text-gold-300">
                        Occasion / Badge
                      </label>
                      <input
                        type="text"
                        value={badgeVal}
                        onChange={(e) => setBadgeVal(e.target.value)}
                        className="mt-1 w-full rounded-lg border border-gold-400/25 bg-maroon-900 px-3 py-2 text-sm text-ivory-50 focus:border-gold-400 focus:outline-none"
                      />
                    </div>
                  )}
                {(activeImageAction.cardData?.kind === "dress" ||
                  activeImageAction.cardData?.kind === "collection") && (
                  <div>
                    <div className="flex items-center justify-between">
                      <label className="block text-xs font-medium text-gold-300">
                        Description
                      </label>
                      <button
                        type="button"
                        onClick={() =>
                          setDescriptionVal(
                            getSuggestedDescription(
                              activeImageAction.cardData?.category,
                              titleVal,
                              subtitleVal
                            )
                          )
                        }
                        className="text-[11px] font-semibold text-gold-300 underline hover:text-gold-400"
                      >
                        Suggest Description
                      </button>
                    </div>
                    <textarea
                      rows={3}
                      value={descriptionVal}
                      onChange={(e) => setDescriptionVal(e.target.value)}
                      placeholder="Describe fabric, embroidery & celebration..."
                      className="mt-1 w-full rounded-lg border border-gold-400/25 bg-maroon-900 px-3 py-2 text-xs text-ivory-50 focus:border-gold-400 focus:outline-none"
                    />
                  </div>
                )}
                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setEditingText(false)}
                    className="rounded-lg border border-gold-400/25 px-3.5 py-2 text-xs text-ivory-200"
                  >
                    Back
                  </button>
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 rounded-lg bg-gold-400 px-4 py-2 text-xs font-semibold text-maroon-950 hover:bg-gold-300"
                  >
                    <Check className="h-3.5 w-3.5" />
                    <span>Save Text</span>
                  </button>
                </div>
              </form>
            ) : (
              <div className="mt-5 space-y-2.5">
                {/* Upload / Add Image via Camera */}
                <button
                  type="button"
                  onClick={handleTriggerUpload}
                  className="flex w-full items-center justify-center gap-2 rounded-lg bg-gold-400 py-2.5 text-sm font-semibold text-maroon-950 transition hover:bg-gold-300"
                >
                  <Camera className="h-4 w-4" />
                  <span>
                    {activeImageAction.src
                      ? "Upload New Image & Crop"
                      : "Add Image from Device & Crop"}
                  </span>
                </button>

                {/* Crop existing image (Top / Middle / Bottom / Side) */}
                {activeImageAction.src && (
                  <button
                    type="button"
                    onClick={() =>
                      setCropPayload({
                        src: activeImageAction.src,
                        aspect: activeImageAction.aspect || "3/4",
                        title: `Crop / Reveal Side — ${
                          activeImageAction.label || "Photo"
                        }`,
                        slotId: activeImageAction.slotId,
                        label: activeImageAction.label || activeImageAction.slotId,
                        cardData: activeImageAction.cardData,
                      })
                    }
                    className="flex w-full items-center justify-center gap-2 rounded-lg border border-gold-400/35 bg-maroon-900 py-2.5 text-xs font-semibold text-gold-300 transition hover:bg-maroon-800"
                  >
                    <Crop className="h-4 w-4" />
                    <span>Crop / Set Top, Middle, Bottom or Side</span>
                  </button>
                )}

                {/* Quick Laptop/Tablet Display Adjustment (Top / Middle / Bottom / Full Uncut) */}
                {activeImageAction.src && (
                  <div className="rounded-xl border border-gold-400/20 bg-maroon-900/70 p-3">
                    <p className="text-[11px] font-medium text-gold-300">
                      Quick Laptop/Tab View Focus (Keep Main Part Visible)
                    </p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {[
                        { label: "Top", val: "50% 0%" },
                        { label: "Upper Mid", val: "50% 25%" },
                        { label: "Middle", val: "50% 50%" },
                        { label: "Bottom", val: "50% 100%" },
                        { label: "Full Uncut", val: "contain" },
                      ].map((opt) => (
                        <button
                          key={opt.label}
                          type="button"
                          onClick={() => {
                            updateSlotText(activeImageAction.slotId, {
                              laptopFocalPosition: opt.val,
                              focalPosition:
                                opt.val === "contain" ? "50% 25%" : opt.val,
                            });
                            closeModal();
                          }}
                          className="rounded-md border border-gold-400/30 bg-maroon-950/75 px-2.5 py-1 text-[11px] font-medium text-ivory-100 transition hover:bg-gold-400 hover:text-maroon-950"
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Edit Card Text if cardData exists */}
                {activeImageAction.cardData && (
                  <button
                    type="button"
                    onClick={openTextEditor}
                    className="flex w-full items-center justify-center gap-2 rounded-lg border border-gold-400/35 bg-maroon-900 py-2.5 text-xs font-semibold text-ivory-100 transition hover:bg-maroon-800"
                  >
                    <Type className="h-4 w-4" />
                    <span>Edit Card Text</span>
                  </button>
                )}

                {/* Delete Entire Dress Card (when editing a dress card) */}
                {activeImageAction.cardData?.kind === "dress" && (
                  <button
                    type="button"
                    onClick={() => {
                      removeDressCard(activeImageAction.cardData.id);
                      closeModal();
                    }}
                    className="flex w-full items-center justify-center gap-2 rounded-lg border border-red-500/70 bg-red-900/75 py-2.5 text-xs font-semibold text-red-100 transition hover:bg-red-700"
                  >
                    <Trash2 className="h-4 w-4" />
                    <span>Delete Entire Card (Removes from Database)</span>
                  </button>
                )}

                {/* Delete Image (Protected for Constant Shop / Owner photos; Reset for Cover) */}
                {activeImageAction.src &&
                  (CONSTANT_SLOT_IDS.includes(activeImageAction.slotId) ? (
                    <div className="rounded-lg border border-gold-400/25 bg-maroon-900/60 px-3 py-2 text-center text-[11px] text-ivory-200/80">
                      Constant Shop / Owner Photo — protected from deletion
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        deleteImageSlot(
                          activeImageAction.slotId,
                          activeImageAction.label
                        );
                        closeModal();
                      }}
                      className="flex w-full items-center justify-center gap-2 rounded-lg border border-red-400/45 bg-red-950/60 py-2.5 text-xs font-semibold text-red-200 transition hover:bg-red-900/70"
                    >
                      <Trash2 className="h-4 w-4" />
                      <span>
                        {activeImageAction.slotId === "site-hero"
                          ? "Reset to Default Outside Shop Photo"
                          : "Delete Image (Removes from Database)"}
                      </span>
                    </button>
                  ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Crop & Reveal Editor after choosing or cropping image */}
      {cropPayload && (
        <ImageCropEditor
          src={cropPayload.src}
          initialAspect={cropPayload.aspect}
          title={cropPayload.title}
          onCancel={() => {
            setCropPayload(null);
            setActiveImageAction(null);
          }}
          onApply={(croppedDataUrl, focalCss, laptopFocalCss) => {
            uploadSlotImage(cropPayload.slotId, cropPayload.label, croppedDataUrl);
            if (focalCss || laptopFocalCss) {
              updateSlotText(cropPayload.slotId, {
                ...(focalCss ? { focalPosition: focalCss } : {}),
                ...(laptopFocalCss ? { laptopFocalPosition: laptopFocalCss } : {}),
              });
            }
            setCropPayload(null);
            setActiveImageAction(null);
          }}
        />
      )}
    </>
  );
}
