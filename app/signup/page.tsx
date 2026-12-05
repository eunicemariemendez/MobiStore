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

import { useState, type FormEvent } from "react";

export default function SignupPage() {
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Send the form to the sign-up API and display the result.
  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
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

      const result = await response.json();

      if (!response.ok) {
        setError(result.error ?? "Sign-up failed. Please try again.");
        return;
      }

      setMessage(result.message);
      form.reset();
    } catch {
      setError("Could not complete sign-up. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="mx-auto w-full max-w-md px-4 py-10 sm:py-16">
      <h1 className="mb-6 text-2xl font-bold">Create a MobiStore account</h1>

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
            autoComplete="new-password"
            minLength={8}
            required
            aria-describedby="password-help"
            className="rounded-md border border-gray-400 px-3 py-2"
          />
          <span id="password-help" className="text-sm">
            Use at least 8 characters.
          </span>
        </label>

        <button
          type="submit"
          disabled={isSubmitting}
          className="rounded-md bg-blue-700 px-4 py-2 font-semibold text-white disabled:opacity-60"
        >
          {isSubmitting ? "Creating account…" : "Sign up"}
        </button>

        {message && <p role="status">{message}</p>}
        {error && <p role="alert">{error}</p>}
      </form>
    </main>
  );
}