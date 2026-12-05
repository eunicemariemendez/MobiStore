/*
Name: Rupinder Kaur
Date: December 4, 2026
File: app/api/auth/signup/route.ts

This route registers customers for MobiStore. It receives an email address
and password as JSON. It validates the inputs before sending them to
Supabase Auth. It uses a separate Supabase client for each request so
registration does not store a session on the shared server client.
It returns a JSON message for the sign-up page to display.
*/

import { createClient } from "@supabase/supabase-js";
import { z } from "zod";

const signupSchema = z.object({
  email: z.email().trim(),
  password: z.string().min(8),
});

export async function POST(request: Request) {
  // Validate the information submitted by the sign-up form.
  const body: unknown = await request.json().catch(() => null);
  const result = signupSchema.safeParse(body);

  if (!result.success) {
    return Response.json(
      { error: "Enter a valid email and a password of at least 8 characters." },
      { status: 400 },
    );
  }

  // Register the customer in Supabase Auth.
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    { auth: { persistSession: false, autoRefreshToken: false } },
  );

  const { data, error } = await supabase.auth.signUp(result.data);

  if (error) {
    return Response.json(
      { error: "Sign-up could not be completed. Please try again." },
      { status: error.status === 429 ? 429 : 400 },
    );
  }

  return Response.json(
    {
      message: data.session
        ? "You can now log in."
        : "Check your email for a confirmation link before logging in.",
    },
    { status: 201 },
  );
}