/*
Name: Rupinder Kaur
Date: December 4, 2026
File: components/AdminPhoneList.tsx

This component displays and manages the phones on the MobiStore admin dashboard.
It receives the initial phone list from the server and lets administrators load
phones from MobileAPI.dev, add new phones, edit existing phones (PUT/PATCH),
and delete phones with their Supabase access token.
*/

"use client";

import Link from "next/link";
import { useState } from "react";
import LoadPhones from "@/components/LoadPhones";
import PhoneForm from "@/components/PhoneForm";
import StockLabel from "@/components/StockLabel";
import { createSupabaseBrowserClient } from "@/lib/supabaseBrowser";
import type { Phone } from "@/types/phone";

function sortByName(phones: Phone[]) {
  return [...phones].sort((a, b) => a.name.localeCompare(b.name));
}

export default function AdminPhoneList({ phones }: { phones: Phone[] }) {
  const [list, setList] = useState<Phone[]>(() => sortByName(phones));
  const [deletingId, setDeletingId] = useState<Phone["id"] | null>(null);
  const [editingPhone, setEditingPhone] = useState<Phone | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");

  function handleSaved(saved: Phone) {
    setError("");
    setList((current) => {
      const exists = current.some((item) => item.id === saved.id);
      const updated = exists
        ? current.map((item) => (item.id === saved.id ? saved : item))
        : [...current, saved];
      return sortByName(updated);
    });

    if (editingPhone) {
      setStatus(`Updated ${saved.name}.`);
      setEditingPhone(null);
    } else {
      setStatus(`Added ${saved.name}.`);
      setShowAddForm(false);
    }
  }

  function handleLoaded(loaded: Phone[]) {
    if (loaded.length === 0) return;
    setError("");
    setList((current) => {
      const existingIds = new Set(current.map((item) => item.id));
      const newOnes = loaded.filter((item) => !existingIds.has(item.id));
      return sortByName([...current, ...newOnes]);
    });
    setStatus(`Loaded ${loaded.length} phone${loaded.length === 1 ? "" : "s"}.`);
  }

  // Confirm the deletion before sending the authenticated request.
  async function deletePhone(phone: Phone) {
    if (!window.confirm(`Delete ${phone.name}?`)) return;

    setError("");
    setStatus("");
    setDeletingId(phone.id);

    try {
      const supabase = createSupabaseBrowserClient();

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
        const answer = await response.json().catch(() => null);
        setError(
          answer?.error ??
            "Could not delete this phone. Refresh and try again.",
        );
        return;
      }

      setList((current) => current.filter((item) => item.id !== phone.id));
      if (editingPhone?.id === phone.id) {
        setEditingPhone(null);
      }
      setStatus(`Deleted ${phone.name}.`);
    } catch {
      setError("Could not reach the phone API. Please try again.");
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_24rem] lg:items-start">
      <section className="grid gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold text-[#2E1F15]">
              Phone inventory ({list.length})
            </h2>
            <p className="text-sm text-[#6E5B4E]">
              Edit prices, stock, or details, or remove discontinued phones.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setEditingPhone(null);
              setShowAddForm((prev) => !prev);
              setStatus("");
              setError("");
            }}
            className="rounded-lg bg-[#7B4B2A] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#633B20]"
          >
            {showAddForm ? "Close add form" : "+ Add phone"}
          </button>
        </div>

        {status && (
          <p
            role="status"
            className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm text-emerald-800"
          >
            {status}
          </p>
        )}
        {error && (
          <p
            role="alert"
            className="rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-700"
          >
            {error}
          </p>
        )}

        {list.length === 0 ? (
          <div className="rounded-xl border border-[#E8DED4] bg-white p-8 text-center text-sm text-[#6E5B4E]">
            No phones in inventory yet. Add a phone or load devices from
            MobileAPI.dev.
          </div>
        ) : (
          <ul className="grid gap-3">
            {list.map((phone) => {
              const isEditing = editingPhone?.id === phone.id;
              return (
                <li
                  key={phone.id}
                  className={`flex flex-col justify-between gap-4 rounded-xl border bg-white p-4 transition sm:flex-row sm:items-center ${
                    isEditing
                      ? "border-[#7B4B2A] ring-2 ring-[#7B4B2A]/20"
                      : "border-[#E8DED4]"
                  }`}
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        href={`/phones/${phone.id}`}
                        className="font-semibold text-[#2E1F15] hover:text-[#7B4B2A] hover:underline"
                      >
                        {phone.name}
                      </Link>
                      <StockLabel stock={phone.stock} />
                    </div>
                    <p className="text-sm text-[#6E5B4E]">
                      {phone.brand} · ${Number(phone.price).toFixed(2)} CAD ·
                      Stock: {phone.stock}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setShowAddForm(false);
                        setEditingPhone(phone);
                        setStatus("");
                        setError("");
                      }}
                      className="rounded-lg border border-[#D9CBBE] bg-white px-3 py-1.5 text-sm font-medium text-[#2E1F15] transition hover:bg-[#F5EFE8]"
                    >
                      {isEditing ? "Editing…" : "Edit"}
                    </button>
                    <button
                      type="button"
                      disabled={deletingId !== null}
                      aria-label={`Delete ${phone.name}`}
                      onClick={() => deletePhone(phone)}
                      className="rounded-lg border border-red-300 bg-white px-3 py-1.5 text-sm font-medium text-red-700 transition hover:bg-red-50 disabled:opacity-50"
                    >
                      {deletingId === phone.id ? "Deleting…" : "Delete"}
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <aside className="grid gap-6">
        {editingPhone && (
          <PhoneForm
            key={`edit-${editingPhone.id}`}
            phone={editingPhone}
            onSaved={handleSaved}
            onCancel={() => setEditingPhone(null)}
          />
        )}

        {showAddForm && !editingPhone && (
          <PhoneForm
            key="add-phone"
            onSaved={handleSaved}
            onCancel={() => setShowAddForm(false)}
          />
        )}

        <LoadPhones onLoaded={handleLoaded} />
      </aside>
    </div>
  );
}
