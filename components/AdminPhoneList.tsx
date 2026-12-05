/*
Name: Rupinder Kaur
Date: December 4, 2026
File: components/AdminPhoneList.tsx

This component displays the phones on the MobiStore admin dashboard.
It receives the phone list from the server. When an admin confirms a
deletion, it sends a DELETE request with the current Supabase access token.
It removes the phone from the list after a successful response or displays
an error if the request fails.
*/

"use client";

import { createBrowserClient } from "@supabase/ssr";
import { useState } from "react";
import type { Phone } from "@/types/phone";

export default function AdminPhoneList({ phones }: { phones: Phone[] }) {
  const [list, setList] = useState(phones);
  const [deletingId, setDeletingId] = useState<Phone["id"] | null>(null);
  const [error, setError] = useState("");

  // Confirm the deletion before sending the authenticated request.
  async function deletePhone(phone: Phone) {
    if (!window.confirm(`Delete ${phone.name}?`)) return;

    setError("");
    setDeletingId(phone.id);

    try {
      const supabase = createBrowserClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
      );

      const { data } = await supabase.auth.getSession();
      const token = data.session?.access_token;

      if (!token) {
        setError("Your session expired. Please log in again.");
        return;
      }

      const response = await fetch(`/api/phones/${phone.id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!response.ok) {
        setError("Could not delete this phone. Refresh and try again.");
        return;
      }

      setList((current) => current.filter((item) => item.id !== phone.id));
    } catch {
      setError("Could not reach the phone API. Please try again.");
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <section className="grid gap-4">
      <h2 className="text-xl font-semibold">Phone inventory</h2>
      {error && <p role="alert">{error}</p>}
      {list.length === 0 && <p>No phones in inventory.</p>}

      <ul className="grid gap-3">
        {list.map((phone) => (
          <li
            key={phone.id}
            className="flex flex-wrap items-center justify-between gap-3 rounded-md border p-4"
          >
            <div>
              <p className="font-semibold">{phone.name}</p>
              <p className="text-sm">
                {phone.brand} · ${Number(phone.price).toFixed(2)} CAD · Stock{" "}
                {phone.stock}
              </p>
            </div>
            <button
              type="button"
              disabled={deletingId !== null}
              aria-label={`Delete ${phone.name}`}
              onClick={() => deletePhone(phone)}
              className="rounded-md border border-red-600 px-3 py-2 text-red-700 disabled:opacity-50"
            >
              {deletingId === phone.id ? "Deleting…" : "Delete"}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}