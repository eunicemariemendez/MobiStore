/*
Name: Adrian Lexter Paule
Date: December 5, 2026
File: app/layout.tsx

This root layout wraps every page in the MobiStore web application.
It loads the application fonts and global Tailwind styles, renders the
shared responsive navigation bar inside a Suspense boundary, and displays
the page content above a consistent MobiStore footer.
*/

import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Link from "next/link";
import { Suspense } from "react";
import Navbar from "@/components/Navbar";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "MobiStore — Mobile Phones & Live Availability",
  description:
    "Browse mobile phones, compare prices and specs, and check real-time in-store stock availability at MobiStore.",
};

function NavbarFallback() {
  return (
    <header className="sticky top-0 z-30 border-b border-[#E8DED4] bg-white/95 backdrop-blur-xs">
      <nav
        aria-label="Primary navigation"
        className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6"
      >
        <Link
          href="/"
          className="flex items-center gap-2 text-lg font-bold tracking-tight text-[#2E1F15]"
        >
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#7B4B2A] text-sm font-bold text-white">
            M
          </span>
          <span>MobiStore</span>
        </Link>
      </nav>
    </header>
  );
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body
        className={`${geistSans.className} flex min-h-full flex-col bg-[#FAF7F2] text-[#2E1F15]`}
      >
        <Suspense fallback={<NavbarFallback />}>
          <Navbar />
        </Suspense>
        <div className="flex flex-1 flex-col">{children}</div>
        <footer className="border-t border-[#E8DED4] bg-white">
          <div className="mx-auto flex w-full max-w-6xl flex-col items-center justify-between gap-2 px-4 py-6 text-xs text-[#6E5B4E] sm:flex-row sm:px-6">
            <p className="font-semibold text-[#2E1F15]">MobiStore</p>
            <p>Check prices, specs, and live in-store availability online.</p>
          </div>
        </footer>
      </body>
    </html>
  );
}
