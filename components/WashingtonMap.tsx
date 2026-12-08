"use client";

import { useRouter } from "next/navigation";
import type { KeyboardEvent } from "react";
import { useGame } from "@/app/game-provider";
import { RIVERS, riverState } from "@/lib/game";

const LAND =
  "M108 190 L365 190 L365 412 L277 412 L261 418 L235 426 L205 433 L179 441 L148 436 L125 440 L112 439 L106 420 L100 401 L75 396 L50 393 L48 380 L52 366 L46 352 L49 341 L40 320 L35 293 L24 271 L20 236 L50 238 L78 250 L100 253 L108 262 L106 290 L96 320 L95 332 L102 336 L112 336 L122 318 L127 296 L132 268 L124 250 L116 232 L120 210 Z";

/** Stylized Washington with fog over every water the player hasn't explored. */
export default function WashingtonMap() {
  const { progress } = useGame();
  const router = useRouter();
  const explored = RIVERS.filter((r) => progress.explored[r.id]);
  const open = (id: string) => router.push(`/river/${id}`);
  const onKey = (e: KeyboardEvent, id: string) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      open(id);
    }
  };

  return (
    <svg
      className="map"
      viewBox="0 230 390 290"
      role="img"
      aria-label={`Map of Washington. ${explored.length} of ${RIVERS.length} waters explored; fog covers the rest.`}
    >
      <defs>
        <filter id="soft" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="14" />
        </filter>
        <mask id="fogm">
          <rect x="0" y="0" width="390" height="844" fill="#fff" />
          {explored.map((r) => (
            <circle key={r.id} cx={r.x} cy={r.y} r={r.id === "puget" ? 70 : 62} fill="#000" filter="url(#soft)" />
          ))}
        </mask>
      </defs>
      <rect x="0" y="0" width="390" height="844" fill="#0B2229" />
      <g transform="translate(0 60)">
        <path d={LAND} fill="#1D4D55" stroke="#2D6A73" strokeWidth="2" strokeLinejoin="round" />
        <g fill="none" stroke="#4CC3FF" strokeLinecap="round" strokeLinejoin="round">
          {/* Columbia: down from Canada to the Tri-Cities, then west along the Oregon border */}
          <path
            strokeWidth="4"
            d="M340 190 C330 215,300 245,278 267 C255 280,230 290,218 307 C225 322,240 330,233 342 C240 360,255 375,265 391 C268 405,262 414,261 418 L235 426 L205 433 L179 441 L148 436 L125 440 L112 439 L106 420 L100 401 L75 396 L50 393"
          />
          <path strokeWidth="3" d="M364 398 C345 392,330 380,312 382 C295 384,280 392,265 391" />
          <path strokeWidth="3" d="M70 262 C60 258,48 264,36 270 L26 272" />
          <path strokeWidth="3" d="M169 308 C180 330,195 352,210 367 C230 378,250 385,265 391" />
          <path strokeWidth="3" d="M365 296 C355 292,348 289,335 285 C322 280,312 278,304 272" />
          <path strokeWidth="3" d="M322 440 C334 426,346 414,362 404" />
        </g>
        <g fontFamily="Inter,sans-serif" fontSize="10" letterSpacing="2" fill="#3F6A74" textAnchor="middle">
          <text x="240" y="182">BRITISH COLUMBIA</text>
          <text x="230" y="460">OREGON</text>
          <text x="379" y="300" transform="rotate(90 379 300)">IDAHO</text>
          <text x="13" y="345" transform="rotate(-90 13 345)">PACIFIC</text>
        </g>
      </g>
      <rect x="0" y="0" width="390" height="844" fill="#07161B" opacity="0.88" mask="url(#fogm)" />
      {RIVERS.map((r) => {
        const st = riverState(progress, r.id);
        const unlocked = st !== "locked";
        const gr = r.id === "granderonde";
        return (
          <g
            key={r.id}
            className="marker"
            role="button"
            tabIndex={0}
            aria-label={`${r.name}, ${st === "locked" ? "locked" : st === "explored" ? "explored" : "feed open"}`}
            onClick={() => open(r.id)}
            onKeyDown={(e) => onKey(e, r.id)}
          >
            <circle className="hit" cx={r.x} cy={r.y} r="22" fill="transparent" />
            {unlocked ? (
              <>
                <circle cx={r.x} cy={r.y} r="12" fill="#FFB547" stroke="#fff" strokeWidth="2" />
                <circle cx={r.x} cy={r.y} r="4" fill="#2A1A00" />
              </>
            ) : (
              <>
                <circle cx={r.x} cy={r.y} r="12" fill="#244650" stroke="#6F8F96" strokeWidth="2" />
                <g transform={`translate(${r.x} ${r.y})`} fill="none" stroke="#A9C4C9" strokeWidth="1.6" strokeLinecap="round">
                  <rect x="-4" y="-1" width="8" height="6" rx="1.5" />
                  <path d="M-2.5 -1v-1.5a2.5 2.5 0 0 1 5 0V-1" />
                </g>
              </>
            )}
            {st === "open" && <circle cx={r.x + 10} cy={r.y - 10} r="6" fill="#5EE6B0" stroke="#07161B" strokeWidth="2" />}
            <text
              x={gr ? r.x + 20 : r.x}
              y={r.y + (gr ? 32 : 27)}
              textAnchor={gr ? "end" : "middle"}
              fontFamily="Inter,sans-serif"
              fontSize="12"
              fontWeight={unlocked ? 600 : 500}
              fill={unlocked ? "#F2F7F5" : "#A9C4C9"}
              stroke="#07161B"
              strokeWidth="3"
              paintOrder="stroke"
            >
              {r.short}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
