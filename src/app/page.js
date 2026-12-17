import HeroSection from "@/components/home/HeroSection";
import HeritageEditSection from "@/components/home/HeritageEditSection";
import TopSellersSection from "@/components/home/TopSellersSection";
import CategoriesSection from "@/components/home/CategoriesSection";
import StylingGuideSection from "@/components/home/StylingGuideSection";
import CraftsmanshipSection from "@/components/home/CraftsmanshipSection";
import CustomerServicesSection from "@/components/home/CustomerServicesSection";
import TestimonialsSection from "@/components/home/TestimonialsSection";
import OwnerIntroSection from "@/components/home/OwnerIntroSection";

export const dynamic = "force-dynamic";

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <HeritageEditSection />
      <TopSellersSection />
      <CategoriesSection />
      <StylingGuideSection />
      <CraftsmanshipSection />
      <CustomerServicesSection />
      <TestimonialsSection />
      <OwnerIntroSection />
    </>
  );
}
