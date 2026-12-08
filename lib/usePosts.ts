"use client";

import { useEffect, useState } from "react";
import { supabase } from "./supabase";
import type { Post } from "./game";

/**
 * Catches for one river, or for one player, newest first.
 * Refetches every 20 seconds and whenever `version` changes (after a save).
 * Returns null while the first load is in flight.
 */
export function usePosts(filter: { river?: string; userId?: string } | null, version: number) {
  const [posts, setPosts] = useState<Post[] | null>(null);
  const [failed, setFailed] = useState(false);
  const river = filter?.river;
  const userId = filter?.userId;

  useEffect(() => {
    if (!river && !userId) return;
    let alive = true;
    async function run() {
      let q = supabase.from("posts").select("*").order("created_at", { ascending: false });
      q = river ? q.eq("river", river).limit(60) : q.eq("user_id", userId!).limit(200);
      const { data, error } = await q;
      if (!alive) return;
      if (error) setFailed(true);
      else {
        setFailed(false);
        setPosts((data ?? []) as Post[]);
      }
    }
    run();
    const t = setInterval(run, 20000);
    return () => {
      alive = false;
      clearInterval(t);
    };
  }, [river, userId, version]);

  return { posts, failed };
}
