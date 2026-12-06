/*
Name: Rupinder Kaur
Date: December 4, 2026
File: app/signup/page.tsx

This page lets customers register for MobiStore. It accepts an email address
and password through a form. It sends the form data to the sign-up API and
disables the submit button while the request is pending. It displays a
confirmation or an error based on the result.
*/

"use client";

import Link from "next/link";
import { useState, type SubmitEvent } from "react";

export default function SignupPage() {
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Send the form to the sign-up API and display the result.
  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();

    const form = event.currentTarget;
    const fields = new FormData(form);

    setMessage("");
    setError("");
    setIsSubmitting(true);

    try {
      const response = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: fields.get("email"),
          password: fields.get("password"),
        }),
      });

      const result = await response.json().catch(() => null);

      if (!response.ok) {
        setError(result?.error ?? "Sign-up failed. Please try again.");
        return;
      }

      setMessage(result?.message ?? "Account created. You can now log in.");
      form.reset();
    } catch {
      setError("Could not complete sign-up. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-4 py-10 sm:py-16">
      <div className="rounded-2xl border border-[#E8DED4] bg-white p-6 shadow-xs sm:p-8">
        <h1 className="mb-2 text-2xl font-bold text-[#2E1F15]">
          Create a MobiStore account
        </h1>
        <p className="mb-6 text-sm text-[#6E5B4E]">
          Sign up to access your MobiStore account.
        </p>

        <form onSubmit={handleSubmit} className="grid gap-4">
          <label className="grid gap-1.5 text-sm font-medium text-[#4E3A2C]">
            Email address
            <input
              name="email"
              type="email"
              autoComplete="email"
              required
              className="rounded-lg border border-[#D9CBBE] bg-white px-3 py-2 text-sm font-normal text-[#2E1F15] focus:border-[#7B4B2A] focus:outline-none"
            />
          </label>

          <label className="grid gap-1.5 text-sm font-medium text-[#4E3A2C]">
            Password
            <input
              name="password"
              type="password"
              autoComplete="new-password"
              minLength={8}
              required
              aria-describedby="password-help"
              className="rounded-lg border border-[#D9CBBE] bg-white px-3 py-2 text-sm font-normal text-[#2E1F15] focus:border-[#7B4B2A] focus:outline-none"
            />
            <span id="password-help" className="text-xs font-normal text-[#6E5B4E]">
              Use at least 8 characters.
            </span>
          </label>

          <button
            type="submit"
            disabled={isSubmitting}
            className="mt-1 rounded-lg bg-[#7B4B2A] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#633B20] disabled:opacity-60"
          >
            {isSubmitting ? "Creating account…" : "Sign up"}
          </button>

          {message && (
            <p
              role="status"
              className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-800"
            >
              {message}
            </p>
          )}
          {error && (
            <p
              role="alert"
              className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700"
            >
              {error}
            </p>
          )}
        </form>

        <p className="mt-6 text-center text-sm text-[#6E5B4E]">
          Already have an account?{" "}
          <Link
            href="/login"
            className="font-semibold text-[#7B4B2A] underline-offset-2 hover:underline"
          >
            Log in
          </Link>
        </p>
      </div>
    </main>
  );
}
