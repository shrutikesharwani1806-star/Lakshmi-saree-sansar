"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, LogIn } from "lucide-react";
import AnimatedDollShowcase from "@/components/auth/AnimatedDollShowcase";
import PasswordInput from "@/components/auth/PasswordInput";
import { useStore } from "@/context/StoreContext";

export default function SignInPage() {
  const router = useRouter();
  const { loginUser, logoutUser, isLoggedIn, isAdmin, currentUser } =
    useStore();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [adminRequiredNotice, setAdminRequiredNotice] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      if (params.get("admin") === "required" || params.get("next") === "/owner") {
        setAdminRequiredNotice(true);
      }
    }
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    const res = await loginUser({ identifier, password });
    setSubmitting(false);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    const params =
      typeof window !== "undefined"
        ? new URLSearchParams(window.location.search)
        : null;
    const nextUrl = params?.get("next");
    const targetUrl =
      res.role === "admin"
        ? nextUrl && nextUrl.startsWith("/")
          ? nextUrl
          : "/owner"
        : "/";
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

          {/* RIGHT: Simple Sign In Card (Email or Mobile Number + Password) */}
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
                  Sign In
                </h1>
                <p className="mt-2 text-xs leading-relaxed text-ivory-200/75">
                  Sign in using your registered email address or mobile number.
                </p>
              </div>

              {/* Quick Switch Tabs */}
              <div className="mt-5 grid grid-cols-2 rounded-lg border border-gold-400/20 bg-maroon-900 p-1">
                <span className="rounded-md bg-gold-400 py-2 text-center text-xs font-semibold text-maroon-950">
                  Sign In
                </span>
                <Link
                  href="/register"
                  className="rounded-md py-2 text-center text-xs font-semibold text-ivory-200 transition hover:text-gold-300"
                >
                  Register
                </Link>
              </div>

              {adminRequiredNotice && (
                <div className="mt-4 rounded-xl border border-amber-400/50 bg-amber-950/60 px-3.5 py-2.5 text-xs text-amber-100">
                  <p className="font-semibold">Admin Access Protected</p>
                  <p className="mt-0.5 leading-relaxed opacity-90">
                    Only the Admin account can open the Owner Studio. Sign in
                    with your Admin email or mobile number.
                  </p>
                </div>
              )}

              {isLoggedIn && (
                <div className="mt-4 flex flex-col gap-2 rounded-xl border border-gold-400/35 bg-maroon-900/90 px-3.5 py-2.5 text-xs text-ivory-100">
                  <p>
                    Currently signed in as <strong>{currentUser?.name}</strong> (
                    {isAdmin ? "Admin" : "User"}).
                  </p>
                  <div className="flex flex-wrap gap-3">
                    <Link
                      href={isAdmin ? "/owner" : "/"}
                      className="font-semibold text-gold-300 underline underline-offset-4 hover:text-gold-400"
                    >
                      {isAdmin ? "Open Owner Studio" : "Back to Showroom"}
                    </Link>
                    <button
                      type="button"
                      onClick={logoutUser}
                      className="font-semibold text-red-300 underline underline-offset-4 hover:text-red-200"
                    >
                      Sign Out
                    </button>
                  </div>
                </div>
              )}

              {error && (
                <div className="mt-4 rounded-lg border border-red-400/40 bg-red-950/60 px-3.5 py-2.5 text-xs text-red-200">
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} className="mt-5 space-y-4">
                <div>
                  <label className="block text-xs font-medium text-gold-300">
                    Email or Mobile Number
                  </label>
                  <input
                    type="text"
                    required
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder="Enter email or 10-digit phone"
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
                    placeholder="Enter your password"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  suppressHydrationWarning
                  className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-gold-400 py-3 text-sm font-semibold text-maroon-950 transition hover:bg-gold-300 disabled:opacity-60"
                >
                  <LogIn className="h-4 w-4" />
                  <span>{submitting ? "Signing In..." : "Sign In"}</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </form>

              <div className="mt-6 flex flex-col gap-2 border-t border-gold-400/15 pt-4 text-center text-xs">
                <p className="text-ivory-200/75">
                  New to Lakshmi Saree Sansar?{" "}
                  <Link
                    href="/register"
                    className="font-semibold text-gold-300 underline underline-offset-4 hover:text-gold-400"
                  >
                    Register here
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
