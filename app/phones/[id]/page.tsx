/*
Name: Adrian Lexter Paule
Date: December 5, 2026
File: app/phones/[id]/page.tsx

This dynamic page displays the full details for a single MobiStore phone.
It validates the phone ID from the route parameters, loads the matching
record from Supabase, and renders its image, brand, name, price, stock
availability, screen size, release date, and specifications.
*/

import { createClient } from "@supabase/supabase-js";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import PhoneImage from "@/components/PhoneImage";
import StockLabel from "@/components/StockLabel";
import type { Phone } from "@/types/phone";

interface PhonePageProps {
  params: Promise<{ id: string }>;
}

function parsePhoneId(raw: string): number | null {
  if (!/^\d+$/.test(raw)) return null;
  const parsed = Number(raw);
  return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : null;
}

function availabilitySummary(stock: number) {
  if (stock <= 0) return "Currently out of stock";
  if (stock <= 5) {
    return `Only ${stock} ${stock === 1 ? "unit" : "units"} left in store`;
  }
  return `${stock} units available in store`;
}

export default function PhoneDetailPage({ params }: PhonePageProps) {
  return (
    <Suspense
      fallback={
        <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-10 sm:px-6">
          <div className="rounded-2xl border border-[#E8DED4] bg-white p-8 text-sm text-[#6E5B4E]">
            Loading phone details…
          </div>
        </main>
      }
    >
      <PhoneDetailContent params={params} />
    </Suspense>
  );
}

async function PhoneDetailContent({ params }: PhonePageProps) {
  await connection();
  const { id } = await params;
  const phoneId = parsePhoneId(id);

  if (phoneId === null) {
    notFound();
  }

  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
  );

  const { data, error } = await supabase
    .from("phones")
    .select("*")
    .eq("id", phoneId)
    .maybeSingle();

  if (error) {
    return (
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-10 sm:px-6">
        <div className="grid gap-4 rounded-2xl border border-red-200 bg-red-50 p-6">
          <h1 className="text-xl font-bold text-red-800">
            Could not load phone details
          </h1>
          <p className="text-sm text-red-700">
            Please refresh the page or return to the catalog.
          </p>
          <div>
            <Link
              href="/"
              className="inline-block rounded-lg bg-[#7B4B2A] px-4 py-2 text-sm font-semibold text-white hover:bg-[#633B20]"
            >
              Back to all phones
            </Link>
          </div>
        </div>
      </main>
    );
  }

  if (!data) {
    notFound();
  }

  const phone = data as Phone;

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-6 px-4 py-8 sm:px-6 sm:py-10">
      <div>
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#7B4B2A] transition hover:text-[#5B361D] hover:underline"
        >
          <span aria-hidden="true">←</span>
          <span>Back to all phones</span>
        </Link>
      </div>

      <article className="grid grid-cols-1 gap-8 overflow-hidden rounded-2xl border border-[#E8DED4] bg-white p-5 shadow-2xs sm:p-8 md:grid-cols-2 md:items-start">
        {/* Product image */}
        <div className="relative aspect-square w-full overflow-hidden rounded-xl border border-[#F1E9E0] bg-[#F7F2EC]">
          <PhoneImage
            src={phone.image_url}
            alt={phone.name}
            priority
            sizes="(max-width: 768px) 100vw, 50vw"
            className="object-contain p-6"
          />
        </div>

        {/* Product details */}
        <div className="flex flex-col gap-6">
          <div className="space-y-2 border-b border-[#EFE6DC] pb-5">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#8C7665]">
              {phone.brand}
            </p>
            <h1 className="text-2xl font-bold tracking-tight text-[#2E1F15] sm:text-3xl">
              {phone.name}
            </h1>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <p className="text-2xl font-bold text-[#7B4B2A] sm:text-3xl">
                ${Number(phone.price).toFixed(2)}{" "}
                <span className="text-sm font-semibold text-[#6E5B4E]">
                  CAD
                </span>
              </p>
              <StockLabel stock={phone.stock} />
            </div>
          </div>

          <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-[#EFE6DC] bg-[#FAF7F2] p-4">
              <dt className="text-xs font-semibold uppercase tracking-wide text-[#8C7665]">
                Availability
              </dt>
              <dd className="mt-1.5 flex flex-col gap-1 text-sm font-medium text-[#2E1F15]">
                <span>{availabilitySummary(Number(phone.stock))}</span>
              </dd>
            </div>

            <div className="rounded-xl border border-[#EFE6DC] bg-[#FAF7F2] p-4">
              <dt className="text-xs font-semibold uppercase tracking-wide text-[#8C7665]">
                Display / Size
              </dt>
              <dd className="mt-1.5 text-sm font-medium text-[#2E1F15]">
                {phone.size || "Not specified"}
              </dd>
            </div>

            <div className="rounded-xl border border-[#EFE6DC] bg-[#FAF7F2] p-4 sm:col-span-2">
              <dt className="text-xs font-semibold uppercase tracking-wide text-[#8C7665]">
                Release Date
              </dt>
              <dd className="mt-1.5 text-sm font-medium text-[#2E1F15]">
                {phone.release_date || "Not specified"}
              </dd>
            </div>

            <div className="rounded-xl border border-[#EFE6DC] bg-[#FAF7F2] p-4 sm:col-span-2">
              <dt className="text-xs font-semibold uppercase tracking-wide text-[#8C7665]">
                Specifications
              </dt>
              <dd className="mt-1.5 whitespace-pre-line text-sm leading-relaxed text-[#2E1F15]">
                {phone.specs || "No specifications listed."}
              </dd>
            </div>
          </dl>
        </div>
      </article>
    </main>
  );
}
