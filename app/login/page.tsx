/*
Name: Rupinder Kaur
Date: December 4, 2026
File: app/login/page.tsx

This page lets existing customers and admins log in to MobiStore. It accepts an
email address and password through a form, sends the credentials to Supabase
Auth, stores the session in cookies, and redirects admins to /admin or regular
customers to the storefront.
*/

"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type SubmitEvent } from "react";
import LogoutButton from "@/components/LogoutButton";
import { createSupabaseBrowserClient } from "@/lib/supabaseBrowser";

export default function LoginPage() {
  const router = useRouter();
  const [signedInEmail, setSignedInEmail] = useState<string | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    const supabase = createSupabaseBrowserClient();

    async function checkExistingSession() {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!active || !user) return;
      setSignedInEmail(user.email ?? "your account");

      const { data: admin } = await supabase
        .from("admins")
        .select("user_id")
        .eq("user_id", user.id)
        .maybeSingle();

      if (active) {
        setIsAdmin(Boolean(admin));
      }
    }

    checkExistingSession();
    return () => {
      active = false;
    };
  }, []);

  // Submit the credentials and redirect based on role.
  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();

    const form = event.currentTarget;
    const fields = new FormData(form);

    setError("");
    setIsSubmitting(true);

    try {
      const supabase = createSupabaseBrowserClient();

      const { data, error: signInError } =
        await supabase.auth.signInWithPassword({
          email: String(fields.get("email") ?? "").trim(),
          password: String(fields.get("password") ?? ""),
        });

      if (signInError) {
        setError(signInError.message);
        return;
      }

      form.reset();

      let adminAccess = false;
      if (data.user) {
        const { data: admin } = await supabase
          .from("admins")
          .select("user_id")
          .eq("user_id", data.user.id)
          .maybeSingle();
        adminAccess = Boolean(admin);
      }

      router.push(adminAccess ? "/admin" : "/");
      router.refresh();
    } catch {
      setError("Could not log in. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-4 py-10 sm:py-16">
      <div className="rounded-2xl border border-[#E8DED4] bg-white p-6 shadow-xs sm:p-8">
        <h1 className="mb-2 text-2xl font-bold text-[#2E1F15]">
          Log in to MobiStore
        </h1>
        <p className="mb-6 text-sm text-[#6E5B4E]">
          Sign in with your MobiStore account to continue.
        </p>

        {signedInEmail ? (
          <div className="grid gap-4">
            <p
              role="status"
              className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-800"
            >
              You are logged in as {signedInEmail}.
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <Link
                href="/"
                className="rounded-lg bg-[#7B4B2A] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#633B20]"
              >
                Browse phones
              </Link>
              {isAdmin && (
                <Link
                  href="/admin"
                  className="rounded-lg border border-[#7B4B2A] px-4 py-2 text-sm font-semibold text-[#7B4B2A] transition hover:bg-[#FAF3EC]"
                >
                  Admin dashboard
                </Link>
              )}
              <LogoutButton
                onLoggedOut={() => {
                  setSignedInEmail(null);
                  setIsAdmin(false);
                }}
              />
            </div>
          </div>
        ) : (
          <>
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
                  autoComplete="current-password"
                  required
                  className="rounded-lg border border-[#D9CBBE] bg-white px-3 py-2 text-sm font-normal text-[#2E1F15] focus:border-[#7B4B2A] focus:outline-none"
                />
              </label>

              <button
                type="submit"
                disabled={isSubmitting}
                className="mt-1 rounded-lg bg-[#7B4B2A] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#633B20] disabled:opacity-60"
              >
                {isSubmitting ? "Logging in…" : "Log in"}
              </button>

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
              New to MobiStore?{" "}
              <Link
                href="/signup"
                className="font-semibold text-[#7B4B2A] underline-offset-2 hover:underline"
              >
                Create an account
              </Link>
            </p>
          </>
        )}
      </div>
    </main>
  );
}
