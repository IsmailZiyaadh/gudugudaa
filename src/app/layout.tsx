import type { Metadata, Viewport } from "next";
import { Besley, Libre_Franklin } from "next/font/google";
import { MAKER, SITE } from "@/lib/site";
import "./globals.css";

const display = Besley({ subsets: ["latin"], weight: ["800"], variable: "--font-display" });
const text = Libre_Franklin({ subsets: ["latin", "latin-ext"], weight: ["400", "600"], variable: "--font-text" });

/** What every page shares. Titles, descriptions and share cards come from meta() in lib/site.ts. */
export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  applicationName: "Gudugudaa",
  authors: [{ name: MAKER.name, url: MAKER.page }],
  creator: MAKER.name,
  publisher: MAKER.name,
  // Phone numbers are already links where they should be.
  formatDetection: { telephone: false },
  robots: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
};

export const viewport: Viewport = { themeColor: "#a8160e" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning className={`${display.variable} ${text.variable}`}>
      <body>{children}</body>
    </html>
  );
}
