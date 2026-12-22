/** Moon phase, illumination and the exact moments of the four principal phases. */
import { moonPosition } from "./moon-position.js";
import { sunApparentLongitude } from "./sun-vsop.js";

const DEG = Math.PI / 180;
const HOUR = 3_600_000;
const norm = (x: number) => ((x % 360) + 360) % 360;

export const PHASE_NAMES = ["New Moon", "Waxing Crescent", "First Quarter", "Waxing Gibbous", "Full Moon", "Waning Gibbous", "Last Quarter", "Waning Crescent"] as const;
export type PhaseName = (typeof PHASE_NAMES)[number];
export type PrincipalPhase = "new" | "first-quarter" | "full" | "last-quarter";
const ANGLE: Record<PrincipalPhase, number> = { new: 0, "first-quarter": 90, full: 180, "last-quarter": 270 };

export interface MoonPhase {
  /** Moon minus Sun in ecliptic longitude, degrees: 0 new, 90 first quarter, 180 full, 270 last quarter. */
  elongation: number;
  /** Lit fraction of the disc, 0–1. */
  illumination: number;
  waxing: boolean;
  /** One of eight names; the four principal ones cover 6° either side of the exact moment (about half a day). */
  name: PhaseName;
  /** Distance from the centre of the Earth, km. */
  distanceKm: number;
}

const elongationAt = (ms: number) => {
  const d = new Date(ms);
  return norm(moonPosition(d).lon - sunApparentLongitude(d));
};

export function moonPhase(date: Date = new Date()): MoonPhase {
  const moon = moonPosition(date);
  const elongation = norm(moon.lon - sunApparentLongitude(date));
  const cosPsi = Math.cos(moon.lat * DEG) * Math.cos(elongation * DEG);
  const near = Math.round(elongation / 90) * 90;
  const index = Math.abs(elongation - near) <= 6 ? (near / 45) % 8 : Math.floor(elongation / 90) * 2 + 1;
  return { elongation, illumination: (1 - cosPsi) / 2, waxing: elongation < 180, name: PHASE_NAMES[index], distanceKm: moon.distanceKm };
}

/** The next moment (after `from`) of a new moon, first quarter, full moon or last quarter. */
export function nextMoonPhase(phase: PrincipalPhase, from: Date = new Date()): Date {
  const off = (ms: number) => norm(elongationAt(ms) - ANGLE[phase] + 180) - 180;
  let a = from.getTime();
  for (let i = 0; i < 32 * 4; i++, a += 6 * HOUR) {
    let lo = a;
    let hi = a + 6 * HOUR;
    if (!(off(lo) < 0 && off(hi) >= 0)) continue;
    while (hi - lo > 1000) {
      const mid = (lo + hi) / 2;
      if (off(mid) < 0) lo = mid;
      else hi = mid;
    }
    return new Date(Math.round(hi / 1000) * 1000);
  }
  throw new Error("phase not found");
}
