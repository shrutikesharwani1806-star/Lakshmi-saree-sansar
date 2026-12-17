"use client";

import { useEffect, useState } from "react";
import ElegantLoader from "@/components/ElegantLoader";

export default function PageLoader() {
  const [fading, setFading] = useState(false);
  const [gone, setGone] = useState(false);

  useEffect(() => {
    let seen = false;
    try {
      seen = sessionStorage.getItem("lss_splash_seen") === "1";
      sessionStorage.setItem("lss_splash_seen", "1");
    } catch {
      // ignore
    }

    let removeTimer;
    const minDisplayTimer = setTimeout(
      () => {
        setFading(true);
        removeTimer = setTimeout(() => setGone(true), seen ? 120 : 220);
      },
      seen ? 0 : 160
    );

    return () => {
      clearTimeout(minDisplayTimer);
      if (removeTimer) clearTimeout(removeTimer);
    };
  }, []);

  if (gone) return null;

  return (
    <div
      aria-hidden={fading}
      className={`fixed inset-0 z-[100] flex items-center justify-center bg-maroon-950 transition-opacity duration-200 ${
        fading ? "pointer-events-none opacity-0" : "opacity-100"
      }`}
    >
      <ElegantLoader subtitle="Near NDC College, Dhanpuri" />
    </div>
  );
}
