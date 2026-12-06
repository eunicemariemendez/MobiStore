/*
Name: Rupinder Kaur
Date: December 4, 2026
File: components/LogoutButton.tsx

This component lets a signed-in MobiStore user log out. It accepts a click
on the logout button. It asks Supabase Auth to clear the current browser
session and disables the button while that request is pending. It navigates
to the login page on success or shows an error if logout fails.
*/

"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { createSupabaseBrowserClient } from "@/lib/supabaseBrowser";

interface LogoutButtonProps {
  className?: string;
  onLoggedOut?: () => void;
}

export default function LogoutButton({
  className,
  onLoggedOut,
}: LogoutButtonProps) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  // Clear the current browser session before returning to login.
  async function handleLogout() {
    setError("");
    setPending(true);

    try {
      const supabase = createSupabaseBrowserClient();

      const { error: logoutError } = await supabase.auth.signOut({
        scope: "local",
      });

      if (logoutError) {
        setError("Could not log out. Please try again.");
        return;
      }

      onLoggedOut?.();
      router.push("/login");
      router.refresh();
    } catch {
      setError("Could not log out. Please try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="inline-flex flex-col items-start gap-1">
      <button
        type="button"
        onClick={handleLogout}
        disabled={pending}
        className={
          className ??
          "rounded-lg border border-[#D9CBBE] bg-white px-4 py-2 text-sm font-semibold text-[#2E1F15] transition hover:bg-[#F5EFE8] disabled:opacity-60"
        }
      >
        {pending ? "Logging out…" : "Log out"}
      </button>
      {error && (
        <p role="alert" className="text-xs text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}
