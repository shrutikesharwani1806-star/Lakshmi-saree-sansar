"use client";

import { useEffect, useState } from "react";
import { MessageSquarePlus, QrCode, Star, Trash2 } from "lucide-react";
import ReviewsQrCard from "@/components/ReviewsQrCard";
import { useStore } from "@/context/StoreContext";

function ReviewCard({ item, isAdmin, onDelete, isFlowMode = false }) {
  return (
    <div
      className={
        isFlowMode
          ? "w-[82vw] max-w-[360px] shrink-0 pr-5 sm:w-[340px] lg:w-[370px]"
          : "h-full"
      }
    >
      <div className="relative flex h-full flex-col justify-between rounded-xl border border-maroon-800/15 bg-ivory-100/75 p-5 shadow-card sm:p-6">
        <div>
          <div className="flex items-center justify-between gap-2">
            <div className="flex flex-1 items-center justify-center gap-1 text-gold-600">
              {[...Array(item.rating || 5)].map((_, idx) => (
                <Star key={idx} className="h-4 w-4 fill-current" />
              ))}
            </div>
            {isAdmin && (
              <button
                type="button"
                onClick={() => onDelete(item.id)}
                aria-label={`Delete review by ${item.name}`}
                title="Admin: Delete this review"
                className="inline-flex shrink-0 items-center gap-1 rounded-full border border-red-300 bg-red-50 px-2.5 py-1 text-[10px] font-semibold text-red-700 transition hover:bg-red-600 hover:text-white"
              >
                <Trash2 className="h-3 w-3" />
                <span>Delete</span>
              </button>
            )}
          </div>
          <p className="mt-4 text-center font-serif text-base italic leading-relaxed text-maroon-900 sm:text-lg">
            &ldquo;{item.quote}&rdquo;
          </p>
        </div>

        <div className="mt-6 flex items-center justify-center gap-3 border-t border-maroon-800/10 pt-4">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-maroon-800 font-serif text-sm font-semibold text-gold-300">
            {String(item.name || "P")
              .split(" ")
              .map((n) => n[0])
              .join("")
              .slice(0, 2)}
          </div>
          <div className="text-left">
            <p className="text-sm font-semibold text-maroon-900">
              {item.name}
            </p>
            <p className="text-xs text-ink-muted">
              {item.location} • {item.tag}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function TestimonialsSection() {
  const { reviews, addReview, deleteReview, isAdmin, currentUser } = useStore();
  const [showForm, setShowForm] = useState(false);
  const [showQr, setShowQr] = useState(false);
  const [name, setName] = useState("");
  const [location, setLocation] = useState("Dhanpuri");
  const [tag, setTag] = useState("Bridal & Wedding Outfits");
  const [rating, setRating] = useState(5);
  const [quote, setQuote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submittedNote, setSubmittedNote] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    if (
      params.get("review") === "1" ||
      window.location.hash === "#customer-reviews"
    ) {
      if (params.get("review") === "1") {
        setShowForm(true);
      }
      const el = document.getElementById("customer-reviews");
      if (el) {
        setTimeout(() => {
          el.scrollIntoView({ behavior: "smooth", block: "start" });
        }, 120);
      }
    }
  }, []);

  const handleOpenForm = () => {
    if (!showForm && currentUser?.name && !name) {
      setName(currentUser.name);
    }
    setShowForm(!showForm);
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim() || !quote.trim() || submitting) return;

    setSubmitting(true);
    await addReview({ name, location, tag, rating, quote });
    setSubmitting(false);
    setName("");
    setQuote("");
    setShowForm(false);
    setSubmittedNote(true);
    setTimeout(() => setSubmittedNote(false), 3500);
  };

  return (
    <section
      id="customer-reviews"
      className="royal-section-py bg-ivory-50 text-ink-dark"
    >
      <div className="royal-container">
        <div className="flex flex-col items-center justify-between gap-4 text-center sm:flex-row sm:text-left">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.26em] text-gold-600">
              Customer Reviews
            </p>
            <h2 className="fluid-section-title mt-2 font-serif font-medium uppercase tracking-[0.05em] text-maroon-900">
              WORDS FROM OUR VALUED PATRONS
            </h2>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2.5 sm:justify-end">
            <button
              type="button"
              onClick={() => setShowQr((prev) => !prev)}
              suppressHydrationWarning
              className={`inline-flex items-center gap-2 rounded-md border px-4 py-2.5 text-xs font-semibold transition ${
                showQr
                  ? "border-gold-600 bg-maroon-900 text-gold-300"
                  : "border-maroon-800/25 bg-ivory-100 text-maroon-900 hover:bg-maroon-800 hover:text-ivory-50"
              }`}
            >
              <QrCode className="h-4 w-4" />
              <span>{showQr ? "Hide Review QR" : "Reviews QR"}</span>
            </button>

            <button
              type="button"
              onClick={handleOpenForm}
              suppressHydrationWarning
              className="inline-flex items-center gap-2 rounded-md border border-maroon-800/25 bg-ivory-100 px-4 py-2.5 text-xs font-semibold text-maroon-900 transition hover:bg-maroon-800 hover:text-ivory-50"
            >
              <MessageSquarePlus className="h-4 w-4" />
              <span>{showForm ? "Close Form" : "Write a Review"}</span>
            </button>
          </div>
        </div>

        {showQr && (
          <div className="mt-6">
            <ReviewsQrCard />
          </div>
        )}

        {submittedNote && (
          <div className="mt-4 rounded-xl border border-gold-600/35 bg-ivory-100 px-4 py-3 text-xs font-medium text-maroon-900">
            Thank you for sharing your review for Lakshmi Saree Sansar!
          </div>
        )}

        {showForm && (
          <form
            onSubmit={handleReviewSubmit}
            className="mt-6 rounded-2xl border border-maroon-800/15 bg-ivory-100 p-5 shadow-card sm:p-6"
          >
            <h3 className="font-serif text-2xl font-medium text-maroon-900">
              Share Your Showroom Experience
            </h3>
            <p className="mt-0.5 text-xs text-ink-muted">
              Open to all visitors — no login required to share a review.
            </p>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-4">
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your Name"
                className="rounded-lg border border-maroon-800/20 bg-white px-3.5 py-2 text-sm focus:border-maroon-800 focus:outline-none"
              />
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="City / Area (e.g. Dhanpuri)"
                className="rounded-lg border border-maroon-800/20 bg-white px-3.5 py-2 text-sm focus:border-maroon-800 focus:outline-none"
              />
              <input
                type="text"
                value={tag}
                onChange={(e) => setTag(e.target.value)}
                placeholder="Purchased / Viewed (e.g. Saree, Lehenga)"
                className="rounded-lg border border-maroon-800/20 bg-white px-3.5 py-2 text-sm focus:border-maroon-800 focus:outline-none"
              />
              <select
                value={rating}
                onChange={(e) => setRating(Number(e.target.value))}
                className="rounded-lg border border-maroon-800/20 bg-white px-3.5 py-2 text-sm focus:border-maroon-800 focus:outline-none"
              >
                <option value={5}>5 Stars — Excellent</option>
                <option value={4}>4 Stars — Very Good</option>
                <option value={3}>3 Stars — Good</option>
              </select>
            </div>
            <textarea
              rows={3}
              required
              value={quote}
              onChange={(e) => setQuote(e.target.value)}
              placeholder="Write about our dress quality, rates, AC showroom, and service..."
              className="mt-4 w-full rounded-lg border border-maroon-800/20 bg-white px-3.5 py-2.5 text-sm focus:border-maroon-800 focus:outline-none"
            />
            <button
              type="submit"
              disabled={submitting}
              className="mt-3 rounded-md bg-maroon-800 px-5 py-2.5 text-xs font-semibold text-ivory-50 hover:bg-maroon-700 disabled:opacity-60"
            >
              {submitting ? "Saving Review..." : "Submit Customer Review"}
            </button>
          </form>
        )}

        {/* Continuous Right-to-Left Rail when > 3 reviews; Static Grid when <= 3 */}
        {reviews.length > 3 ? (
          <div className="relative mt-[4.5vh] overflow-hidden py-1">
            <div
              style={{
                "--lss-flow-duration": `${Math.max(24, reviews.length * 7)}s`,
              }}
              className="animate-lss-category-flow items-stretch"
            >
              <div className="flex shrink-0 items-stretch">
                {reviews.map((item) => (
                  <ReviewCard
                    key={`rail-a-${item.id}`}
                    item={item}
                    isAdmin={isAdmin}
                    onDelete={deleteReview}
                    isFlowMode
                  />
                ))}
              </div>
              <div className="flex shrink-0 items-stretch" aria-hidden="true">
                {reviews.map((item) => (
                  <ReviewCard
                    key={`rail-b-${item.id}`}
                    item={item}
                    isAdmin={isAdmin}
                    onDelete={deleteReview}
                    isFlowMode
                  />
                ))}
              </div>
            </div>
            <p className="mt-3 text-center text-[11px] font-medium text-ink-muted">
              Showing {reviews.length} live patron reviews • Moves right to left (hover to pause)
            </p>
          </div>
        ) : reviews.length > 0 ? (
          <div className="mt-[4.5vh] grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-[2vw]">
            {reviews.map((item) => (
              <ReviewCard
                key={item.id}
                item={item}
                isAdmin={isAdmin}
                onDelete={deleteReview}
              />
            ))}
          </div>
        ) : (
          <div className="mt-[4.5vh] rounded-xl border border-maroon-800/15 bg-ivory-100/75 px-6 py-10 text-center shadow-card">
            <p className="font-serif text-xl text-maroon-900">
              No live customer reviews yet
            </p>
            <p className="mt-1 text-xs text-ink-muted">
              Be the first patron to share your showroom experience using the button above.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
