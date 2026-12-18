import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Still — Wellness, in your rhythm",
  description: "Discover and book yoga, Pilates and wellness experiences across the UAE.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}