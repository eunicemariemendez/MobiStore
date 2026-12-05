/*
Name: Rupinder Kaur
Date: December 4, 2026
File: app/admin/page.tsx

This page displays the MobiStore inventory dashboard for administrators.
It reads the session cookies from the incoming request and verifies the
signed-in user with Supabase Auth. It looks up the user's ID in the admins
table before requesting the phone inventory. Signed-out visitors are sent
to login, and signed-in users without admin access see an access message.
Verified admins see the phone list and can use its Delete button.
*/

import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import AdminPhoneList from "@/components/AdminPhoneList";
import LogoutButton from "@/components/LogoutButton";

export default function AdminPage() {
  return (
    <Suspense
      fallback={
        <p className="mx-auto max-w-lg px-4 py-10">Checking access…</p>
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
      <main className="mx-auto grid max-w-lg gap-4 px-4 py-10">
        <h1 className="text-2xl font-bold">Unable to check admin access</h1>
        <p role="alert">Please refresh the page and try again.</p>
        <LogoutButton />
      </main>
    );
  }

  if (!admin) {
    return (
      <main className="mx-auto grid max-w-lg gap-4 px-4 py-10">
        <h1 className="text-2xl font-bold">Admin access required</h1>
        <p>This page is available to MobiStore administrators.</p>
        <LogoutButton />
      </main>
    );
  }

  // Load the inventory after confirming that the user is an admin.
  const { data: phones, error: phonesError } = await supabase
    .from("phones")
    .select("*")
    .order("name");

  return (
    <main className="mx-auto grid max-w-5xl gap-6 px-4 py-10">
      <h1 className="text-2xl font-bold">MobiStore Admin Dashboard</h1>
      <LogoutButton />

      {phonesError ? (
        <p role="alert">Could not load the phone inventory.</p>
      ) : (
        <AdminPhoneList phones={phones ?? []} />
      )}
    </main>
  );
}