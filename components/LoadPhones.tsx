/*
  Author: Eunice Marie Mendez
  Date: November 26, 2026
  Program: MobiStore – box to load phones from MobileAPI.dev

Description: This is a small box an admin can use to bring phones in from
  MobileAPI.dev. The text box is kept in state, and when the admin presses
  Load it gets their login token and sends a POST request to our
  /api/phones/load route. Then it waits for the answer and checks if it
  worked.

Input: The phone name the admin types, ex "Iphone 18", and an onLoaded
  prop from the page that uses it.

  Output: A message like "Loaded 3 phones." and the new phones passed up
  through onLoaded, or the error and status code if it fails.
*/

"use client";

import { useState } from "react";
import { createSupabaseBrowserClient } from "@/lib/supabaseBrowser";
import type { Phone } from "../types/phone";

interface LoadPhonesProps {
  onLoaded: (phones: Phone[]) => void;
}

const LoadPhones = ({ onLoaded }: LoadPhonesProps) => {
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  //api to load the phones
  const handleLoad = async () => {
    setLoading(true);
    setMessage("");

    const supabase = createSupabaseBrowserClient();
    const { data: sessionData } = await supabase.auth.getSession();
    const token = sessionData.session?.access_token;
    if (!token) {
      setMessage("Log in first");
      setLoading(false);
      return;
    }

    try {
      const response = await fetch("/api/phones/load", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer " + token,
        },
        body: JSON.stringify({ name: name }),
      });

      const answer = await response.json().catch(() => null);

      if (response.ok && Array.isArray(answer)) {
        const loaded: Phone[] = answer;
        setMessage("Loaded " + loaded.length + " phones.");
        setName("");
        onLoaded(loaded);
      } else {
        setMessage(
          (answer?.error ?? "Could not load phones.") +
            " (" +
            response.status +
            ")",
        );
      }
    } catch {
      setMessage("Could not reach the server. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex w-full max-w-md flex-col gap-3 rounded-xl border border-[#E8DED4] bg-white p-6">
      <h2 className="text-xl font-bold text-[#2E1F15]">
        Load phones from MobileAPI.dev
      </h2>

      <div className="flex gap-3">
        <input
          className="flex-1 rounded-lg border border-[#D9CBBE] px-3 py-2 text-sm text-[#2E1F15] focus:border-[#7B4B2A] focus:outline-none"
          placeholder="Iphone 18"
          value={name}
          onChange={(event) => setName(event.target.value)}
        />
        <button
          onClick={handleLoad}
          disabled={loading}
          className="rounded-lg bg-[#7B4B2A] px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
        >
          {loading ? "Loading…" : "Load"}
        </button>
      </div>

      {message && <p className="text-sm text-[#7D6A5C]">{message}</p>}
    </div>
  );
};

export default LoadPhones;
