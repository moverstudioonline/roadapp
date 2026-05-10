import "./globals.css";
import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Асоциация ПЪТНА ПОМОЩ - България",
  description: "Денонощна пътна помощ, аварии и репатриране",
  icons: {
    icon: "/images/appblogo.ico"
  },
  openGraph: {
    title: "Асоциация ПЪТНА ПОМОЩ - България",
    description: "Денонощна пътна помощ, аварии и репатриране",
    type: "website",
    images: [
      {
        url: "/images/appb_1_11zon.jpg",
        width: 1200,
        height: 630,
        alt: "Асоциация ПЪТНА ПОМОЩ - България"
      }
    ]
  },
  twitter: {
    card: "summary_large_image",
    title: "Асоциация ПЪТНА ПОМОЩ - България",
    description: "Денонощна пътна помощ, аварии и репатриране",
    images: ["/images/appb_1_11zon.jpg"]
  }
};

export const viewport = {
  width: "device-width",
  initialScale: 1
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="bg">
      <body>{children}</body>
    </html>
  );
}
