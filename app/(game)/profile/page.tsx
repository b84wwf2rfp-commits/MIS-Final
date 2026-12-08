"use client";

import Link from "next/link";
import { useGame } from "../../game-provider";
import { FishIcon } from "@/components/icons";
import { RIVERS, SPECIES, XP, levelOf } from "@/lib/game";

function Pips({ n }: { n: number }) {
  const slots = Math.min(Math.max(5, Math.ceil(n / 5) * 5), 20);
  return (
    <div className="pips" aria-hidden="true">
      {Array.from({ length: slots }, (_, i) => (
        <i key={i} className={i < n ? "" : "empty"} />
      ))}
    </div>
  );
}

export default function ProfilePage() {
  const { progress, player, signOut } = useGame();
  const lvl = levelOf(progress.xp);
  const into = progress.xp % XP.perLevel;
  const got = SPECIES.filter((s) => progress.species[s.id]).length;
  const nextRiver = RIVERS.find((r) => !progress.explored[r.id]);

  return (
    <div className="pad sec">
      <div className="card" style={{ display: "flex", alignItems: "center", gap: 16 }}>
        <div className="lvl" style={{ width: 72, height: 72 }}>
          <small>LEVEL</small>
          <b style={{ fontSize: 34, lineHeight: "30px" }}>{lvl}</b>
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          {player?.name && <div className="small muted">{player.name}</div>}
          <h2 style={{ fontSize: 20 }}>{progress.xp.toLocaleString()} XP total</h2>
          <div className="xpbar" style={{ background: "var(--water)" }}>
            <div className="xpfill" style={{ width: `${(into / XP.perLevel) * 100}%` }} />
          </div>
          <div className="small muted" style={{ display: "flex", justifyContent: "space-between", marginTop: 6 }}>
            <span>
              {into} / {XP.perLevel} XP
            </span>
            <span>
              {XP.perLevel - into} to Level {lvl + 1}
            </span>
          </div>
        </div>
      </div>

      <div className="stack">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
          <h3 style={{ fontSize: 18 }}>Species badges</h3>
          <span className="small muted">{got} of 7 · +100 XP each</span>
        </div>
        <div className="bgrid">
          {SPECIES.map((s) => {
            const n = progress.species[s.id] || 0;
            return (
              <div key={s.id} className={`sbadge th ${n ? `${s.id} got` : ""}`}>
                <span className="ic">
                  <FishIcon />
                </span>
                <span>{s.chip}</span>
                <span className="small" style={{ fontWeight: 500 }}>
                  {n ? `×${n}` : "Not yet"}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      <div className="card stack">
        <h3 style={{ fontSize: 18 }}>Big fish badges</h3>
        <div className="bigb">
          <div className="tile" style={{ background: "#B97A12" }}>
            <b>20+</b>
            <span>inches</span>
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <b>20+ inches ×{progress.big20 || 0}</b>
            <div className="small muted">Over 20, under 30</div>
            <Pips n={progress.big20 || 0} />
          </div>
          <b style={{ fontFamily: "var(--display)", color: "#FFC96B" }}>+200</b>
        </div>
        <div className="bigb">
          <div className="tile" style={{ background: "#7C5CF0" }}>
            <b>30+</b>
            <span>inches</span>
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <b>30+ inches ×{progress.big30 || 0}</b>
            <div className="small muted">30 inches and up</div>
            <Pips n={progress.big30 || 0} />
          </div>
          <b style={{ fontFamily: "var(--display)", color: "#FFC96B" }}>+300</b>
        </div>
      </div>

      {nextRiver ? (
        <div className="notice">
          <b>Next up:</b> explore the {nextRiver.short} for +50 XP, clear its fog and open a new feed.
        </div>
      ) : (
        <div className="notice">
          <b>All {RIVERS.length} waters explored.</b> Keep chasing badges.
        </div>
      )}

      <Link href="/history" className="btn ghost">
        See your catch history ({progress.catches || 0})
      </Link>

      <div className="card">
        <h3 style={{ fontSize: 16, marginBottom: 10 }}>How XP works</h3>
        <div className="xprules">
          <span>Explore a new water</span>
          <b>+50</b>
          <span>Catch 20 in or under</span>
          <b>+25</b>
          <span>Catch over 20, under 30</span>
          <b>+200</b>
          <span>Catch 30 in or more</span>
          <b>+300</b>
          <span>First of a species</span>
          <b>+100</b>
          <span className="muted">Bonuses stack. New level every</span>
          <b>500</b>
        </div>
      </div>

      <div className="card stack">
        <h3 style={{ fontSize: 16 }}>Account</h3>
        <div className="small muted">
          Signed in as <span style={{ color: "var(--ink)" }}>{player?.email}</span>
        </div>
        <button type="button" className="btn ghost" onClick={signOut}>
          Sign out
        </button>
      </div>
    </div>
  );
}
