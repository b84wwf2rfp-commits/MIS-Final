"use client";

import Link from "next/link";
import { useGame } from "../game-provider";
import WashingtonMap from "@/components/WashingtonMap";
import { RIVERS, riverState } from "@/lib/game";

const STATUS = {
  locked: { sub: "Hidden in fog · explore for +50 XP", tag: "LOCKED", cls: "st-locked" },
  explored: { sub: "Fog cleared · log a catch to open the feed", tag: "EXPLORED", cls: "st-explored" },
  open: { sub: "Feed open", tag: "FEED OPEN", cls: "st-open" },
};

export default function MapPage() {
  const { progress } = useGame();
  const n = RIVERS.filter((r) => progress.explored[r.id]).length;
  return (
    <>
      <div className="mapwrap">
        <WashingtonMap />
      </div>
      <div className="pad sec">
        <div className="chiprow">
          <span className="pill">
            <span className="dot" style={{ background: "var(--mint)" }} />
            {n} of {RIVERS.length} waters explored
          </span>
        </div>
        {n === 0 && (
          <div className="notice">
            <b>Start your quest.</b> Tap a river and check in when you get there. Each new water clears its fog and earns +50 XP.
          </div>
        )}
        <div className="riverlist">
          {RIVERS.map((r) => {
            const st = STATUS[riverState(progress, r.id)];
            return (
              <Link key={r.id} href={`/river/${r.id}`} className="riverbtn">
                <div style={{ minWidth: 0 }}>
                  <div className="nm">{r.name}</div>
                  <div className="st">{st.sub}</div>
                </div>
                <span className={`badge-st ${st.cls}`}>{st.tag}</span>
              </Link>
            );
          })}
        </div>
      </div>
    </>
  );
}
