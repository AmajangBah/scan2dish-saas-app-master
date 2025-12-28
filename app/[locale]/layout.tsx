import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { NextIntlClientProvider } from "next-intl";
import { getMessages } from "next-intl/server";
import { Toaster } from "sonner";
import "../globals.css";

// Fonts
const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// Metadata
export const metadata: Metadata = {
  title: "Scan2Dish | QR Menu & Contactless Ordering System for Restaurants",
  description:
    "Boost efficiency with Scan2Dish — a fast, user-friendly QR code menu & ordering system. Let customers scan, order, and pay directly from their table. Ideal for restaurants, cafés, lounges, and hotels. Easy setup, real-time tracking, and perfect for non-tech-savvy users",
};

// Layout
export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale?: string }>;
}) {
  // ✅ IMPORTANT: params is async in Next.js 15/16
  const { locale = "en" } = await params;

  // Load translations
  const messages = await getMessages({ locale });

  return (
    <html lang={locale} className="scroll-smooth">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <NextIntlClientProvider locale={locale} messages={messages}>
          {children}

          {/* Toast notifications */}
          <Toaster
            position="top-right"
            richColors
            closeButton
            expand={false}
            duration={4000}
          />
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
