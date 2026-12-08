import { createClient } from "@supabase/supabase-js";

// The publishable key is meant to be public: row level security in supabase.sql
// decides what each signed-in player can read and write.
// Set NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY to point at another project.
const url = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://tgeitzyhwpiwvcjqoapn.supabase.co";
const key =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || "sb_publishable_jQU-i7g3uCjilh1zQ7aMgw_EewodkIJ";

export const supabase = createClient(url, key);

/** Turn a Supabase auth error into a message a player can act on. */
export function authMessage(e: unknown): string {
  const err = e as { code?: string; message?: string; name?: string } | null;
  const c = err?.code ?? "";
  const m = err?.message ?? "";
  if (c === "confirm_required")
    return "Your account was created, but Supabase is still set to require email confirmation. In Supabase, open Authentication, then Sign In / Providers, then Email, turn off Confirm email, and sign in again.";
  if (c === "invalid_credentials" || /invalid login/i.test(m))
    return "That email and password don't match an account. Check them, or create an account.";
  if (c === "user_already_exists" || c === "email_exists" || /already registered/i.test(m))
    return "An account with that email already exists. Sign in instead.";
  if (c === "email_not_confirmed")
    return "This email hasn't been confirmed. Turn off Confirm email in Supabase, or confirm it from your inbox, then sign in.";
  if (c === "weak_password") return "Use a password with at least 6 characters.";
  if (/fetch|network/i.test(m)) return "Couldn't reach the server. Check your internet connection and try again.";
  return m || "Something went wrong. Try again.";
}
