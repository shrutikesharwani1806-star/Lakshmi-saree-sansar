"use client";

import EditorialImage from "@/components/EditorialImage";
import { useStore } from "@/context/StoreContext";

export default function ShowroomGallery() {
  const { siteMedia } = useStore();

  return (
    <div className="grid grid-cols-1 gap-[3vw] md:grid-cols-3">
      <div className="overflow-hidden rounded-2xl border border-maroon-800/20 bg-maroon-900 p-2 shadow-card">
        <EditorialImage
          src={siteMedia.showroomWindow}
          slotId="showroom-window"
          alt="Lakshmi Saree Sansar Showroom Window Display"
          slotLabel="/images/shop.jpeg"
          variant="dark"
          aspect="4/3"
          imgPosition="object-[50%_38%]"
          badgeText="Window Display"
          className="h-[36vh] min-h-[240px] w-full rounded-xl"
        />
      </div>
      <div className="overflow-hidden rounded-2xl border border-maroon-800/20 bg-maroon-900 p-2 shadow-card">
        <EditorialImage
          src={siteMedia.showroomInterior1}
          slotId="service-interior-1"
          alt="Lakshmi Saree Sansar Saree Section"
          slotLabel="/images/shop image.jpeg"
          variant="dark"
          aspect="4/3"
          imgPosition="object-center"
          badgeText="Saree Gallery"
          className="h-[36vh] min-h-[240px] w-full rounded-xl"
        />
      </div>
      <div className="overflow-hidden rounded-2xl border border-maroon-800/20 bg-maroon-900 p-2 shadow-card">
        <EditorialImage
          src={siteMedia.showroomInterior2}
          slotId="service-interior-2"
          alt="Lakshmi Saree Sansar Showroom Interior"
          slotLabel="/images/shop image2.jpeg"
          variant="dark"
          aspect="4/3"
          imgPosition="object-center"
          badgeText="Inside Showroom"
          className="h-[36vh] min-h-[240px] w-full rounded-xl"
        />
      </div>
    </div>
  );
}
