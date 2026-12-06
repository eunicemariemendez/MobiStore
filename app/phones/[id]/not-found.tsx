/*
Name: Adrian Lexter Paule
Date: December 5, 2026
File: app/phones/[id]/not-found.tsx

This page is shown when a customer visits a phone detail URL that does
not match any phone in MobiStore. It displays a friendly 404 message
and provides a link back to the main phone catalog.
*/

import Link from "next/link";

export default function PhoneNotFound() {
  return (
    <main className="mx-auto flex w-full max-w-lg flex-1 flex-col items-center justify-center px-4 py-16 text-center">
      <div className="grid justify-items-center gap-4 rounded-2xl border border-[#E8DED4] bg-white p-8 shadow-2xs">
        <p className="text-xs font-semibold uppercase tracking-widest text-[#7B4B2A]">
          404
        </p>
        <h1 className="text-2xl font-bold text-[#2E1F15]">Phone not found</h1>
        <p className="text-sm text-[#6E5B4E]">
          The phone you&apos;re looking for may have been removed or the link is
          invalid.
        </p>
        <Link
          href="/"
          className="mt-1 rounded-lg bg-[#7B4B2A] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#633B20]"
        >
          Back to all phones
        </Link>
      </div>
    </main>
  );
}
