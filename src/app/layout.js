import "./globals.css";
import { StoreProvider } from "@/context/StoreContext";
import ClientAppShell from "@/components/ClientAppShell";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export const metadata = {
  metadataBase: new URL(siteUrl),
  title:
    "Lakshmi Saree Sansar | Bridal Lehengas, Sarees, Suits & Poshak — Dhanpuri",
  description:
    "Discover authentic traditional Indian wear at Lakshmi Saree Sansar, Near NDC College, Dhanpuri. Explore sarees, bridal lehengas, suits, poshaks and party wear.",
  icons: {
    icon: [{ url: "/images/logo.jpeg", type: "image/jpeg" }],
    shortcut: "/images/logo.jpeg",
    apple: "/images/logo.jpeg",
  },
  openGraph: {
    title: "Lakshmi Saree Sansar | The Elegance of Timeless Indian Tradition",
    description:
      "Explore sarees, bridal lehengas, suits, poshaks & party wear at Lakshmi Saree Sansar, Near NDC College, Dhanpuri, Behind Siddharth Institute.",
    siteName: "Lakshmi Saree Sansar",
    type: "website",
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
    title: "Lakshmi Saree Sansar | The Elegance of Timeless Indian Tradition",
    description:
      "Traditional sarees, bridal lehengas, suits, poshaks and party wear at Lakshmi Saree Sansar, Dhanpuri.",
    images: ["/images/logo.jpeg"],
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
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
