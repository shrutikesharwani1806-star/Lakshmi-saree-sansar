"use client";

export default function GlobalError({ error, reset }) {
  return (
    <html lang="en">
      <body className="flex min-h-screen items-center justify-center bg-[#3b0a0a] px-4 text-[#faf6ef]">
        <div className="max-w-md rounded-2xl border border-[#d4af37]/35 bg-[#260505] p-8 text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#e5c158]">
            Lakshmi Saree Sansar
          </p>
          <h2 className="mt-2 font-serif text-2xl">
            Page Reload Required
          </h2>
          <p className="mt-2 text-xs text-[#faf6ef]/80">
            {error?.message || "A temporary refresh issue occurred."}
          </p>
          <div className="mt-5 flex justify-center gap-3">
            <button
              type="button"
              onClick={() => reset()}
              className="rounded-lg bg-[#d4af37] px-5 py-2.5 text-xs font-semibold text-[#260505]"
            >
              Reload View
            </button>
            <a
              href="/"
              className="rounded-lg border border-[#d4af37]/40 px-5 py-2.5 text-xs font-semibold text-[#faf6ef]"
            >
              Back to Home
            </a>
          </div>
        </div>
      </body>
    </html>
  );
}
