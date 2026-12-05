/*
Name: Rupinder Kaur
Date: December 4, 2026
File: lib/requireAdmin.ts

This helper checks whether a MobiStore inventory request comes from an admin.
It reads the bearer token from the request and verifies it with Supabase Auth.
It checks the verified user's ID against the admins table. It returns an
error response when authorization fails or null when the request can proceed.
*/

import { supabaseFor } from "@/lib/supabase";

export async function requireAdmin(request: Request): Promise<Response | null> {
  // Verify the caller's identity before checking the role.
  const token = request.headers.get("authorization")?.match(/^Bearer (\S+)$/i)?.[1];

  if (!token) {
    return Response.json({ error: "Log in first." }, { status: 401 });
  }

  const supabase = supabaseFor(request);
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser(token);

  if (authError || !user) {
    return Response.json({ error: "Log in again." }, { status: 401 });
  }

  const { data: admin, error } = await supabase
    .from("admins")
    .select("user_id")
    .eq("user_id", user.id)
    .maybeSingle();

  if (error) {
    return Response.json({ error: "Could not verify admin access." }, { status: 500 });
  }

  if (!admin) {
    return Response.json({ error: "Admin access required." }, { status: 403 });
  }

  return null;
}