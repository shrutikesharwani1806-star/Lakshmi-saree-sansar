"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, UserPlus } from "lucide-react";
import AnimatedDollShowcase from "@/components/auth/AnimatedDollShowcase";
import PasswordInput from "@/components/auth/PasswordInput";
import { useStore } from "@/context/StoreContext";

export default function RegisterPage() {
  const router = useRouter();
  const { registerUser, logoutUser, isLoggedIn, isAdmin, currentUser } =
    useStore();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [alreadyExists, setAlreadyExists] = useState(false);
  const [successNotice, setSuccessNotice] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setAlreadyExists(false);
    setSuccessNotice("");
    setSubmitting(true);
    const res = await registerUser({ name, email, phone, password });
    setSubmitting(false);
    if (!res.ok) {
      setAlreadyExists(Boolean(res.alreadyExists));
      setError(res.error);
      return;
    }
  const targetUrl = res.role === "admin" ? "/owner" : "/";
    setSuccessNotice(
      res.role === "admin"
        ? "Registered as Admin! Redirecting to Admin Dashboard..."
        : "Account created! Redirecting to Lakshmi Saree Sansar..."
    );
    if (typeof window !== "undefined") {
      window.location.assign(targetUrl);
    } else {
      router.push(targetUrl);
    }
  };

  return (
    <div className="min-h-[84vh] bg-gradient-to-b from-maroon-900 via-maroon-950 to-maroon-900 py-[5vh] text-ivory-50 sm:py-[7vh]">
      <div className="royal-container">
        <div className="grid grid-cols-1 items-center gap-[4vh] lg:grid-cols-12 lg:gap-[3.5vw]">
          {/* LEFT: Animated Dress-Up Doll (Visible on Laptops/Desktops Only) */}
          <div className="hidden lg:col-span-6 lg:block">
            <AnimatedDollShowcase />
          </div>

          {/* RIGHT: Simple Register Card */}
          <div className="lg:col-span-6">
            <div className="mx-auto w-full max-w-md rounded-3xl border border-gold-400/30 bg-maroon-950/95 p-6 shadow-royal sm:p-8">
              <div className="text-center">
                <Link
                  href="/"
                  title="Go to Home"
                  className="inline-flex flex-col items-center transition hover:opacity-90"
                >
                  <img
                    src="/images/logo.jpeg"
                    alt="Lakshmi Saree Sansar Logo"
                    className="mx-auto h-14 w-14 rounded-full border border-gold-400/60 object-cover transition hover:border-gold-300"
                  />
                  <span className="mt-3 text-[11px] font-medium uppercase tracking-[0.26em] text-gold-300">
                    Lakshmi Saree Sansar
                  </span>
                </Link>
                <h1 className="mt-1 font-serif text-3xl font-medium text-ivory-50">
                  Create Account
                </h1>
                <p className="mt-2 text-xs leading-relaxed text-ivory-200/75">
                  Register with Lakshmi Saree Sansar. Only the primary Admin
                  account accesses the Owner Studio; customer accounts stay in
                  the showroom view.
                </p>
              </div>

              {/* Quick Switch Tabs */}
              <div className="mt-5 grid grid-cols-2 rounded-lg border border-gold-400/20 bg-maroon-900 p-1">
                <Link
                  href="/sign-in"
                  className="rounded-md py-2 text-center text-xs font-semibold text-ivory-200 transition hover:text-gold-300"
                >
                  Sign In
                </Link>
                <span className="rounded-md bg-gold-400 py-2 text-center text-xs font-semibold text-maroon-950">
                  Register
                </span>
              </div>

              {isLoggedIn && (
                <div className="mt-4 flex flex-col gap-2 rounded-xl border border-gold-400/35 bg-maroon-900/90 px-3.5 py-2.5 text-xs text-ivory-100">
                  <p>
                    Signed in as <strong>{currentUser?.name}</strong> (
                    {isAdmin ? "Admin" : "User"}). Submitting below registers a
                    new Admin account.
                  </p>
                  <div className="flex flex-wrap gap-3">
                    {isAdmin && (
                      <Link
                        href="/owner"
                        className="font-semibold text-gold-300 underline underline-offset-4 hover:text-gold-400"
                      >
                        Go to Owner Studio
                      </Link>
                    )}
                    <button
                      type="button"
                      onClick={logoutUser}
                      className="font-semibold text-red-300 underline underline-offset-4 hover:text-red-200"
                    >
                      Sign Out First
                    </button>
                  </div>
                </div>
              )}

              {error && (
                <div
                  className={`mt-4 rounded-xl border px-3.5 py-3 text-xs ${
                    alreadyExists
                      ? "border-amber-400/60 bg-amber-950/60 text-amber-100"
                      : "border-red-400/40 bg-red-950/60 text-red-200"
                  }`}
                >
                  <p className="font-semibold">
                    {alreadyExists
                      ? "Account Already Registered"
                      : "Registration Issue"}
                  </p>
                  <p className="mt-0.5 leading-relaxed opacity-90">{error}</p>
                  {alreadyExists && (
                    <Link
                      href="/sign-in"
                      className="mt-2 inline-flex items-center gap-1 rounded-md bg-gold-400 px-3 py-1.5 text-[11px] font-semibold text-maroon-950 hover:bg-gold-300"
                    >
                      <span>Sign In Instead</span>
                      <ArrowRight className="h-3 w-3" />
                    </Link>
                  )}
                </div>
              )}

              {successNotice && (
                <div className="mt-4 rounded-xl border border-emerald-400/50 bg-emerald-950/60 px-3.5 py-2.5 text-xs font-medium text-emerald-100">
                  {successNotice}
                </div>
              )}

              <form onSubmit={handleSubmit} className="mt-5 space-y-4">
                <div>
                  <label className="block text-xs font-medium text-gold-300">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter your full name"
                    suppressHydrationWarning
                    className="mt-1.5 w-full rounded-lg border border-gold-400/25 bg-maroon-900 px-3.5 py-2.5 text-sm text-ivory-50 placeholder:text-ivory-200/40 focus:border-gold-400 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-gold-300">
                    Email Address
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    suppressHydrationWarning
                    className="mt-1.5 w-full rounded-lg border border-gold-400/25 bg-maroon-900 px-3.5 py-2.5 text-sm text-ivory-50 placeholder:text-ivory-200/40 focus:border-gold-400 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-gold-300">
                    Mobile Number
                  </label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="10-digit mobile number"
                    suppressHydrationWarning
                    className="mt-1.5 w-full rounded-lg border border-gold-400/25 bg-maroon-900 px-3.5 py-2.5 text-sm text-ivory-50 placeholder:text-ivory-200/40 focus:border-gold-400 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-gold-300">
                    Password
                  </label>
                  <PasswordInput
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Minimum 6 characters"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  suppressHydrationWarning
                  className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-gold-400 py-3 text-sm font-semibold text-maroon-950 transition hover:bg-gold-300 disabled:opacity-60"
                >
                  <UserPlus className="h-4 w-4" />
                  <span>
                    {submitting ? "Creating Account..." : "Create Account"}
                  </span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </form>

              <div className="mt-6 flex flex-col gap-2 border-t border-gold-400/15 pt-4 text-center text-xs">
                <p className="text-ivory-200/75">
                  Already have an account?{" "}
                  <Link
                    href="/sign-in"
                    className="font-semibold text-gold-300 underline underline-offset-4 hover:text-gold-400"
                  >
                    Sign In
                  </Link>
                </p>
                <Link href="/" className="text-ivory-200/60 hover:text-gold-300">
                  ← Back to Storefront
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
