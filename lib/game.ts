// Game data and rules for Fly Fishing Quest. Pure functions only: no React, no network.

export type RiverId =
  | "solduc"
  | "puget"
  | "yakima"
  | "spokane"
  | "granderonde"
  | "columbia"
  | "snake";

export type River = {
  id: RiverId;
  name: string;
  short: string;
  /** Marker position on the map SVG (viewBox 0 230 390 290). */
  x: number;
  y: number;
};

export const RIVERS: River[] = [
  { id: "solduc", name: "Sol Duc River", short: "Sol Duc", x: 48, y: 324 },
  { id: "puget", name: "Puget Sound", short: "Puget Sound", x: 118, y: 345 },
  { id: "yakima", name: "Yakima River", short: "Yakima", x: 210, y: 427 },
  { id: "spokane", name: "Spokane River", short: "Spokane", x: 338, y: 345 },
  { id: "granderonde", name: "Grande Ronde River", short: "Grande Ronde", x: 350, y: 464 },
  { id: "columbia", name: "Columbia River", short: "Columbia", x: 278, y: 327 },
  { id: "snake", name: "Snake River", short: "Snake", x: 295, y: 446 },
];

export const RIVER: Record<string, River> = Object.fromEntries(RIVERS.map((r) => [r.id, r]));

export type SpeciesId = "steelhead" | "coho" | "chinook" | "cutthroat" | "rainbow" | "brown" | "brook";

export type Species = { id: SpeciesId; name: string; chip: string; color: string };

export const SPECIES: Species[] = [
  { id: "steelhead", name: "Steelhead", chip: "Steelhead", color: "#9BD3F0" },
  { id: "coho", name: "Coho salmon", chip: "Coho", color: "#FF5A4F" },
  { id: "chinook", name: "Chinook salmon", chip: "Chinook", color: "#B8D35A" },
  { id: "cutthroat", name: "Cutthroat trout", chip: "Cutthroat", color: "#FF7A3D" },
  { id: "rainbow", name: "Rainbow trout", chip: "Rainbow", color: "#FF6F88" },
  { id: "brown", name: "Brown trout", chip: "Brown", color: "#F0B93B" },
  { id: "brook", name: "Brook trout", chip: "Brook", color: "#FF8A3D" },
];

export const SP: Record<string, Species> = Object.fromEntries(SPECIES.map((s) => [s.id, s]));

export const FLIES = [
  "Egg pattern",
  "Woolly Bugger",
  "Pheasant Tail",
  "Elk Hair Caddis",
  "Parachute Adams",
  "Intruder",
  "Clouser Minnow",
  "Other",
];

export const WEATHER = ["Calm", "Light wind", "Windy", "Rain", "Storm"];

export const XP = { explore: 50, catchBase: 25, firstSpecies: 100, over20: 200, over30: 300, perLevel: 500 };

export type Progress = {
  xp: number;
  explored: Record<string, { at: number; how?: string }>;
  posted: Record<string, boolean>;
  species: Record<string, number>;
  big20: number;
  big30: number;
  catches: number;
};

export const blankProgress = (): Progress => ({
  xp: 0,
  explored: {},
  posted: {},
  species: {},
  big20: 0,
  big30: 0,
  catches: 0,
});

export type Post = {
  id: string;
  user_id: string;
  created_at: number;
  river: RiverId;
  species: SpeciesId;
  length: number;
  sun: number;
  weather: number;
  temp: number;
  fly: string | null;
  photo: string | null;
  angler: string;
  xp: number | null;
};

export function sunLabel(v: number): string {
  return v < 20 ? "Overcast" : v < 40 ? "Mostly cloudy" : v < 60 ? "Partly cloudy" : v < 80 ? "Mostly sunny" : "Bright sun";
}

/** "30" for 30 in and up, "20" for over 20 and under 30, "" otherwise. */
export function lengthTier(len: number): "" | "20" | "30" {
  return len >= 30 ? "30" : len > 20 ? "20" : "";
}

export function levelOf(xp: number): number {
  return Math.floor(xp / XP.perLevel) + 1;
}

export type RiverState = "locked" | "explored" | "open";

export function riverState(prog: Progress, id: string): RiverState {
  return prog.posted[id] ? "open" : prog.explored[id] ? "explored" : "locked";
}

/** XP for one catch, given progress before it. Bonuses stack. */
export function scoreCatch(prog: Progress, species: SpeciesId, len: number) {
  const lines: [string, number][] = [];
  const tier = lengthTier(len);
  if (tier === "30") lines.push(["30+ inches badge", XP.over30]);
  else if (tier === "20") lines.push(["20+ inches badge", XP.over20]);
  else lines.push(["Fish caught", XP.catchBase]);
  if (!prog.species[species]) lines.push([`First ${SP[species].chip} badge`, XP.firstSpecies]);
  return { lines, total: lines.reduce((a, l) => a + l[1], 0), tier };
}

export function ago(t: number): string {
  const m = Math.round((Date.now() - t) / 60000);
  if (m < 1) return "just now";
  if (m < 60) return `${m} min ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h} h ago`;
  const d = Math.round(h / 24);
  return d === 1 ? "1 day ago" : `${d} days ago`;
}

export function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return "?";
  return (parts[0][0] + (parts.length > 1 ? parts[parts.length - 1][0] : "")).toUpperCase();
}

/** Shrink a photo to a small JPEG data URL so it fits in a database row. */
export function compressPhoto(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const max = 720;
      const k = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
      const w = Math.round(img.naturalWidth * k);
      const h = Math.round(img.naturalHeight * k);
      const c = document.createElement("canvas");
      c.width = w;
      c.height = h;
      c.getContext("2d")!.drawImage(img, 0, 0, w, h);
      URL.revokeObjectURL(url);
      let q = 0.72;
      let out = c.toDataURL("image/jpeg", q);
      while (out.length > 170000 && q > 0.35) {
        q -= 0.1;
        out = c.toDataURL("image/jpeg", q);
      }
      resolve(out);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("bad image"));
    };
    img.src = url;
  });
}
