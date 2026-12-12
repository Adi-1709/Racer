import type { Metadata } from "next";
import "./globals.css";
import { CartProvider } from "@/lib/store-context";
import { AssetErrorBanner, GlobalScaleSync } from "@/components/GlobalRuntime";
import { CartDrawer } from "@/components/CartDrawer";

export const metadata: Metadata = {
  title: "KIMI ANTONELLI — GRIDO1 Racing Systems",
  description:
    "Official GRIDO1 Racing Systems experience for Kimi Antonelli, driver_012 of the Mercedes-AMG F1 Team.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Oswald:wght@400;500;700&family=Space+Grotesk:wght@400;500;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <CartProvider>
          <GlobalScaleSync />
          <AssetErrorBanner />

          {/* Clip path definition shared by stepped timeline plates */}
          <svg
            width="0"
            height="0"
            style={{ position: "absolute", pointerEvents: "none" }}
            aria-hidden="true"
          >
            <defs>
              <clipPath id="timeline-plate-clip" clipPathUnits="objectBoundingBox">
                <path d="M 0.01915,0.00107H 0.98085C 0.98574,0.00107 0.99044,0.00300 0.99390,0.00642C 0.99736,0.00984 0.99930,0.01449 0.99930,0.01933V 0.88815C 0.99930,0.89299 0.99736,0.89763 0.99390,0.90105C 0.99044,0.90448 0.98574,0.90640 0.98085,0.90640H 0.64733C 0.63864,0.90640 0.63007,0.90834 0.62224,0.91206C 0.61442,0.91579 0.60754,0.92122 0.60212,0.92794L 0.56153,0.97830C 0.55635,0.98474 0.54976,0.98993 0.54227,0.99350C 0.53478,0.99707 0.52656,0.99892 0.51825,0.99892H 0.01915C 0.01426,0.99892 0.00956,0.99700 0.00610,0.99358C 0.00264,0.99016 0.00070,0.98551 0.00070,0.98067V 0.01933C 0.00070,0.01449 0.00264,0.00984 0.00610,0.00642C 0.00956,0.00300 0.01426,0.00107 0.01915,0.00107Z" />
              </clipPath>
            </defs>
          </svg>

          {children}
          <CartDrawer />
        </CartProvider>
      </body>
    </html>
  );
}
