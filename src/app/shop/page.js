import { Suspense } from "react";
import ShopClient from "@/components/shop/ShopClient";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Dresses Showcase | Lakshmi Saree Sansar",
  description:
    "Explore Banarasi sarees, bridal lehengas, bridal sarees, Rajputi poshaks, designer suits, and party wears.",
};

export default function ShopPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-ivory-100 p-12 text-center font-serif text-xl text-maroon-900">
          Loading Lakshmi Saree Sansar catalog...
        </div>
      }
    >
      <ShopClient />
    </Suspense>
  );
}
