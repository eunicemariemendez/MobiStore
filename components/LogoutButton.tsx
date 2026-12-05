/*
Name: Rupinder Kaur
Date: December 4, 2026
File: components/LogoutButton.tsx

This component lets a signed-in MobiStore user log out. It accepts a click
on the logout button. It asks Supabase Auth to clear the current browser
session and disables the button while that request is pending. It reloads
the login page on success or shows an error if logout fails.
*/

"use client";

import { createBrowserClient } from "@supabase/ssr";
import { useState } from "react";

export default function LogoutButton() {
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  // Clear the current browser session before returning to login.
  async function handleLogout() {
    setError("");
    setPending(true);

    try {
      const supabase = createBrowserClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
      );

      const { error: logoutError } = await supabase.auth.signOut({
        scope: "local",
      });

      if (logoutError) {
        setError("Could not log out. Please try again.");
        return;
      }

      window.location.assign("/login");
    } catch {
      setError("Could not log out. Please try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div>
      <button
        type="button"
        onClick={handleLogout}
        disabled={pending}
        className="rounded-md border px-4 py-2 disabled:opacity-60"
      >
        {pending ? "Logging out…" : "Log out"}
      </button>
      {error && <p role="alert">{error}</p>}
    </div>
  );
}