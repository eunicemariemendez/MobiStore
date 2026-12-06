/*
Name: Adrian Lexter Paule
Date: December 5, 2026
File: components/PhoneCatalog.tsx

This component renders the customer search box and responsive phone grid.
It uses React useState and useEffect hooks to fetch all phones when the
search input is empty, query the search API as the customer types, show a
loading indicator while searching, and display "No phone found" when
nothing matches.
*/

"use client";

import { useEffect, useState } from "react";
import PhoneCard from "@/components/PhoneCard";
import type { Phone } from "@/types/phone";

export default function PhoneCatalog() {
  const [query, setQuery] = useState("");
  const [phones, setPhones] = useState<Phone[]>([]);
  const [loadedQuery, setLoadedQuery] = useState<string | null>(null);
  const [error, setError] = useState("");

  const trimmedQuery = query.trim();
  const isSearching = trimmedQuery.length > 0;
  const isLoading = loadedQuery !== trimmedQuery;

  useEffect(() => {
    const controller = new AbortController();
    const delayMs = trimmedQuery.length > 0 ? 250 : 0;

    const timer = setTimeout(async () => {
      try {
        const endpoint =
          trimmedQuery.length > 0
            ? `/api/phones/search/${encodeURIComponent(trimmedQuery)}`
            : "/api/phones";

        const response = await fetch(endpoint, { signal: controller.signal });
        const data = await response.json().catch(() => null);

        if (!response.ok || !Array.isArray(data)) {
          setError(data?.error ?? "Could not load phones. Please try again.");
          setPhones([]);
          return;
        }

        setError("");
        setPhones(data);
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") {
          return;
        }
        setError("Could not reach the store catalog. Please try again.");
        setPhones([]);
      } finally {
        if (!controller.signal.aborted) {
          setLoadedQuery(trimmedQuery);
        }
      }
    }, delayMs);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [trimmedQuery]);

  return (
    <section aria-label="Phone catalog" className="grid gap-6">
      {/* Search bar */}
      <div className="rounded-2xl border border-[#E8DED4] bg-white p-4 shadow-2xs sm:p-5">
        <label
          htmlFor="phone-search"
          className="mb-2 block text-sm font-semibold text-[#4E3A2C]"
        >
          Search phones by name
        </label>
        <div className="relative flex items-center">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            className="pointer-events-none absolute left-3.5 h-4 w-4 text-[#8C7665]"
            aria-hidden="true"
          >
            <circle cx="11" cy="11" r="7" />
            <line x1="16.5" y1="16.5" x2="21" y2="21" strokeLinecap="round" />
          </svg>

          <input
            id="phone-search"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Try iPhone, Galaxy, Pixel…"
            className="w-full rounded-xl border border-[#D9CBBE] bg-[#FAF7F2] py-2.5 pl-10 pr-20 text-sm text-[#2E1F15] placeholder:text-[#8C7665] focus:border-[#7B4B2A] focus:bg-white focus:outline-none"
          />

          {query.length > 0 && (
            <button
              type="button"
              onClick={() => setQuery("")}
              className="absolute right-2 rounded-lg px-2.5 py-1 text-xs font-semibold text-[#6E5B4E] transition hover:bg-[#EFE6DC] hover:text-[#2E1F15]"
            >
              Clear
            </button>
          )}
        </div>
      </div>

      {/* Results header / status */}
      {isLoading ? (
        <div
          role="status"
          aria-live="polite"
          className="flex items-center justify-center gap-3 rounded-2xl border border-[#E8DED4] bg-white px-6 py-12 text-sm font-medium text-[#6E5B4E]"
        >
          <span
            className="h-4 w-4 animate-spin rounded-full border-2 border-[#D9CBBE] border-t-[#7B4B2A]"
            aria-hidden="true"
          />
          <span>{isSearching ? "Searching phones…" : "Loading phones…"}</span>
        </div>
      ) : error ? (
        <div
          role="alert"
          className="rounded-2xl border border-red-200 bg-red-50 px-6 py-8 text-center text-sm text-red-700"
        >
          {error}
        </div>
      ) : phones.length === 0 ? (
        <div
          role="status"
          className="grid justify-items-center gap-3 rounded-2xl border border-[#E8DED4] bg-white px-6 py-12 text-center"
        >
          <p className="text-lg font-bold text-[#2E1F15]">No phone found</p>
          <p className="max-w-md text-sm text-[#6E5B4E]">
            {isSearching
              ? `We couldn't find any phones matching "${trimmedQuery}". Try another model name or clear your search.`
              : "There are currently no phones listed in the store."}
          </p>
          {isSearching && (
            <button
              type="button"
              onClick={() => setQuery("")}
              className="mt-1 rounded-lg bg-[#7B4B2A] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#633B20]"
            >
              Show all phones
            </button>
          )}
        </div>
      ) : (
        <>
          <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-[#6E5B4E]">
            <p>
              Showing{" "}
              <span className="font-semibold text-[#2E1F15]">
                {phones.length}
              </span>{" "}
              {phones.length === 1 ? "phone" : "phones"}
              {isSearching ? ` matching "${trimmedQuery}"` : ""}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {phones.map((phone) => (
              <PhoneCard key={phone.id} phone={phone} />
            ))}
          </div>
        </>
      )}
    </section>
  );
}
