/*
Name: Rupinder Kaur
Date: December 4, 2026
File: app/login/page.tsx

This page lets existing customers log in to MobiStore. It accepts an email
address and password through a form. It sends the credentials to Supabase
Auth and stores the session in cookies. It displays a success message and
a logout button after sign-in. If sign-in fails, it displays an error.
*/

"use client";

import { createBrowserClient } from "@supabase/ssr";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import LogoutButton from "@/components/LogoutButton";

export default function LoginPage() {
  const [loggedIn, setLoggedIn] = useState(false);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Submit the credentials and update the page with the result.
  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const form = event.currentTarget;
    const fields = new FormData(form);

    setError("");
    setIsSubmitting(true);

    try {
      const supabase = createBrowserClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
      );

      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: String(fields.get("email") ?? "").trim(),
        password: String(fields.get("password") ?? ""),
      });

      if (signInError) {
        setError(signInError.message);
        return;
      }

      form.reset();
      setLoggedIn(true);
    } catch {
      setError("Could not log in. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="mx-auto w-full max-w-md px-4 py-10 sm:py-16">
      <h1 className="mb-6 text-2xl font-bold">Log in to MobiStore</h1>

      {loggedIn ? (
        <div className="grid gap-4">
          <p role="status">You are logged in.</p>
          <LogoutButton />
        </div>
      ) : (
        <>
          <form onSubmit={handleSubmit} className="grid gap-4">
            <label className="grid gap-1">
              Email address
              <input
                name="email"
                type="email"
                autoComplete="email"
                required
                className="rounded-md border border-gray-400 px-3 py-2"
              />
            </label>

            <label className="grid gap-1">
              Password
              <input
                name="password"
                type="password"
                autoComplete="current-password"
                required
                className="rounded-md border border-gray-400 px-3 py-2"
              />
            </label>

            <button
              type="submit"
              disabled={isSubmitting}
              className="rounded-md bg-blue-700 px-4 py-2 font-semibold text-white disabled:opacity-60"
            >
              {isSubmitting ? "Logging in…" : "Log in"}
            </button>

            {error && <p role="alert">{error}</p>}
          </form>

          <Link href="/signup" className="mt-4 inline-block underline">
            Create an account
          </Link>
        </>
      )}
    </main>
  );
}