"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Clock, MapPin, MessageCircle, Phone, User } from "lucide-react";
import { CATEGORIES, STORE_INFO } from "@/data/catalog";

export default function Footer() {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);
  const [year, setYear] = useState(2026);

  useEffect(() => {
    setYear(new Date().getFullYear());
  }, []);

  const handleSubscribe = async (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    try {
      await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim() }),
      });
    } catch {
      // ignore if offline
    }
    setSubscribed(true);
    setEmail("");
  };

  return (
    <footer className="border-t border-gold-400/20 bg-maroon-950 text-ivory-100">
      <div className="royal-container py-[6vh] lg:py-[8vh]">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 lg:gap-[2.5vw]">
          {/* Brand & Real Contact Details Column */}
          <div className="sm:col-span-2 md:col-span-3 lg:col-span-1">
            <Link href="/" className="inline-flex items-center gap-3">
              <img
                src="/images/logo.jpeg"
                alt="Lakshmi Saree Sansar Logo"
                className="h-11 w-11 shrink-0 rounded-full border border-gold-400/50 object-cover object-center"
              />
              <div className="leading-none">
                <span className="block font-serif text-2xl font-semibold tracking-[0.14em] text-ivory-50">
                  LAKSHMI
                </span>
                <span className="block text-[10px] uppercase tracking-[0.34em] text-gold-400">
                  Saree Sansar
                </span>
              </div>
            </Link>
            <p className="mt-3 text-xs leading-relaxed text-ivory-200/75">
              Best quality cloths, all types of wedding &amp; festive dresses,
              and bulk cloth orders at affordable rates.
            </p>
            <div className="mt-4 space-y-2.5 text-xs text-ivory-200/85">
              <p className="flex items-center gap-2">
                <User className="h-3.5 w-3.5 shrink-0 text-gold-400" />
                <span>Owner: {STORE_INFO.owner.name}</span>
              </p>
              <p className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold-400" />
                <a
                  href={STORE_INFO.mapsUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-gold-300"
                >
                  {STORE_INFO.address} (View on Google Maps)
                </a>
              </p>
              <p className="flex items-center gap-2">
                <Phone className="h-3.5 w-3.5 shrink-0 text-gold-400" />
                <a
                  href={`tel:+91${STORE_INFO.phone}`}
                  className="hover:text-gold-300"
                >
                  Phone: {STORE_INFO.phone}
                </a>
              </p>
              <p className="flex items-center gap-2">
                <MessageCircle className="h-3.5 w-3.5 shrink-0 text-gold-400" />
                <a
                  href={`https://wa.me/${STORE_INFO.whatsapp}`}
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-gold-300"
                >
                  WhatsApp: 9893866118
                </a>
              </p>
              <p className="flex items-center gap-2">
                <Clock className="h-3.5 w-3.5 shrink-0 text-gold-400" />
                <span>Open: 10:30 AM – 9:30 PM</span>
              </p>
            </div>
          </div>

          {/* Showcase Categories Column */}
          <div>
            <h4 className="font-serif text-base font-semibold tracking-wide text-gold-300">
              Our Dresses
            </h4>
            <ul className="mt-4 space-y-2.5 text-xs text-ivory-200/80">
              {CATEGORIES.map((cat) => (
                <li key={cat.id}>
                  <Link
                    href={`/shop?category=${cat.id}`}
                    className="transition hover:text-gold-300"
                  >
                    {cat.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Showroom & Styling Column */}
          <div>
            <h4 className="font-serif text-base font-semibold tracking-wide text-gold-300">
              Showroom Services
            </h4>
            <ul className="mt-4 space-y-2.5 text-xs text-ivory-200/80">
              <li>
                <Link
                  href="/#customer-services"
                  className="transition hover:text-gold-300"
                >
                  AC Showroom &amp; Seating
                </Link>
              </li>
              <li>
                <Link
                  href="/#customer-reviews"
                  className="transition hover:text-gold-300"
                >
                  Customer Reviews
                </Link>
              </li>
              <li>
                <Link
                  href="/styling-guide"
                  className="transition hover:text-gold-300"
                >
                  Draping &amp; Styling Guide
                </Link>
              </li>
              <li>
                <Link href="/shop" className="transition hover:text-gold-300">
                  Browse Full Catalog
                </Link>
              </li>
            </ul>
          </div>

          {/* About Column */}
          <div>
            <h4 className="font-serif text-base font-semibold tracking-wide text-gold-300">
              About
            </h4>
            <ul className="mt-4 space-y-2.5 text-xs text-ivory-200/80">
              <li>
                <Link
                  href="/our-story"
                  className="transition hover:text-gold-300"
                >
                  About Shop &amp; Ramakant Soni
                </Link>
              </li>
              <li>
                <Link
                  href="/collections"
                  className="transition hover:text-gold-300"
                >
                  Curated Collections
                </Link>
              </li>
              <li>
                <Link href="/contact" className="transition hover:text-gold-300">
                  Dhanpuri Store Directions
                </Link>
              </li>
              <li>
                <Link
                  href="/owner"
                  className="font-medium text-gold-300 transition hover:text-gold-400"
                >
                  Owner Admin Studio
                </Link>
              </li>
              <li>
                <Link
                  href="/sign-in"
                  className="transition hover:text-gold-300"
                >
                  Sign In
                </Link>
              </li>
              <li>
                <Link
                  href="/register"
                  className="transition hover:text-gold-300"
                >
                  Register
                </Link>
              </li>
            </ul>
          </div>

          {/* Newsletter Column */}
          <div className="sm:col-span-2 md:col-span-3 lg:col-span-1">
            <h4 className="font-serif text-base font-semibold tracking-wide text-gold-300">
              New Arrivals Alert
            </h4>
            <p className="mt-3 text-xs leading-relaxed text-ivory-200/75">
              Stay updated when fresh sarees, bridal lehengas, and festive
              collections arrive at our Dhanpuri showroom.
            </p>
            <form onSubmit={handleSubscribe} className="mt-4 flex max-w-sm">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                suppressHydrationWarning
                className="w-full rounded-l-md border border-gold-400/30 bg-maroon-900 px-3 py-2 text-xs text-ivory-50 placeholder:text-ivory-200/45 focus:border-gold-400 focus:outline-none"
              />
              <button
                type="submit"
                aria-label="Subscribe"
                suppressHydrationWarning
                className="flex items-center justify-center rounded-r-md bg-gold-400 px-3 text-maroon-950 transition hover:bg-gold-300"
              >
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>
            {subscribed && (
              <p className="mt-2 text-[11px] text-gold-300">
                Thank you! We will notify you of new showroom arrivals.
              </p>
            )}
          </div>
        </div>

        <div className="mt-[5vh] flex flex-col items-center justify-between gap-3 border-t border-gold-400/15 pt-6 text-center text-[11px] text-ivory-200/60 sm:flex-row sm:text-left">
          <p>
            © {year} {STORE_INFO.name} • Proprietor:{" "}
            {STORE_INFO.owner.name}
          </p>
          <p>
            {STORE_INFO.hours} • Phone: {STORE_INFO.phone} • WhatsApp: 9893866118
          </p>
        </div>
      </div>
    </footer>
  );
}
