/**
 * Geocentric Moon position: Meeus, Astronomical Algorithms (2nd ed.) ch. 47 – the larger periodic
 * terms of tables 47.A/47.B plus the additive A1–A3 terms and nutation in longitude. Checked against
 * NASA JPL Horizons (apparent ecliptic of date): longitude within ~0.01°, latitude within ~0.01°.
 */

import { deltaT } from "./delta-t.js";

const DEG = Math.PI / 180;
const DAY_MS = 86_400_000;
const sin = (d: number) => Math.sin(d * DEG);
const cos = (d: number) => Math.cos(d * DEG);
const norm = (x: number) => ((x % 360) + 360) % 360;

/** Julian centuries of Terrestrial Time since J2000.0 for a UTC instant (ΔT applied). */
export function centuriesTT(date: Date): number {
  return ((date.getTime() + deltaT(date) * 1000) / DAY_MS + 2440587.5 - 2451545.0) / 36525;
}

// [D, M, M', F, Σl coefficient, Σr coefficient] – table 47.A (terms ≥ ~1000 × 1e-6°).
const LR: [number, number, number, number, number, number][] = [
  [0, 0, 1, 0, 6288774, -20905355], [2, 0, -1, 0, 1274027, -3699111], [2, 0, 0, 0, 658314, -2955968],
  [0, 0, 2, 0, 213618, -569925], [0, 1, 0, 0, -185116, 48888], [0, 0, 0, 2, -114332, -3149],
  [2, 0, -2, 0, 58793, 246158], [2, -1, -1, 0, 57066, -152138], [2, 0, 1, 0, 53322, -170733],
  [2, -1, 0, 0, 45758, -204586], [0, 1, -1, 0, -40923, -129620], [1, 0, 0, 0, -34720, 108743],
  [0, 1, 1, 0, -30383, 104755], [2, 0, 0, -2, 15327, 10321], [0, 0, 1, 2, -12528, 0],
  [0, 0, 1, -2, 10980, 79661], [4, 0, -1, 0, 10675, -34782], [0, 0, 3, 0, 10034, -23210],
  [4, 0, -2, 0, 8548, -21636], [2, 1, -1, 0, -7888, 24208], [2, 1, 0, 0, -6766, 30824],
  [1, 0, -1, 0, -5163, -8379], [1, 1, 0, 0, 4987, -16675], [2, -1, 1, 0, 4036, -12831],
  [2, 0, 2, 0, 3994, -10445], [4, 0, 0, 0, 3861, -11650], [2, 0, -3, 0, 3665, 14403],
  [0, 1, -2, 0, -2689, -7003], [2, 0, -1, 2, -2602, 0], [2, -1, -2, 0, 2390, 10056],
  [1, 0, 1, 0, -2348, 6322], [2, -2, 0, 0, 2236, -9884], [0, 1, 2, 0, -2120, 5751],
  [0, 2, 0, 0, -2069, 0], [2, -2, -1, 0, 2048, -4950], [2, 0, 1, -2, -1773, 4130],
  [2, 0, 0, 2, -1595, 0], [4, -1, -1, 0, 1215, -3958], [0, 0, 2, 2, -1110, 0],
  [3, 0, -1, 0, -892, 3258], [2, 1, 1, 0, -810, 2616], [4, -1, -2, 0, 759, -1897],
  [0, 2, -1, 0, -713, -2117], [2, 2, -1, 0, -700, 2354], [2, 1, -2, 0, 691, 0],
  [2, -1, 0, -2, 596, 0], [4, 0, 1, 0, 549, -1423], [0, 0, 4, 0, 537, -1117],
  [4, -1, 0, 0, 520, -1571], [1, 0, -2, 0, -487, -1739],
];

