"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ChevronDown,
  LogIn,
  LogOut,
  Menu,
  Search,
  ShieldCheck,
  User,
  X,
} from "lucide-react";
import { CATEGORIES } from "@/data/catalog";
import { matchesDressSearch } from "@/lib/searchHelpers";
import { useStore } from "@/context/StoreContext";

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const {
    searchOpen,
    setSearchOpen,
    dresses,
    isLoggedIn,
    isAdmin,
    currentUser,
    logoutUser,
  } = useStore();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [catalogMenuOpen, setCatalogMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [query, setQuery] = useState("");

  const navLinks = [
    { label: "Home", href: "/" },
    { label: "Collections", href: "/collections" },
    { label: "Our Story", href: "/our-story" },
    { label: "Visit Showroom", href: "/contact" },
  ];

  const searchResults = query.trim()
    ? dresses.filter((p) => matchesDressSearch(p, query)).slice(0, 12)
    : [];

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (!query.trim()) return;
    setSearchOpen(false);
    router.push(`/shop?q=${encodeURIComponent(query.trim())}`);
  };

  return (
    <>
      <header className="sticky top-0 z-50 border-b border-gold-400/20 bg-maroon-950/95 text-ivory-50 backdrop-blur-md">
        {/* Announcement bar */}
        <div className="border-b border-gold-400/10 bg-maroon-900/85 px-[3vw] py-[0.7vh] text-center text-[10px] tracking-[0.12em] text-gold-300 uppercase sm:text-[11px] sm:tracking-[0.16em]">
          Lakshmi Saree Sansar • Near NDC College, Dhanpuri • Open 10:30 AM – 9:30 PM
        </div>

        <div className="royal-container flex min-h-[7.5vh] items-center justify-between py-[1.2vh]">
          {/* Brand Emblem + Wordmark */}
          <Link
            href="/"
            onClick={() => {
              setMobileOpen(false);
              setUserMenuOpen(false);
              setCatalogMenuOpen(false);
            }}
            className="flex items-center gap-2.5 sm:gap-3"
          >
            <img
              src="/images/logo.jpeg"
              alt="Lakshmi Saree Sansar Logo"
              className="h-10 w-10 shrink-0 rounded-full border border-gold-400/60 object-cover object-center shadow-sm sm:h-11 sm:w-11"
            />
            <div className="leading-none">
              <span className="block font-serif text-lg font-semibold tracking-[0.12em] text-ivory-50 sm:text-xl lg:text-2xl">
                LAKSHMI
              </span>
              <span className="block text-[8px] font-medium uppercase tracking-[0.3em] text-gold-400 sm:text-[9px]">
                Saree Sansar
              </span>
            </div>
          </Link>

          {/* Desktop / Laptop Navigation */}
          <nav className="hidden items-center gap-[2vw] xl:gap-[2.4vw] lg:flex">
            <Link
              href="/"
              onClick={() => {
                setUserMenuOpen(false);
                setCatalogMenuOpen(false);
              }}
              className={`whitespace-nowrap text-sm tracking-wide transition hover:text-gold-300 ${
                pathname === "/"
                  ? "border-b border-gold-400 pb-0.5 text-gold-300"
                  : "text-ivory-100/85"
              }`}
            >
              Home
            </Link>

            {/* Dresses / Showcase Dropdown */}
            <div
              className="relative"
              onMouseEnter={() => setCatalogMenuOpen(true)}
              onMouseLeave={() => setCatalogMenuOpen(false)}
            >
              <Link
                href="/shop"
                className={`flex items-center gap-1 whitespace-nowrap text-sm tracking-wide transition hover:text-gold-300 ${
                  pathname.startsWith("/shop") || pathname.startsWith("/product")
                    ? "border-b border-gold-400 pb-0.5 text-gold-300"
                    : "text-ivory-100/85"
                }`}
              >
                <span>Dresses</span>
                <ChevronDown className="h-3.5 w-3.5" />
              </Link>

              {catalogMenuOpen && (
                <div className="absolute left-0 top-full pt-3">
                  <div className="w-[20rem] max-w-[85vw] rounded-xl border border-gold-400/25 bg-maroon-950 p-3 shadow-royal">
                    <Link
                      href="/shop"
                      onClick={() => setCatalogMenuOpen(false)}
                      className="mb-1.5 block rounded-lg px-3 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-gold-300 hover:bg-maroon-800/70"
                    >
                      Explore All Dresses
                    </Link>
                    <div className="h-px bg-gold-400/15" />
                    <div className="mt-1.5 space-y-1">
                      {CATEGORIES.map((cat) => (
                        <Link
                          key={cat.id}
                          href={`/shop?category=${cat.id}`}
                          onClick={() => setCatalogMenuOpen(false)}
                          className="flex items-center justify-between rounded-lg px-3 py-2 text-sm text-ivory-100 transition hover:bg-maroon-800/70 hover:text-gold-300"
                        >
                          <span>{cat.name}</span>
                          <span className="text-[11px] text-ivory-200/50">
                            {cat.countLabel}
                          </span>
                        </Link>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {navLinks.slice(1).map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`whitespace-nowrap text-sm tracking-wide transition hover:text-gold-300 ${
                  pathname === link.href
                    ? "border-b border-gold-400 pb-0.5 text-gold-300"
                    : "text-ivory-100/85"
                }`}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {/* Right Utility Icons (Search + Person/Sign In) */}
          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Search dresses"
              suppressHydrationWarning
              className="rounded-full p-2 text-ivory-100/85 transition hover:bg-maroon-800 hover:text-gold-300"
            >
              <Search className="h-4 w-4 sm:h-5 sm:w-5" />
            </button>

            {/* Top-Right Quick Admin/User Controls or Sign In Option */}
            {isLoggedIn ? (
              <div className="flex items-center gap-2">
                {isAdmin && (
                  <Link
                    href="/owner"
                    className="hidden items-center gap-1.5 rounded-full bg-gold-400 px-3 py-1.5 text-xs font-semibold text-maroon-950 transition hover:bg-gold-300 lg:inline-flex"
                  >
                    <ShieldCheck className="h-3.5 w-3.5" />
                    <span>Admin Studio</span>
                  </Link>
                )}

                <button
                  type="button"
                  onClick={async () => {
                    await logoutUser();
                    if (pathname?.startsWith("/owner")) {
                      router.replace("/sign-in");
                    }
                  }}
                  title="Logout"
                  className="hidden items-center gap-1 rounded-full border border-gold-400/40 px-3 py-1.5 text-xs font-medium text-ivory-100 transition hover:border-red-300 hover:bg-red-950/60 hover:text-red-200 lg:inline-flex"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span>Logout</span>
                </button>

                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setUserMenuOpen((prev) => !prev)}
                    aria-label="Account Menu"
                    title={currentUser?.name || "Account"}
                    className="relative flex h-9 w-9 items-center justify-center rounded-full border border-gold-400/60 bg-maroon-800 text-gold-300 transition hover:bg-gold-400 hover:text-maroon-950"
                  >
                    <User className="h-4 w-4 sm:h-5 sm:w-5" />
                    <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border border-maroon-950 bg-emerald-400" />
                  </button>

                  {userMenuOpen && (
                    <div className="absolute right-0 top-full z-50 mt-2 w-56 rounded-xl border border-gold-400/25 bg-maroon-950 p-2 shadow-royal">
                      <div className="border-b border-gold-400/15 px-3 py-2">
                        <p className="text-[10px] font-semibold uppercase tracking-wider text-gold-300">
                          {isAdmin ? "Signed in as Admin" : "Signed in as Customer"}
                        </p>
                        <p className="truncate text-sm font-medium text-ivory-50">
                          {currentUser?.name}
                        </p>
                      </div>
                      {isAdmin && (
                        <Link
                          href="/owner"
                          onClick={() => setUserMenuOpen(false)}
                          className="mt-1.5 block rounded-lg px-3 py-2 text-xs font-medium text-ivory-100 transition hover:bg-maroon-800 hover:text-gold-300"
                        >
                          Owner Admin Studio
                        </Link>
                      )}
                      <Link
                        href="/sign-in"
                        onClick={() => setUserMenuOpen(false)}
                        className="mt-1 block rounded-lg px-3 py-2 text-xs font-medium text-ivory-100 transition hover:bg-maroon-800 hover:text-gold-300"
                      >
                        Switch Account
                      </Link>
                      <button
                        type="button"
                        onClick={async () => {
                          setUserMenuOpen(false);
                          await logoutUser();
                          if (pathname?.startsWith("/owner")) {
                            router.replace("/sign-in");
                          }
                        }}
                        className="mt-1 flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs font-medium text-red-200 transition hover:bg-red-950/60"
                      >
                        <LogOut className="h-3.5 w-3.5" />
                        <span>Sign Out</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <Link
                href="/sign-in"
                className="hidden items-center gap-1.5 rounded-full bg-gold-400 px-3.5 py-1.5 text-xs font-semibold text-maroon-950 transition hover:bg-gold-300 lg:inline-flex"
              >
                <LogIn className="h-3.5 w-3.5" />
                <span>Sign In</span>
              </Link>
            )}

            <button
              type="button"
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-label="Toggle Menu"
              suppressHydrationWarning
              className="rounded-lg p-2 text-ivory-100 transition hover:bg-maroon-800 lg:hidden"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Tablet & Phone Responsive Drawer */}
        {mobileOpen && (
          <div className="max-h-[80vh] overflow-y-auto border-t border-gold-400/20 bg-maroon-950 px-[5vw] py-[2.5vh] lg:hidden">
            <div className="flex flex-col space-y-3">
              <Link
                href="/"
                onClick={() => setMobileOpen(false)}
                className="rounded-md py-1.5 text-sm font-medium text-ivory-100 hover:text-gold-300"
              >
                Home
              </Link>
              <Link
                href="/shop"
                onClick={() => setMobileOpen(false)}
                className="rounded-md py-1.5 text-sm font-medium text-gold-300"
              >
                Explore All Dresses
              </Link>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {CATEGORIES.map((cat) => (
                  <Link
                    key={cat.id}
                    href={`/shop?category=${cat.id}`}
                    onClick={() => setMobileOpen(false)}
                    className="rounded-md border border-gold-400/15 bg-maroon-900/60 px-3 py-2 text-xs text-ivory-200 hover:border-gold-400/40"
                  >
                    {cat.name}
                  </Link>
                ))}
              </div>
              <div className="grid grid-cols-2 gap-2 border-t border-gold-400/15 pt-3 sm:flex sm:flex-wrap sm:gap-5">
                {navLinks.slice(1).map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setMobileOpen(false)}
                    className="py-1 text-sm font-medium text-ivory-100 hover:text-gold-300"
                  >
                    {link.label}
                  </Link>
                ))}
              </div>
              {isLoggedIn ? (
                <div className="space-y-2 border-t border-gold-400/15 pt-3">
                  <div className="flex items-center justify-between rounded-lg bg-maroon-900/60 px-3 py-2">
                    <div>
                      <p className="text-[10px] font-semibold uppercase tracking-wider text-gold-300">
                        {isAdmin ? "Signed in as Admin" : "Signed in as Customer"}
                      </p>
                      <p className="text-xs font-medium text-ivory-100">
                        {currentUser?.name}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={async () => {
                        setMobileOpen(false);
                        await logoutUser();
                        if (pathname?.startsWith("/owner")) {
                          router.replace("/sign-in");
                        }
                      }}
                      className="inline-flex items-center gap-1 rounded-lg border border-red-300/40 bg-red-950/50 px-3 py-1.5 text-xs font-semibold text-red-200"
                    >
                      <LogOut className="h-3.5 w-3.5" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                  {isAdmin && (
                    <Link
                      href="/owner"
                      onClick={() => setMobileOpen(false)}
                      className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-gold-400 py-2 text-xs font-semibold text-maroon-950"
                    >
                      <ShieldCheck className="h-3.5 w-3.5" />
                      <span>Owner Admin Studio</span>
                    </Link>
                  )}
                </div>
              ) : (
                <div className="border-t border-gold-400/15 pt-3">
                  <Link
                    href="/sign-in"
                    onClick={() => setMobileOpen(false)}
                    className="block w-full rounded-lg bg-gold-400 py-2 text-center text-xs font-semibold text-maroon-950"
                  >
                    Sign In
                  </Link>
                </div>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Search Modal */}
      {searchOpen && (
        <div className="fixed inset-0 z-[60] flex items-start justify-center bg-black/70 px-[4vw] pt-[12vh] backdrop-blur-sm">
          <div className="max-h-[80vh] w-[92vw] max-w-[40rem] overflow-y-auto rounded-2xl border border-gold-400/30 bg-maroon-950 p-5 text-ivory-50 shadow-royal sm:p-6">
            <div className="flex items-center justify-between">
              <p className="font-serif text-xl text-gold-300">
                Search Lakshmi Saree Sansar
              </p>
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                className="rounded-full p-1.5 text-ivory-200 hover:bg-maroon-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSearchSubmit} className="mt-4 flex flex-col gap-2 sm:flex-row">
              <input
                type="text"
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search Banarasi saree, bridal lehenga, poshak, suit..."
                className="w-full rounded-lg border border-gold-400/30 bg-maroon-900 px-4 py-2.5 text-sm text-ivory-50 placeholder:text-ivory-200/45 focus:border-gold-400 focus:outline-none"
              />
              <button
                type="submit"
                className="rounded-lg bg-gold-400 px-5 py-2.5 text-sm font-semibold text-maroon-950 hover:bg-gold-300"
              >
                Search
              </button>
            </form>

            {searchResults.length > 0 && (
              <div className="mt-4 space-y-2 border-t border-gold-400/15 pt-4">
                {searchResults.map((item) => (
                  <Link
                    key={item.id}
                    href={`/product/${item.slug}`}
                    onClick={() => setSearchOpen(false)}
                    className="flex items-center justify-between gap-3 rounded-lg px-3 py-2 hover:bg-maroon-900"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-ivory-50">
                        {item.name}
                      </p>
                      <p className="truncate text-xs text-ivory-200/60">
                        {item.categoryLabel} • {item.fabric}
                      </p>
                    </div>
                    <span className="shrink-0 text-xs font-medium text-gold-300">
                      View Dress →
                    </span>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
