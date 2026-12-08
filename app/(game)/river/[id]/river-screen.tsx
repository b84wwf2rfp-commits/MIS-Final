"use client";

import Link from "next/link";
import { useState } from "react";
import { useGame } from "@/app/game-provider";
import PostCard from "@/components/PostCard";
import { BackIcon, CameraIcon, LockIcon } from "@/components/icons";
import { RIVER, SPECIES, SP, riverState, type RiverId } from "@/lib/game";
import { usePosts } from "@/lib/usePosts";

const PILL = {
  locked: <span className="badge-st st-locked">LOCKED</span>,
  explored: <span className="badge-st st-explored">EXPLORED</span>,
  open: <span className="badge-st st-open">UNLOCKED</span>,
};

const Wave = () => (
  <svg className="wave" viewBox="0 0 358 140" preserveAspectRatio="none" aria-hidden="true">
    <path d="M-10 100 C60 60,110 120,180 70 C240 30,300 80,370 30" fill="none" stroke="#4CC3FF" strokeWidth="5" strokeLinecap="round" opacity="0.5" />
  </svg>
);

export default function RiverScreen({ id }: { id: string }) {
  const { progress, player, postsVersion, explore } = useGame();
  const [confirming, setConfirming] = useState(false);
  const [filter, setFilter] = useState("all");
  const r = RIVER[id];
  const st = riverState(progress, id);
  const { posts, failed } = usePosts(st === "open" ? { river: id } : null, postsVersion);

  const head = (
    <div className="topbar pad">
      <Link href="/" className="iconbtn" aria-label="Back to map">
        <BackIcon />
      </Link>
      <h1>{r.name}</h1>
      {PILL[st]}
    </div>
  );

  if (st !== "open") {
    const explored = st === "explored";
    return (
      <>
        {head}
        <div className="pad stack">
          <div className="hero">
            <Wave />
            {!explored && <div className="veil" />}
            <div className="msg">
              {explored ? (
                <span style={{ color: "var(--mint)" }}>Fog cleared</span>
              ) : (
                <>
                  <span className="iconbtn" style={{ width: 56, height: 56 }}>
                    <LockIcon />
                  </span>
                  Hidden in the fog
                </>
              )}
            </div>
          </div>
          <p style={{ margin: 0, color: "#D5E4E7" }}>
            Other anglers&apos; catches on this water stay hidden until you explore it and log a fish of your own.
          </p>
          <div className="steps">
            <div className={`step ${explored ? "done" : "next"}`}>
              <span className="n">{explored ? "✓" : "1"}</span>Check in at the river
              <span className="muted small" style={{ marginLeft: "auto" }}>
                +50 XP
              </span>
            </div>
            <div className={`step ${explored ? "next" : ""}`}>
              <span className="n">2</span>Log a catch to open the feed
            </div>
          </div>
          {explored ? (
            <Link href={`/log?river=${id}`} className="btn">
              <CameraIcon /> Log a catch here
            </Link>
          ) : confirming ? (
            <div className="card stack">
              <b>Are you at the {r.name} right now?</b>
              <button
                type="button"
                className="btn"
                onClick={async () => {
                  await explore(id as RiverId);
                  setConfirming(false);
                }}
              >
                Yes, I&apos;m here
              </button>
              <button type="button" className="btn ghost" onClick={() => setConfirming(false)}>
                Not yet
              </button>
            </div>
          ) : (
            <button type="button" className="btn" onClick={() => setConfirming(true)}>
              Check in at this river
            </button>
          )}
          <div className="ghostfeed" aria-hidden="true">
            <div />
            <div />
          </div>
        </div>
      </>
    );
  }

  if (posts === null) {
    return (
      <>
        {head}
        <div className="pad">
          <div className="card">{failed ? "Couldn't load catches. Check your connection." : "Loading catches…"}</div>
        </div>
      </>
    );
  }

  const valid = posts.filter((p) => SP[p.species]);
  const shown = filter === "all" ? valid : valid.filter((p) => p.species === filter);
  const yours = valid.filter((p) => p.user_id === player?.id).length;
  const seen = new Set(valid.map((p) => p.species)).size;

  return (
    <>
      {head}
      <div className="pad stack">
        <div className="stats">
          <div className="stat">
            <b>{valid.length}</b>
            <span>catches logged</span>
          </div>
          <div className="stat">
            <b>{seen}</b>
            <span>species seen</span>
          </div>
          <div className="stat">
            <b>{yours}</b>
            <span>yours</span>
          </div>
        </div>
        <div className="filters" role="group" aria-label="Filter by species">
          <button type="button" className={`fchip ${filter === "all" ? "on" : ""}`} aria-pressed={filter === "all"} onClick={() => setFilter("all")}>
            All
          </button>
          {SPECIES.map((s) => (
            <button
              key={s.id}
              type="button"
              className={`fchip ${filter === s.id ? "on" : ""}`}
              aria-pressed={filter === s.id}
              onClick={() => setFilter(s.id)}
            >
              <span className="dot" style={{ background: s.color }} />
              {s.chip}
            </button>
          ))}
        </div>
        <div className="stack">
          {shown.length ? (
            shown.map((p) => <PostCard key={p.id} post={p} mine={p.user_id === player?.id} />)
          ) : (
            <div className="card muted">No {filter === "all" ? "" : `${SP[filter].chip} `}catches here yet.</div>
          )}
        </div>
        <Link href={`/log?river=${id}`} className="btn">
          <CameraIcon /> Log a catch here
        </Link>
      </div>
    </>
  );
}
