/*
Name: Adrian Lexter Paule
Date: December 5, 2026
File: lib/supabaseBrowser.ts

This helper creates a browser-side Supabase client backed by cookies via
@supabase/ssr. It is shared by the navigation bar, login page, logout button,
and admin forms so every client component reads the same active auth session.
*/

import { createBrowserClient } from "@supabase/ssr";

export function createSupabaseBrowserClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
  );
}
