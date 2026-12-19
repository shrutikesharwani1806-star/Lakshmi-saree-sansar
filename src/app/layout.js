import "./globals.css";
import { StoreProvider } from "@/context/StoreContext";
import ClientAppShell from "@/components/ClientAppShell";
import LocalBusinessSchema from "@/components/LocalBusinessSchema";

const rawSiteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : process.env.VERCEL_URL
    ? `https://${process.env.VERCEL_URL}`
    : "https://lakshmi-saree-sansar.vercel.app");

const siteUrl = rawSiteUrl.replace(/\/+$/, "");

export const viewport = {
  width: "device-width",
  initialScale: 1,
};

export const metadata = {
  metadataBase: new URL(siteUrl),
  title: "Lakshmi Saree Sansar | Best Saree Shop in Burhar",
  description:
    "Explore beautiful sarees, bridal lehengas and ethnic wear at Lakshmi Saree Sansar, Shraja Mall, near NDC College, Burhar, Madhya Pradesh.",
  robots: {
    index: true,
    follow: true,
  },
  alternates: {
    canonical: "https://www.lakshmisareesansar.com/",
  },
  icons: {
    icon: [{ url: "/images/logo.jpeg", type: "image/jpeg" }],
    shortcut: "/images/logo.jpeg",
    apple: "/images/logo.jpeg",
  },
  openGraph: {
    type: "website",
    title: "Lakshmi Saree Sansar | Sarees & Bridal Wear",
    description:
      "Discover beautiful sarees and bridal collections at Lakshmi Saree Sansar, Burhar.",
    url: "https://www.lakshmisareesansar.com/",
    siteName: "Lakshmi Saree Sansar",
    images: [
      {
        url: "/images/logo.jpeg",
        width: 1280,
        height: 960,
        alt: "Lakshmi Saree Sansar Logo",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Lakshmi Saree Sansar | Sarees & Bridal Wear",
    description:
      "Discover beautiful sarees and bridal collections at Lakshmi Saree Sansar, Burhar.",
    images: ["/images/logo.jpeg"],
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preload" as="image" href="/images/shop outside.jpeg" />
        <link rel="preload" as="image" href="/images/owner image.jpeg" />
        <LocalBusinessSchema />
      </head>
      <body
        suppressHydrationWarning
        className="flex min-h-screen flex-col bg-ivory-100 text-ink-dark antialiased"
      >
        <StoreProvider>
          <ClientAppShell>{children}</ClientAppShell>
        </StoreProvider>
      </body>
    </html>
  );
}
