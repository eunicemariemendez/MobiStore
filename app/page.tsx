/*
Name: Adrian Lexter Paule
Date: December 5, 2026
File: app/page.tsx

This page is the MobiStore customer storefront home page. It introduces
the store with a responsive hero banner and renders the PhoneCatalog
component so customers can browse all phones and search by name.
*/

import PhoneCatalog from "@/components/PhoneCatalog";

export default function HomePage() {
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-8 px-4 py-8 sm:px-6 sm:py-10">
      <section className="rounded-2xl border border-[#E8DED4] bg-gradient-to-br from-white via-[#FAF5EE] to-[#F3E8DC] px-6 py-8 sm:px-8 sm:py-10">
        <p className="text-xs font-semibold uppercase tracking-widest text-[#7B4B2A]">
          Local Mobile Electronics Store
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-[#2E1F15] sm:text-4xl">
          Find your next phone before you visit
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#5C493C] sm:text-base">
          Browse every phone available at MobiStore with up-to-date prices, full
          device specs, release dates, and live in-store stock availability.
        </p>
      </section>

      <PhoneCatalog />
    </main>
  );
}
