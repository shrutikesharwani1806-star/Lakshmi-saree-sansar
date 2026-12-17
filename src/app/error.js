"use client";

import Link from "next/link";

export default function AppError({ error, reset }) {
  return (
    <div className="flex min-h-[70vh] items-center justify-center bg-ivory-100 px-4 text-ink-dark">
      <div className="max-w-md rounded-2xl border border-maroon-800/20 bg-white p-8 text-center shadow-card">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-gold-600">
          Lakshmi Saree Sansar
        </p>
        <h2 className="mt-2 font-serif text-2xl font-medium text-maroon-900">
          Something refreshed while loading
        </h2>
        <p className="mt-2 text-xs leading-relaxed text-ink-muted">
          {error?.message || "Please reload the page to continue viewing our showroom collection."}
        </p>
        <div className="mt-5 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => reset()}
            className="rounded-lg bg-maroon-800 px-5 py-2.5 text-xs font-semibold text-ivory-50 hover:bg-maroon-700"
          >
            Try Again
          </button>
          <Link
            href="/"
            className="rounded-lg border border-maroon-800/25 px-5 py-2.5 text-xs font-semibold text-maroon-900 hover:bg-ivory-200"
          >
            Go to Home
          </Link>
        </div>
      </div>
    </div>
  );
}
