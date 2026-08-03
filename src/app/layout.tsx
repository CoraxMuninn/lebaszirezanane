import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { ClientProviders } from "@/components/ClientProviders";
import Header from "@/components/Header";
import SiteFooter from "@/components/SiteFooter";
import ScrollToTop from "@/components/ScrollToTop";
import SearchModal from "@/components/SearchModal";
import MobileChrome from "@/components/mobile/MobileChrome";
import { cn } from "@/lib/utils";
import { SITE_CONFIG } from "@/lib/siteConfig";

const vazirmatn = localFont({
  src: [
    {
      path: "../../public/fonts/vazirmatn/Vazirmatn-Regular.woff2",
      weight: "400",
      style: "normal",
    },
    {
      path: "../../public/fonts/vazirmatn/Vazirmatn-Medium.woff2",
      weight: "500",
      style: "normal",
    },
    {
      path: "../../public/fonts/vazirmatn/Vazirmatn-SemiBold.woff2",
      weight: "600",
      style: "normal",
    },
    {
      path: "../../public/fonts/vazirmatn/Vazirmatn-Bold.woff2",
      weight: "700",
      style: "normal",
    },
  ],
  variable: "--font-vazirmatn",
  display: "swap",
});

// Enable iOS safe-area env() insets for the mobile chrome (notch devices).
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_CONFIG.url),
  title: "لباس زیر زنانه - Lebaszirzanane | فروشگاه تخصصی لباس زیر زنانه باکیفیت و مدرن",
  description: "برترین برندهای لباس زیر زنانه باکیفیت، سوتین گیپور، ست فانتزی، شورت نخی و لباس خواب ساتن در ایران با تضمین کیفیت، ۷ روز ضمانت بازگشت و ارسال کاملاً محرمانه.",
  keywords: "لباس زیر زنانه, سوتین گیپور, ست شورت و سوتین, لباس خواب ساتن, بادی فانتزی, لباس زیر باکیفیت, خرید لباس زیر",
  alternates: { canonical: SITE_CONFIG.url },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
  manifest: "/site.webmanifest",
  openGraph: {
    type: "website",
    locale: SITE_CONFIG.locale,
    siteName: SITE_CONFIG.name,
    title: "لباس زیر زنانه - Lebaszirzanane",
    description: "فروشگاه تخصصی لباس زیر زنانه با ارسال محرمانه و تضمین کیفیت.",
    images: [{ url: SITE_CONFIG.defaultImage, alt: SITE_CONFIG.name }],
  },
  twitter: { card: "summary_large_image", images: [SITE_CONFIG.defaultImage] },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fa" dir="rtl" className={cn("h-full scroll-smooth", "font-sans", vazirmatn.variable)}>
      <body className="min-h-full flex flex-col antialiased">
        <ClientProviders>
          {/* Desktop Header (hidden below md) */}
          <Header />

          {/* Mobile chrome: sticky top bar, bottom nav, cart & menu drawers */}
          <MobileChrome />

          {/* Main Content Area — clears the mobile header (h-14) on phones
              and the fixed desktop header stack (pt-32) on md+ */}
          <main className="flex-grow pt-14 md:pt-32">
            {children}
          </main>

          {/* Footer — public pages only; the route-aware gate skips mounting it
              entirely on /admin/* (no display:none, no admin DOM). */}
          <SiteFooter />

          {/* Floating Actions & Overlays */}
          <ScrollToTop />
          <SearchModal />
        </ClientProviders>
      </body>
    </html>
  );
}
