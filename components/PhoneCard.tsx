/*
Name: Adrian Lexter Paule
Date: December 5, 2026
File: components/PhoneCard.tsx

This component renders a single clickable product card in the MobiStore
catalog. It displays the phone's image, brand, name, formatted CAD price,
and stock availability label, and links to the phone's detail page.
*/

import Link from "next/link";
import PhoneImage from "@/components/PhoneImage";
import StockLabel from "@/components/StockLabel";
import type { Phone } from "@/types/phone";

interface PhoneCardProps {
  phone: Phone;
}

export default function PhoneCard({ phone }: PhoneCardProps) {
  return (
    <Link
      href={`/phones/${phone.id}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-[#E8DED4] bg-white shadow-2xs transition hover:-translate-y-0.5 hover:border-[#C8B5A3] hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7B4B2A]"
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#F7F2EC]">
        <PhoneImage
          src={phone.image_url}
          alt={phone.name}
          className="object-contain p-5 transition duration-300 group-hover:scale-105"
        />
      </div>

      <div className="flex flex-1 flex-col gap-3 p-4 sm:p-5">
        <div className="space-y-1">
          <p className="text-xs font-semibold uppercase tracking-wide text-[#8C7665]">
            {phone.brand}
          </p>
          <h2 className="line-clamp-2 text-base font-bold text-[#2E1F15] group-hover:text-[#7B4B2A]">
            {phone.name}
          </h2>
        </div>

        <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-[#F1E9E0] pt-3">
          <p className="text-lg font-bold text-[#2E1F15]">
            ${Number(phone.price).toFixed(2)}{" "}
            <span className="text-xs font-medium text-[#6E5B4E]">CAD</span>
          </p>
          <StockLabel stock={phone.stock} />
        </div>
      </div>
    </Link>
  );
}