// [D, M, M', F, Σb coefficient] – table 47.B (terms ≥ ~500 × 1e-6°).
const B: [number, number, number, number, number][] = [
  [0, 0, 0, 1, 5128122], [0, 0, 1, 1, 280602], [0, 0, 1, -1, 277693], [2, 0, 0, -1, 173237],
  [2, 0, -1, 1, 55413], [2, 0, -1, -1, 46271], [2, 0, 0, 1, 32573], [0, 0, 2, 1, 17198],
  [2, 0, 1, -1, 9266], [0, 0, 2, -1, 8822], [2, -1, 0, -1, 8216], [2, 0, -2, -1, 4324],
  [2, 0, 1, 1, 4200], [2, 1, 0, -1, -3359], [2, -1, -1, 1, 2463], [2, -1, 0, 1, 2211],
  [2, -1, -1, -1, 2065], [0, 1, -1, -1, -1870], [4, 0, -1, -1, 1828], [0, 1, 0, 1, -1794],
  [0, 0, 0, 3, -1749], [0, 1, -1, 1, -1565], [1, 0, 0, 1, -1491], [0, 1, 1, 1, -1475],
  [0, 1, 1, -1, -1410], [0, 1, 0, -1, -1344], [1, 0, 0, -1, -1335], [0, 0, 3, 1, 1107],
  [4, 0, 0, -1, 1021], [4, 0, -1, 1, 833], [0, 0, 1, -3, 777], [4, 0, -2, 1, 671],
  [2, 0, 0, -3, 607], [2, 0, 2, -1, 596], [2, -1, 1, -1, 491],
];

export interface MoonPosition {
  /** Apparent geocentric ecliptic longitude of date, degrees. */
  lon: number;
  /** Geocentric ecliptic latitude, degrees. */
  lat: number;
  distanceKm: number;
}

export function moonPosition(date: Date): MoonPosition {
  const T = centuriesTT(date);
  const Lp = 218.3164477 + 481267.88123421 * T - 0.0015786 * T * T;
  const D = 297.8501921 + 445267.1114034 * T - 0.0018819 * T * T;
  const M = 357.5291092 + 35999.0502909 * T - 0.0001536 * T * T;
  const Mp = 134.9633964 + 477198.8675055 * T + 0.0087414 * T * T;
  const F = 93.272095 + 483202.0175233 * T - 0.0036539 * T * T;
  const A1 = 119.75 + 131.849 * T;
  const A2 = 53.09 + 479264.29 * T;
  const A3 = 313.45 + 481266.484 * T;
  const E = 1 - 0.002516 * T - 0.0000074 * T * T;
  const e = (m: number) => (Math.abs(m) === 1 ? E : Math.abs(m) === 2 ? E * E : 1);

  let sl = 0;
  let sr = 0;
  for (const [d, m, mp, f, l, r] of LR) {
    const arg = d * D + m * M + mp * Mp + f * F;
    sl += l * e(m) * sin(arg);
    sr += r * e(m) * cos(arg);
  }
  let sb = 0;
  for (const [d, m, mp, f, b] of B) sb += b * e(m) * sin(d * D + m * M + mp * Mp + f * F);

  sl += 3958 * sin(A1) + 1962 * sin(Lp - F) + 318 * sin(A2);
  sb += -2235 * sin(Lp) + 382 * sin(A3) + 175 * sin(A1 - F) + 175 * sin(A1 + F) + 127 * sin(Lp - Mp) - 115 * sin(Lp + Mp);

  // Nutation in longitude (main terms, Meeus ch. 22) – Horizons and almanacs give apparent positions.
  const omega = 125.04452 - 1934.136261 * T;
  const Lsun = 280.4665 + 36000.7698 * T;
  const dpsi = (-17.2 * sin(omega) - 1.32 * sin(2 * Lsun) - 0.23 * sin(2 * Lp) + 0.21 * sin(2 * omega)) / 3600;

  return { lon: norm(Lp + sl / 1e6 + dpsi), lat: sb / 1e6, distanceKm: 385000.56 + sr / 1000 };
}

/** Mean obliquity of the ecliptic (Meeus 22.2), degrees. */
export function obliquity(date: Date): number {
  const T = centuriesTT(date);
  return 23.439291 - 0.0130042 * T;
}

/** Ecliptic → equatorial (right ascension, declination), degrees. */
export function toEquatorial(lon: number, lat: number, eps: number): { ra: number; dec: number } {
  const ra = Math.atan2(sin(lon) * cos(eps) - Math.tan(lat * DEG) * sin(eps), cos(lon)) / DEG;
  const dec = Math.asin(sin(lat) * cos(eps) + cos(lat) * sin(eps) * sin(lon)) / DEG;
  return { ra: norm(ra), dec };
}

/** Greenwich mean sidereal time, degrees (Meeus 12.4). */
export function siderealTime(date: Date): number {
  const jd = date.getTime() / DAY_MS + 2440587.5;
  const T = (jd - 2451545.0) / 36525;
  return norm(280.46061837 + 360.98564736629 * (jd - 2451545.0) + 0.000387933 * T * T);
}
