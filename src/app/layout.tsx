import type { Metadata, Viewport } from "next";
import { Besley, Libre_Franklin } from "next/font/google";
import "./globals.css";

const display = Besley({ subsets: ["latin"], weight: ["800"], variable: "--font-display" });
const text = Libre_Franklin({ subsets: ["latin", "latin-ext"], weight: ["400", "600"], variable: "--font-text" });

export const metadata: Metadata = {
  title: "Gudugudaa: find sheesha in the Maldives",
  description:
    "Where to find sheesha in Malé, Hulhumalé, the local islands and the resorts, with opening hours, menu prices and what the night will cost.",
};

export const viewport: Viewport = { themeColor: "#a8160e" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning className={`${display.variable} ${text.variable}`}>
      <body>{children}</body>
    </html>
  );
}
