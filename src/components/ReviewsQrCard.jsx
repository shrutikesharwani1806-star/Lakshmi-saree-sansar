"use client";

import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { Check, Copy, Download, ExternalLink, QrCode } from "lucide-react";

function buildReviewTargetUrl(baseUrl) {
  const cleanBase = String(baseUrl || "")
    .trim()
    .replace(/\/+$/, "");
  if (!cleanBase) return "";
  return `${cleanBase}/?review=1#customer-reviews`;
}

export default function ReviewsQrCard({
  compact = false,
  allowCustomUrl = false,
}) {
  const [siteUrl, setSiteUrl] = useState(
    (
      process.env.NEXT_PUBLIC_SITE_URL ||
      "https://lakshmi-saree-sansar-mqd7.vercel.app"
    ).replace(/\/+$/, "")
  );
  const [qrDataUrl, setQrDataUrl] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined" && window.location?.origin) {
      const host = window.location.hostname;
      if (host && host !== "localhost" && host !== "127.0.0.1") {
        setSiteUrl(window.location.origin);
      }
    }
  }, []);

  const targetUrl = buildReviewTargetUrl(siteUrl);

  useEffect(() => {
    let active = true;
    if (!targetUrl) {
      setQrDataUrl("");
      return;
    }
    QRCode.toDataURL(targetUrl, {
      width: 520,
      margin: 2,
      errorCorrectionLevel: "H",
      color: {
        dark: "#280d0a",
        light: "#ffffff",
      },
    })
      .then((url) => {
        if (active) setQrDataUrl(url);
      })
      .catch(() => {
        if (active) setQrDataUrl("");
      });
    return () => {
      active = false;
    };
  }, [targetUrl]);

  const handleCopy = async () => {
    if (!targetUrl) return;
    try {
      await navigator.clipboard.writeText(targetUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // ignore clipboard restrictions
    }
  };

  const handleDownloadPoster = async () => {
    if (!qrDataUrl || typeof document === "undefined") return;
    const canvas = document.createElement("canvas");
    canvas.width = 720;
    canvas.height = 960;
    const ctx = canvas.getContext("2d");

    // Deep royal maroon background
    ctx.fillStyle = "#280d0a";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Gold border frame
    ctx.strokeStyle = "#e2b86b";
    ctx.lineWidth = 6;
    ctx.strokeRect(26, 26, canvas.width - 52, canvas.height - 52);

    // Header text
    ctx.textAlign = "center";
    ctx.fillStyle = "#e2b86b";
    ctx.font = "600 22px Georgia, serif";
    ctx.fillText("LAKSHMI SAREE SANSAR", 360, 102);

    ctx.fillStyle = "#fcf8f2";
    ctx.font = "700 36px Georgia, serif";
    ctx.fillText("Scan to Share Your Review", 360, 158);

    ctx.fillStyle = "#e8d6b8";
    ctx.font = "400 20px sans-serif";
    ctx.fillText("Sarees • Bridal Lehengas • Suits • Poshaks", 360, 200);

    // White rounded card behind QR for crisp camera scanning
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(140, 240, 440, 440);

    const qrImg = new Image();
    qrImg.onload = () => {
      ctx.drawImage(qrImg, 165, 265, 390, 390);

      // Footer details
      ctx.fillStyle = "#e2b86b";
      ctx.font = "600 22px Georgia, serif";
      ctx.fillText("Near NDC College, Dhanpuri", 360, 755);

      ctx.fillStyle = "#fcf8f2";
      ctx.font = "400 18px sans-serif";
      ctx.fillText("Behind Siddharth Institute • Open 10:30 AM – 9:30 PM", 360, 795);

      ctx.fillStyle = "#cdb493";
      ctx.font = "400 15px monospace";
      ctx.fillText(targetUrl.slice(0, 62), 360, 855);

      const link = document.createElement("a");
      link.download = "lakshmi-saree-sansar-reviews-qr.png";
      link.href = canvas.toDataURL("image/png");
      link.click();
    };
    qrImg.src = qrDataUrl;
  };

  return (
    <div
      className={`rounded-2xl border border-gold-400/35 bg-maroon-950 text-ivory-50 shadow-royal ${
        compact ? "p-4 sm:p-5" : "p-6 sm:p-7"
      }`}
    >
      <div className="flex flex-col items-center gap-5 sm:flex-row sm:items-start">
        {/* Crisp High-Contrast QR Frame */}
        <div className="shrink-0 rounded-2xl border-2 border-gold-400/60 bg-white p-3 text-center shadow-card">
          {qrDataUrl ? (
            <img
              src={qrDataUrl}
              alt="Scan QR code to open Lakshmi Saree Sansar customer reviews"
              className={compact ? "h-36 w-36" : "h-44 w-44 sm:h-48 sm:w-48"}
            />
          ) : (
            <div
              className={`flex items-center justify-center bg-ivory-100 text-maroon-900 ${
                compact ? "h-36 w-36" : "h-44 w-44 sm:h-48 sm:w-48"
              }`}
            >
              <QrCode className="h-10 w-10 animate-pulse" />
            </div>
          )}
          <p className="mt-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-maroon-950">
            Scan for Reviews
          </p>
        </div>

        {/* Info & Actions */}
        <div className="min-w-0 flex-1 text-center sm:text-left">
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-gold-300">
            Showroom Counter Review QR
          </p>
          <h3 className="mt-1 font-serif text-2xl font-medium text-ivory-50">
            Scan &amp; Rate Your Experience
          </h3>
          <p className="mt-1.5 text-xs leading-relaxed text-ivory-200/80">
            Customers can scan this QR code with any mobile camera to jump
            directly to the Customer Reviews section and post a review without
            logging in.
          </p>

          {allowCustomUrl && (
            <div className="mt-3 text-left">
              <label className="block text-[11px] font-medium uppercase tracking-wider text-gold-300">
                Website Domain for QR Link
              </label>
              <input
                type="url"
                value={siteUrl}
                onChange={(e) => setSiteUrl(e.target.value)}
                placeholder="https://your-site.vercel.app"
                className="mt-1 w-full rounded-lg border border-gold-400/30 bg-maroon-900 px-3 py-2 text-xs text-ivory-50 placeholder:text-ivory-200/40 focus:border-gold-400 focus:outline-none"
              />
            </div>
          )}

          <p className="mt-3 truncate rounded-lg border border-gold-400/20 bg-maroon-900/90 px-3 py-2 font-mono text-[11px] text-gold-200">
            {targetUrl}
          </p>

          <div className="mt-4 flex flex-wrap justify-center gap-2.5 sm:justify-start">
            <button
              type="button"
              onClick={handleDownloadPoster}
              disabled={!qrDataUrl}
              className="inline-flex items-center gap-1.5 rounded-lg bg-gold-400 px-4 py-2 text-xs font-semibold text-maroon-950 transition hover:bg-gold-300 disabled:opacity-50"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Download Printable QR</span>
            </button>

            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 rounded-lg border border-gold-400/35 bg-maroon-900 px-3.5 py-2 text-xs font-semibold text-ivory-100 transition hover:border-gold-400 hover:text-gold-300"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-400" />
                  <span>Copied Link</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  <span>Copy Review URL</span>
                </>
              )}
            </button>

            <a
              href="/?review=1#customer-reviews"
              className="inline-flex items-center gap-1.5 rounded-lg border border-gold-400/25 px-3.5 py-2 text-xs font-medium text-gold-300 transition hover:bg-maroon-800"
            >
              <span>Open Reviews</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
