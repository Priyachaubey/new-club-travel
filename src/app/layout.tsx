import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Manrope } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import SmoothScrollProvider from "@/components/layout/SmoothScrollProvider";
import AuthSessionProvider from "@/components/layout/AuthSessionProvider";
import CustomCursor from "@/components/layout/CustomCursor";
import AIConciergeWidget from "@/components/ai/AIConciergeWidget";
import ScrollProgressBar from "@/components/layout/ScrollProgressBar";

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

const manrope = Manrope({
  variable: "--font-sans",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Club Radiant International | Luxury Travel Beyond Expectations",
  description:
    "Luxury travel experiences crafted beyond expectations. Bespoke journeys, IATA-accredited, 24/7 global concierge support.",
  metadataBase: new URL("https://clubradiant.com"),
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${plusJakarta.variable} ${manrope.variable}`}>
      <body className="antialiased bg-navy-950 text-white">
        <SmoothScrollProvider>
          <AuthSessionProvider>
            <ScrollProgressBar />
            <CustomCursor />
            <Navbar />
            {children}
            <Footer />
            <AIConciergeWidget />
          </AuthSessionProvider>
        </SmoothScrollProvider>
      </body>
    </html>
  );
}
