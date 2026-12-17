import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center bg-ivory-100 px-6 text-center text-ink-dark">
      <p className="text-xs font-semibold uppercase tracking-[0.26em] text-gold-600">
        Lakshmi Saree Sansar
      </p>
      <h1 className="mt-2 font-serif text-4xl font-medium text-maroon-900">
        Page Not Found
      </h1>
      <p className="mt-2 max-w-md text-sm text-ink-muted">
        The dress or page you are looking for could not be found. Explore our
        collections below.
      </p>
      <Link
        href="/"
        className="mt-6 inline-flex items-center gap-2 rounded-md bg-maroon-800 px-5 py-2.5 text-sm font-semibold text-ivory-50 hover:bg-maroon-700"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Return Home</span>
      </Link>
    </div>
  );
}
