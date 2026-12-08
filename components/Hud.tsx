"use client";

import { useGame } from "@/app/game-provider";
import { XP, levelOf } from "@/lib/game";

/** Level badge and XP bar. Remounting on each level-up replays a short CSS pulse. */
export default function Hud() {
  const { progress, levelUpAt } = useGame();
  const lvl = levelOf(progress.xp);
  const into = progress.xp % XP.perLevel;

  return (
    <header key={levelUpAt} className={`hud pad${levelUpAt ? " levelup" : ""}`}>
      <div className="hudrow">
        <div className="lvl" aria-label={`Level ${lvl}`}>
          <small>LVL</small>
          <b>{lvl}</b>
        </div>
        <div className="xpwrap">
          <div className="xptop">
            <span>XP</span>
            <span>
              {into} / {XP.perLevel}
            </span>
          </div>
          <div
            className="xpbar"
            role="progressbar"
            aria-label="XP toward next level"
            aria-valuemin={0}
            aria-valuemax={XP.perLevel}
            aria-valuenow={into}
          >
            <div className="xpfill" style={{ width: `${(into / XP.perLevel) * 100}%` }} />
          </div>
        </div>
      </div>
    </header>
  );
}
