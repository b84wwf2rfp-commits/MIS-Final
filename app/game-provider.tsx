"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";
import { supabase } from "@/lib/supabase";
import {
  RIVER,
  SP,
  blankProgress,
  levelOf,
  scoreCatch,
  XP,
  type Progress,
  type RiverId,
  type SpeciesId,
} from "@/lib/game";

type Player = { id: string; email: string; name: string };

export type NewCatch = {
  river: RiverId;
  species: SpeciesId;
  length: number;
  sun: number;
  weather: number;
  temp: number;
  fly: string;
  photo: string;
  angler: string;
};

type Toast = { id: number; lines: { text: string; xp?: number }[] };

type Game = {
  status: "loading" | "signedOut" | "ready";
  player: Player | null;
  progress: Progress;
  /** Changes whenever the player levels up, so the HUD can replay its animation. */
  levelUpAt: number;
  /** Bumped after each saved catch so feeds and history refetch. */
  postsVersion: number;
  toast: Toast | null;
  explore: (river: RiverId) => Promise<void>;
  saveCatch: (c: NewCatch) => Promise<{ ok: true } | { ok: false; error: string }>;
  setAnglerName: (name: string) => Promise<void>;
  signOut: () => Promise<void>;
};

const GameContext = createContext<Game | null>(null);

export function useGame(): Game {
  const g = useContext(GameContext);
  if (!g) throw new Error("useGame must be used inside <GameProvider>");
  return g;
}

export function GameProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<Game["status"]>("loading");
  const [player, setPlayer] = useState<Player | null>(null);
  const [progress, setProgress] = useState<Progress>(blankProgress);
  const [levelUpAt, setLevelUpAt] = useState(0);
  const [postsVersion, setPostsVersion] = useState(0);
  const [toast, setToast] = useState<Toast | null>(null);
  const progRef = useRef(progress);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showToast = useCallback((lines: Toast["lines"]) => {
    setToast({ id: Date.now(), lines });
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 4500);
  }, []);

  // Sign-in state: restore the saved session, then follow sign-ins and sign-outs.
  useEffect(() => {
    let cancelled = false;
    async function load(user: { id: string; email?: string; user_metadata?: Record<string, unknown> } | null) {
      if (!user) {
        progRef.current = blankProgress();
        setProgress(progRef.current);
        setPlayer(null);
        setStatus("signedOut");
        return;
      }
      setPlayer({
        id: user.id,
        email: user.email ?? "",
        name: String(user.user_metadata?.angler ?? "").slice(0, 24),
      });
      const { data, error } = await supabase.from("profiles").select("progress").eq("id", user.id).maybeSingle();
      if (cancelled) return;
      const saved = !error && data?.progress ? (data.progress as Partial<Progress>) : null;
      progRef.current = { ...blankProgress(), ...(saved ?? {}) };
      setProgress(progRef.current);
      setStatus("ready");
      if (error) showToast([{ text: "Couldn't load your saved progress. Check your connection." }]);
    }
    supabase.auth.getSession().then(({ data }) => load(data.session?.user ?? null));
    const { data: sub } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "SIGNED_IN" || event === "SIGNED_OUT") load(session?.user ?? null);
    });
    return () => {
      cancelled = true;
      sub.subscription.unsubscribe();
    };
  }, [showToast]);

  const commit = useCallback(
    async (next: Progress) => {
      const before = levelOf(progRef.current.xp);
      progRef.current = next;
      setProgress(next);
      if (levelOf(next.xp) > before) setLevelUpAt(Date.now());
      if (!player) return;
      const { error } = await supabase
        .from("profiles")
        .upsert({ id: player.id, progress: next, updated_at: new Date().toISOString() });
      if (error) showToast([{ text: "Couldn't save your progress. Check your connection and try again." }]);
    },
    [player, showToast],
  );

  const explore = useCallback(
    async (river: RiverId) => {
      const p = progRef.current;
      if (p.explored[river]) return;
      const before = levelOf(p.xp);
      const next = { ...p, xp: p.xp + XP.explore, explored: { ...p.explored, [river]: { at: Date.now(), how: "checkin" } } };
      await commit(next);
      const lines: Toast["lines"] = [{ text: `${RIVER[river].short} explored`, xp: XP.explore }];
      if (levelOf(next.xp) > before) lines.push({ text: `Level ${levelOf(next.xp)}!` });
      showToast(lines);
    },
    [commit, showToast],
  );

  const saveCatch = useCallback<Game["saveCatch"]>(
    async (c) => {
      const p = progRef.current;
      if (!p.explored[c.river]) return { ok: false, error: "Explore this water before logging a catch." };
      if (!SP[c.species]) return { ok: false, error: "Pick the species you caught to certify the catch." };
      const score = scoreCatch(p, c.species, c.length);
      const { error } = await supabase.from("posts").insert({
        river: c.river,
        species: c.species,
        length: Math.round(c.length),
        sun: Math.round(c.sun),
        weather: Math.round(c.weather),
        temp: Math.round(c.temp),
        fly: c.fly.slice(0, 40),
        photo: c.photo,
        angler: c.angler.slice(0, 24),
        xp: score.total,
        created_at: Date.now(),
      });
      if (error) {
        // 23514 = a database check rule refused the row (e.g. the river list in Supabase is out of date).
        const msg =
          error.code === "23514"
            ? `The database doesn't accept catches from the ${RIVER[c.river]?.short ?? "this water"} yet. Update the river list in Supabase (see supabase.sql).`
            : "Couldn't save your catch. Check your connection and try again.";
        return { ok: false, error: msg };
      }
      const before = levelOf(p.xp);
      const firstOpen = !p.posted[c.river];
      const next: Progress = {
        ...p,
        xp: p.xp + score.total,
        catches: (p.catches || 0) + 1,
        species: { ...p.species, [c.species]: (p.species[c.species] || 0) + 1 },
        big20: (p.big20 || 0) + (score.tier === "20" ? 1 : 0),
        big30: (p.big30 || 0) + (score.tier === "30" ? 1 : 0),
        posted: { ...p.posted, [c.river]: true },
      };
      await commit(next);
      setPostsVersion((v) => v + 1);
      const lines: Toast["lines"] = score.lines.map(([text, xp]) => ({ text, xp }));
      if (levelOf(next.xp) > before) lines.push({ text: `Level ${levelOf(next.xp)}!` });
      if (firstOpen) lines.push({ text: "Feed unlocked" });
      lines.push({ text: "Saved to history" });
      showToast(lines);
      return { ok: true };
    },
    [commit, showToast],
  );

  const setAnglerName = useCallback(
    async (name: string) => {
      const { error } = await supabase.auth.updateUser({ data: { angler: name } });
      if (!error) setPlayer((pl) => (pl ? { ...pl, name } : pl));
    },
    [],
  );

  const signOut = useCallback(async () => {
    await supabase.auth.signOut();
  }, []);

  const value = useMemo<Game>(
    () => ({ status, player, progress, levelUpAt, postsVersion, toast, explore, saveCatch, setAnglerName, signOut }),
    [status, player, progress, levelUpAt, postsVersion, toast, explore, saveCatch, setAnglerName, signOut],
  );

  return <GameContext.Provider value={value}>{children}</GameContext.Provider>;
}
