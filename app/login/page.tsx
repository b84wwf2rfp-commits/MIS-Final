"use client";

import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { useRouter } from "next/navigation";
import { useGame } from "../game-provider";
import { authMessage, supabase } from "@/lib/supabase";
import { FishIcon } from "@/components/icons";

export default function LoginPage() {
  const { status } = useGame();
  const router = useRouter();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const up = mode === "signup";

  useEffect(() => {
    if (status === "ready") router.replace("/");
  }, [status, router]);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (busy) return;
    const cleanEmail = email.trim();
    const cleanName = name.trim().slice(0, 24);
    if (up && !cleanName) return setError("Add an angler name. It's shown on your posts.");
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(cleanEmail)) return setError("Enter a valid email address.");
    if (password.length < 6) return setError("Use a password with at least 6 characters.");
    setBusy(true);
    setError("");
    try {
      if (up) {
        const { data, error } = await supabase.auth.signUp({
          email: cleanEmail,
          password,
          options: { data: { angler: cleanName } },
        });
        if (error) throw error;
        if (!data.session) {
          setMode("signin");
          throw { code: "confirm_required" };
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email: cleanEmail, password });
        if (error) throw error;
      }
      // The game provider hears the sign-in and the effect above moves to the map.
    } catch (err) {
      setError(authMessage(err));
      setBusy(false);
    }
  }

  return (
    <div className="app">
      <div className="pad authwrap th">
        <div className="brand">
          <span className="mark">
            <FishIcon size={40} />
          </span>
          <h1>Fly Fishing Quest</h1>
          <p className="muted" style={{ margin: 0 }}>
            Explore Washington&apos;s rivers, log your catches and level up.
          </p>
        </div>
        <div className="card stack">
          <div className="tabs" role="group" aria-label="Account">
            <button type="button" className={up ? "" : "on"} aria-pressed={!up} onClick={() => { setMode("signin"); setError(""); }}>
              Sign in
            </button>
            <button type="button" className={up ? "on" : ""} aria-pressed={up} onClick={() => { setMode("signup"); setError(""); }}>
              Create account
            </button>
          </div>
          <form className="stack" noValidate onSubmit={submit}>
            {up && (
              <div className="field">
                <label htmlFor="authName">Angler name</label>
                <input
                  className="txt"
                  id="authName"
                  maxLength={24}
                  autoComplete="nickname"
                  placeholder="Shown on your posts"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
            )}
            <div className="field">
              <label htmlFor="authEmail">Email</label>
              <input
                className="txt"
                id="authEmail"
                type="email"
                inputMode="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="authPass">Password</label>
              <input
                className="txt"
                id="authPass"
                type="password"
                autoComplete={up ? "new-password" : "current-password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              {up && <span className="small muted">At least 6 characters.</span>}
            </div>
            {error && (
              <div className="autherr" role="alert">
                {error}
              </div>
            )}
            <button type="submit" className="btn" disabled={busy}>
              {busy ? (up ? "Creating account…" : "Signing in…") : up ? "Create account" : "Sign in"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
