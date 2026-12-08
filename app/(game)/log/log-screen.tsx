"use client";

import Link from "next/link";
import { useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useGame } from "@/app/game-provider";
import { BackIcon, CameraIcon } from "@/components/icons";
import {
  FLIES,
  RIVER,
  RIVERS,
  SPECIES,
  WEATHER,
  compressPhoto,
  lengthTier,
  scoreCatch,
  sunLabel,
  type RiverId,
  type SpeciesId,
} from "@/lib/game";

// Fixed spot pattern drawn over the species skin while there's no photo.
const SPOTS: [number, number, number, number][] = [
  [18, 22, 3, 1], [40, 64, 2.5, 2], [52, 30, 3.5, 4], [74, 74, 3, 1], [92, 18, 2.5, 3], [110, 50, 4, 2], [128, 80, 3, 1],
  [146, 26, 3.5, 4], [160, 62, 2.5, 3], [178, 14, 3, 1], [196, 48, 4, 2], [214, 78, 3, 1], [232, 30, 3.5, 4], [250, 60, 2.5, 3],
  [268, 18, 3, 1], [284, 52, 4, 2], [302, 82, 3, 1], [318, 28, 3.5, 4], [334, 64, 2.5, 3], [346, 16, 3, 1],
];

function FishSkin() {
  return (
    <svg viewBox="0 0 358 150" preserveAspectRatio="none" aria-hidden="true">
      <path d="M0 80 C90 64,180 96,358 72" fill="none" style={{ stroke: "var(--stripe)" }} strokeWidth="18" opacity="0.65" />
      <path d="M10 110 L50 134" style={{ stroke: "var(--cut)" }} strokeWidth="6" strokeLinecap="round" />
      <path d="M26 98 L68 126" style={{ stroke: "var(--cut)" }} strokeWidth="6" strokeLinecap="round" />
      {SPOTS.map(([x, y, r, d], i) => (
        <circle key={i} cx={x} cy={y * 1.5} r={r} style={{ fill: `var(--d${d})`, stroke: "var(--halo)" }} strokeWidth="1.6" />
      ))}
    </svg>
  );
}

function Slider(props: {
  id: string;
  label: string;
  value: number;
  shown: string;
  min: number;
  max: number;
  step?: number;
  ends: string[];
  tier?: string;
  onChange: (v: number) => void;
}) {
  return (
    <div>
      <div className="row">
        <label className="lbl" htmlFor={props.id} style={{ margin: 0 }}>
          {props.label}
        </label>
        <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
          {props.tier ? <span className="tier">{props.tier}</span> : null}
          <span className="val">{props.shown}</span>
        </span>
      </div>
      <input
        className="bub"
        id={props.id}
        type="range"
        min={props.min}
        max={props.max}
        step={props.step ?? 1}
        value={props.value}
        onChange={(e) => props.onChange(Number(e.target.value))}
      />
      <div className="ends">
        {props.ends.map((e) => (
          <span key={e}>{e}</span>
        ))}
      </div>
    </div>
  );
}

