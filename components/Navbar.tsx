/*
Name: Adrian Lexter Paule
Date: December 5, 2026
File: components/Navbar.tsx

This responsive navigation bar appears at the top of every MobiStore page.
It checks the current Supabase Auth session and admin table to show Login
and Sign up links to signed-out visitors, a Logout button to signed-in
users, and an Admin link visible only to verified administrators.
*/

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import LogoutButton from "@/components/LogoutButton";
import { createSupabaseBrowserClient } from "@/lib/supabaseBrowser";

export default function Navbar() {
  const pathname = usePathname();
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [authLoaded, setAuthLoaded] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    let active = true;
    const supabase = createSupabaseBrowserClient();

    async function loadSession() {
      try {
        const {
          data: { user },
        } = await supabase.auth.getUser();

        if (!active) return;

        if (!user) {
          setUserEmail(null);
          setIsAdmin(false);
          setAuthLoaded(true);
          return;
        }

        setUserEmail(user.email ?? "Signed in");

        const { data: admin } = await supabase
          .from("admins")
          .select("user_id")
          .eq("user_id", user.id)
          .maybeSingle();

        if (active) {
          setIsAdmin(Boolean(admin));
          setAuthLoaded(true);
        }
      } catch {
        if (active) {
          setUserEmail(null);
          setIsAdmin(false);
          setAuthLoaded(true);
        }
      }
    }

    loadSession();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(() => {
      loadSession();
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [pathname]);

  function closeMenu() {
    setMenuOpen(false);
  }

  return (
    <header className="sticky top-0 z-30 border-b border-[#E8DED4] bg-white/95 backdrop-blur-xs">
      <nav
        aria-label="Primary navigation"
        className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6"
      >
        <div className="flex items-center gap-6">
          <Link
            href="/"
            onClick={closeMenu}
            className="flex items-center gap-2 text-lg font-bold tracking-tight text-[#2E1F15]"
          >
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#7B4B2A] text-sm font-bold text-white">
              M
            </span>
            <span>MobiStore</span>
          </Link>

          <div className="hidden items-center gap-1 sm:flex">
            <Link
              href="/"
              className={`rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                pathname === "/"
                  ? "bg-[#F5EFE8] text-[#7B4B2A]"
                  : "text-[#4E3A2C] hover:bg-[#F5EFE8]"
              }`}
            >
              Phones
            </Link>
            {isAdmin && (
              <Link
                href="/admin"
                className={`rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                  pathname.startsWith("/admin")
                    ? "bg-[#F5EFE8] text-[#7B4B2A]"
                    : "text-[#4E3A2C] hover:bg-[#F5EFE8]"
                }`}
              >
                Admin
              </Link>
            )}
          </div>
        </div>

        {/* Desktop auth controls */}
        <div className="hidden items-center gap-3 sm:flex">
          {!authLoaded ? (
            <span className="text-xs text-[#8C7665]">Checking account…</span>
          ) : userEmail ? (
            <>
              <span className="hidden max-w-48 truncate text-xs text-[#6E5B4E] md:inline">
                {userEmail}
              </span>
              <LogoutButton
                onLoggedOut={() => {
                  setUserEmail(null);
                  setIsAdmin(false);
                  closeMenu();
                }}
              />
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="rounded-lg border border-[#D9CBBE] bg-white px-3.5 py-1.5 text-sm font-semibold text-[#2E1F15] transition hover:bg-[#F5EFE8]"
              >
                Log in
              </Link>
              <Link
                href="/signup"
                className="rounded-lg bg-[#7B4B2A] px-3.5 py-1.5 text-sm font-semibold text-white transition hover:bg-[#633B20]"
              >
                Sign up
              </Link>
            </>
          )}
        </div>

        {/* Mobile menu button */}
        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-expanded={menuOpen}
          aria-label="Toggle navigation menu"
          className="inline-flex items-center justify-center rounded-lg border border-[#D9CBBE] p-2 text-[#2E1F15] transition hover:bg-[#F5EFE8] sm:hidden"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            className="h-5 w-5"
            aria-hidden="true"
          >
            {menuOpen ? (
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M6 6l12 12M6 18L18 6"
              />
            ) : (
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M4 7h16M4 12h16M4 17h16"
              />
            )}
          </svg>
        </button>
      </nav>

      {/* Mobile menu dropdown */}
      {menuOpen && (
        <div className="border-t border-[#E8DED4] bg-white px-4 py-4 sm:hidden">
          <div className="grid gap-2">
            <Link
              href="/"
              onClick={closeMenu}
              className={`rounded-lg px-3 py-2 text-sm font-medium ${
                pathname === "/"
                  ? "bg-[#F5EFE8] text-[#7B4B2A]"
                  : "text-[#2E1F15] hover:bg-[#F5EFE8]"
              }`}
            >
              Phones
            </Link>
            {isAdmin && (
              <Link
                href="/admin"
                onClick={closeMenu}
                className={`rounded-lg px-3 py-2 text-sm font-medium ${
                  pathname.startsWith("/admin")
                    ? "bg-[#F5EFE8] text-[#7B4B2A]"
                    : "text-[#2E1F15] hover:bg-[#F5EFE8]"
                }`}
              >
                Admin Dashboard
              </Link>
            )}

            <div className="mt-2 border-t border-[#E8DED4] pt-3">
              {!authLoaded ? (
                <span className="text-xs text-[#8C7665]">
                  Checking account…
                </span>
              ) : userEmail ? (
                <div className="grid gap-2">
                  <p className="truncate text-xs text-[#6E5B4E]">{userEmail}</p>
                  <LogoutButton
                    onLoggedOut={() => {
                      setUserEmail(null);
                      setIsAdmin(false);
                      closeMenu();
                    }}
                  />
                </div>
              ) : (
                <div className="flex flex-wrap gap-2">
                  <Link
                    href="/login"
                    onClick={closeMenu}
                    className="flex-1 rounded-lg border border-[#D9CBBE] bg-white px-4 py-2 text-center text-sm font-semibold text-[#2E1F15]"
                  >
                    Log in
                  </Link>
                  <Link
                    href="/signup"
                    onClick={closeMenu}
                    className="flex-1 rounded-lg bg-[#7B4B2A] px-4 py-2 text-center text-sm font-semibold text-white"
                  >
                    Sign up
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
