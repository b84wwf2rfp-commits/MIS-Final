"use client";

import Link from "next/link";
import { useState } from "react";
import { useGame } from "../../game-provider";
import PostCard from "@/components/PostCard";
import { CameraIcon } from "@/components/icons";
import { RIVERS, SP } from "@/lib/game";
import { usePosts } from "@/lib/usePosts";

export default function HistoryPage() {
  const { player, postsVersion } = useGame();
  const { posts, failed } = usePosts(player ? { userId: player.id } : null, postsVersion);
  const [filter, setFilter] = useState("all");
  const head = (
    <div className="topbar pad">
      <h1>Catch history</h1>
    </div>
  );

  if (posts === null) {
    return (
      <>
        {head}
        <div className="pad">
          <div className="card">{failed ? "Couldn't load your catches. Check your connection." : "Loading your catches…"}</div>
        </div>
      </>
    );
  }

  const all = posts.filter((p) => SP[p.species]);
  if (!all.length) {
    return (
      <>
        {head}
        <div className="pad stack">
          <div className="card stack">
            <h2 style={{ fontSize: 20 }}>No catches saved yet</h2>
            <p className="muted" style={{ margin: 0 }}>
              Explore a river, log a fish and tap Save catch. Every catch you save shows up here with its photo, conditions and fly.
            </p>
            <Link href="/log" className="btn">
              <CameraIcon /> Log a catch
            </Link>
          </div>
        </div>
      </>
    );
  }

  const rivers = RIVERS.filter((r) => all.some((p) => p.river === r.id));
  const active = filter !== "all" && rivers.some((r) => r.id === filter) ? filter : "all";
  const shown = active === "all" ? all : all.filter((p) => p.river === active);
  const xp = shown.reduce((a, p) => a + (p.xp ?? 0), 0);
  const biggest = shown.reduce((m, p) => Math.max(m, p.length), 0);

  return (
    <>
      {head}
      <div className="pad stack">
        <div className="stats">
          <div className="stat">
            <b>{shown.length}</b>
            <span>catches</span>
          </div>
          <div className="stat">
            <b>{Math.round(biggest)}&quot;</b>
            <span>biggest</span>
          </div>
          <div className="stat">
            <b>{xp.toLocaleString()}</b>
            <span>XP earned</span>
          </div>
        </div>
        {rivers.length > 1 && (
          <div className="filters" role="group" aria-label="Filter by water">
            <button type="button" className={`fchip ${active === "all" ? "on" : ""}`} aria-pressed={active === "all"} onClick={() => setFilter("all")}>
              All waters
            </button>
            {rivers.map((r) => (
              <button key={r.id} type="button" className={`fchip ${active === r.id ? "on" : ""}`} aria-pressed={active === r.id} onClick={() => setFilter(r.id)}>
                {r.short}
              </button>
            ))}
          </div>
        )}
        <div className="stack">
          {shown.map((p) => (
            <PostCard key={p.id} post={p} mine inHistory />
          ))}
        </div>
      </div>
    </>
  );
}