export default function LogScreen() {
  const { progress, player, saveCatch, setAnglerName } = useGame();
  const router = useRouter();
  const params = useSearchParams();
  const explored = RIVERS.filter((r) => progress.explored[r.id]);
  const asked = params.get("river") ?? "";

  const [river, setRiver] = useState<string>(progress.explored[asked] ? asked : (explored[0]?.id ?? ""));
  const [species, setSpecies] = useState<SpeciesId | "">("");
  const [len, setLen] = useState(16);
  const [sun, setSun] = useState(50);
  const [weather, setWeather] = useState(0);
  const [temp, setTemp] = useState(50);
  const [fly, setFly] = useState("");
  const [flyOther, setFlyOther] = useState("");
  const [photo, setPhoto] = useState("");
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const backHref = asked && RIVER[asked] ? `/river/${asked}` : "/";
  const back = (
    <Link href={backHref} className="iconbtn" aria-label="Back">
      <BackIcon />
    </Link>
  );

  if (!explored.length) {
    return (
      <div className="logscreen th">
        <div className="topbar pad">
          {back}
          <h1>Log your catch</h1>
        </div>
        <div className="pad stack">
          <div className="card stack">
            <h2>Explore a river first</h2>
            <p className="muted" style={{ margin: 0 }}>
              Catches are logged to a water you&apos;ve explored. Pick a river on the map and check in to start.
            </p>
            <Link href="/" className="btn">
              Go to the map
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const water = RIVER[river] ?? explored[0];
  const tier = lengthTier(len);
  const preview = species ? scoreCatch(progress, species, len) : null;

  async function onPhoto(e: ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    try {
      setPhoto(await compressPhoto(f));
      setError("");
    } catch {
      setError("That file isn't a photo we can read. Try a JPG or PNG.");
    }
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (busy) return;
    if (!species) return setError("Pick the species you caught to certify the catch.");
    let angler = player?.name ?? "";
    if (!angler) {
      angler = name.trim().slice(0, 24);
      if (!angler) return setError("Add your angler name so others know whose catch this is.");
      await setAnglerName(angler);
    }
    setBusy(true);
    setError("");
    const res = await saveCatch({
      river: water.id as RiverId,
      species,
      length: len,
      sun,
      weather,
      temp,
      fly: fly === "Other" ? flyOther.trim() || "Other" : fly || "Not recorded",
      photo,
      angler,
    });
    if (!res.ok) {
      setBusy(false);
      return setError(res.error);
    }
    router.push(`/river/${water.id}`);
  }

  return (
    <div className={`logscreen th ${species}`}>
      <div className="topbar pad">
        {back}
        <div style={{ flex: 1, minWidth: 0 }}>
          <h1 style={{ fontSize: 24 }}>Log your catch</h1>
          <div className="small" style={{ color: "var(--label)" }}>
            {water.name}
          </div>
        </div>
      </div>
      <form className="pad stack" noValidate onSubmit={submit}>
        <div className="photo">
          {photo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={photo} alt="Your catch" />
          ) : (
            <FishSkin />
          )}
          <label htmlFor="photoIn" className={photo ? "retake" : undefined}>
            <CameraIcon />
            <span>{photo ? "Retake" : "Snap your fish"}</span>
          </label>
          <input id="photoIn" type="file" accept="image/*" capture="environment" onChange={onPhoto} />
        </div>

        {!player?.name && (
          <div>
            <label className="lbl" htmlFor="nameIn">
              Your angler name
            </label>
            <input className="txt" id="nameIn" maxLength={24} value={name} onChange={(e) => setName(e.target.value)} placeholder="Shown on your posts" />
          </div>
        )}

        {explored.length > 1 && (
          <div>
            <span className="lbl">Water</span>
            <div className="chips">
              {explored.map((r) => (
                <button key={r.id} type="button" className={`chip ${water.id === r.id ? "on" : ""}`} aria-pressed={water.id === r.id} onClick={() => setRiver(r.id)}>
                  {r.short}
                </button>
              ))}
            </div>
          </div>
        )}

        <div>
          <span className="lbl">What did you catch?</span>
          <div className="chips" role="group" aria-label="Species">
            {SPECIES.map((s) => (
              <button
                key={s.id}
                type="button"
                className={`chip ${species === s.id ? "on" : ""}`}
                aria-pressed={species === s.id}
                onClick={() => {
                  setSpecies(s.id);
                  setError("");
                }}
              >
                {s.chip}
              </button>
            ))}
          </div>
        </div>

        <Slider id="lenIn" label="Length" value={len} shown={`${len} in`} min={4} max={45} ends={["4 in", "20", "30", "45 in"]} tier={tier ? `${tier}+ INCHES` : ""} onChange={setLen} />
        <Slider id="sunIn" label="Sunshine" value={sun} shown={sunLabel(sun)} min={0} max={100} ends={["Overcast", "Bright sun"]} onChange={setSun} />
        <Slider id="wxIn" label="Weather" value={weather} shown={WEATHER[weather]} min={0} max={4} ends={WEATHER} onChange={setWeather} />
        <Slider id="tempIn" label="Temperature" value={temp} shown={`${temp}°F`} min={20} max={100} ends={["20°F", "100°F"]} onChange={setTemp} />

        <div>
          <span className="lbl">Fly used</span>
          <div className="chips" role="group" aria-label="Fly used">
            {FLIES.map((f) => (
              <button key={f} type="button" className={`chip ${fly === f ? "on" : ""}`} aria-pressed={fly === f} onClick={() => setFly(f)}>
                {f}
              </button>
            ))}
          </div>
          {fly === "Other" && (
            <>
              <label className="lbl" htmlFor="flyOther" style={{ marginTop: 10 }}>
                Fly name
              </label>
              <input className="txt" id="flyOther" maxLength={40} value={flyOther} onChange={(e) => setFlyOther(e.target.value)} placeholder="e.g. Chubby Chernobyl" />
            </>
          )}
        </div>

        <div className="postbar">
          {error && (
            <div className="small" role="alert" style={{ color: "#FFD0C2", textAlign: "center" }}>
              {error}
            </div>
          )}
          <button type="submit" className="btn" disabled={busy}>
            {busy ? "Saving…" : "Save catch"}
            {preview && !busy ? <span style={{ opacity: 0.8 }}> +{preview.total} XP</span> : null}
          </button>
          <div className="small" style={{ color: "var(--label)", textAlign: "center" }}>
            Saves the catch to your history and posts it to the {water.short} feed. Choosing your species certifies it.
          </div>
        </div>
      </form>
    </div>
  );
}
