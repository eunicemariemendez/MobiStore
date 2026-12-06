/*
Name: Rupinder Kaur
Date: December 4, 2026
File: app/admin/page.tsx

This page displays the MobiStore inventory dashboard for administrators.
It reads the session cookies from the incoming request and verifies the
signed-in user with Supabase Auth. It looks up the user's ID in the admins
table before requesting the phone inventory. Signed-out visitors are sent
to login, and signed-in users without admin access see an access message.
Verified admins see the phone list and can add, edit, load, and delete phones.
*/

import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import AdminPhoneList from "@/components/AdminPhoneList";
import LogoutButton from "@/components/LogoutButton";

export default function AdminPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto w-full max-w-6xl px-4 py-12 text-sm text-[#6E5B4E]">
          Checking access…
        </div>
      }
    >
      <AdminContent />
    </Suspense>
  );
}

async function AdminContent() {
  // Wait for the incoming request before checking the Supabase session.
  await connection();
  const cookieStore = await cookies();

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll: () => cookieStore.getAll(),
      },
    },
  );

  // Verify the user's identity and check their admin membership.
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect("/login");
  }

  const { data: admin, error: adminError } = await supabase
    .from("admins")
    .select("user_id")
    .eq("user_id", user.id)
    .maybeSingle();

  if (adminError) {
    return (
      <main className="mx-auto w-full max-w-lg px-4 py-12">
        <div className="grid gap-4 rounded-2xl border border-[#E8DED4] bg-white p-6 shadow-xs">
          <h1 className="text-2xl font-bold text-[#2E1F15]">
            Unable to check admin access
          </h1>
          <p role="alert" className="text-sm text-red-700">
            Please refresh the page and try again.
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/"
              className="rounded-lg bg-[#7B4B2A] px-4 py-2 text-sm font-semibold text-white hover:bg-[#633B20]"
            >
              Back to store
            </Link>
            <LogoutButton />
          </div>
        </div>
      </main>
    );
  }

  if (!admin) {
    return (
      <main className="mx-auto w-full max-w-lg px-4 py-12">
        <div className="grid gap-4 rounded-2xl border border-[#E8DED4] bg-white p-6 shadow-xs">
          <h1 className="text-2xl font-bold text-[#2E1F15]">
            Admin access required
          </h1>
          <p className="text-sm text-[#6E5B4E]">
            This page is available to MobiStore administrators only.
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/"
              className="rounded-lg bg-[#7B4B2A] px-4 py-2 text-sm font-semibold text-white hover:bg-[#633B20]"
            >
              Browse phones
            </Link>
            <LogoutButton />
          </div>
        </div>
      </main>
    );
  }

  // Load the inventory after confirming that the user is an admin.
  const { data: phones, error: phonesError } = await supabase
    .from("phones")
    .select("*")
    .order("name");

  return (
    <main className="mx-auto grid w-full max-w-6xl gap-6 px-4 py-8 sm:px-6 sm:py-10">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E8DED4] pb-5">
        <div>
          <h1 className="text-2xl font-bold text-[#2E1F15] sm:text-3xl">
            MobiStore Admin Dashboard
          </h1>
          <p className="mt-1 text-sm text-[#6E5B4E]">
            Signed in as {user.email}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Link
            href="/"
            className="rounded-lg border border-[#D9CBBE] bg-white px-4 py-2 text-sm font-semibold text-[#2E1F15] transition hover:bg-[#F5EFE8]"
          >
            View storefront
          </Link>
          <LogoutButton />
        </div>
      </div>

      {phonesError ? (
        <p
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          Could not load the phone inventory.
        </p>
      ) : (
        <AdminPhoneList phones={phones ?? []} />
      )}
    </main>
  );
}
