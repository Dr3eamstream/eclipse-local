/**
 * Local circumstances of a solar eclipse from its Besselian elements (Explanatory Supplement to the Astronomical
 * Almanac, ch. 8; Meeus, Elements of Solar Eclipses). Given a place, returns the times of first contact, start and
 * end of totality (or annularity), maximum eclipse and last contact, the magnitude / obscuration and the Sun's
 * altitude – what an eclipse-chaser's table shows, calculated in the browser.
 */

export interface BesselianElements {
  /** Reference time t0 in TDT hours on `date`. */
  t0: number;
  /** ΔT in seconds (TDT − UT). */
  deltaT: number;
  /** UTC calendar date of t0. */
  date: { year: number; month: number; day: number };
  x: number[];
  y: number[];
  d: number[];
  l1: number[];
  l2: number[];
  mu: number[];
  tanF1: number;
  tanF2: number;
}

/** Total solar eclipse of 2027 August 2 – Besselian elements by F. Espenak, NASA GSFC (valid 7–13 TDT). */
export const ECLIPSE_2027_08_02: BesselianElements = {
  t0: 10,
  deltaT: 71.7,
  date: { year: 2027, month: 8, day: 2 },
  x: [-0.019645, 0.5447105, -0.0000444, -0.0000091],
  y: [0.160063, -0.2111569, -0.0001217, 0.0000037],
  d: [17.76247, -0.010181, -0.000004],
  l1: [0.530596, 0.0000138, -0.0000128],
  l2: [-0.015464, 0.0000137, -0.0000128],
  mu: [328.42249, 15.002093],
  tanF1: 0.0046064,
  tanF2: 0.0045834,
};

/** Annular solar eclipse of 2027 February 6 – Besselian elements by F. Espenak, NASA GSFC (valid 13–19 TDT; Saros 131, magnitude 0.9281, gamma −0.2952). */
export const ECLIPSE_2027_02_06: BesselianElements = {
  t0: 16,
  deltaT: 71.6,
  date: { year: 2027, month: 2, day: 6 },
  x: [0.111743, 0.4664823, -0.0000325, -0.0000032],
  y: [-0.273277, 0.203184, 0.0001025, -0.0000025],
  d: [-15.54794, 0.012383, 0.000004],
  l1: [0.571927, -0.0000653, -0.0000101],
  l2: [0.025661, -0.000065, -0.00001],
  mu: [56.49306, 15.000512],
  tanF1: 0.0047426,
  tanF2: 0.004719,
};

/** Total solar eclipse of 2028 July 22 – Besselian elements by F. Espenak, NASA GSFC (t0 = 03:00 TDT; Saros 146, magnitude 1.0560, gamma −0.6055). */
export const ECLIPSE_2028_07_22: BesselianElements = {
  t0: 3,
  deltaT: 72.1,
  date: { year: 2028, month: 7, day: 22 },
  x: [-0.1543, 0.5449941, -0.0000226, -0.0000095],
  y: [-0.58638, -0.1746077, -0.0001022, 0.0000029],
  d: [20.18231, -0.007974, -0.000005],
  l1: [0.535236, -0.0000859, -0.0000123],
  l2: [-0.010847, -0.0000854, -0.0000122],
  mu: [223.37866, 15.001018],
  tanF1: 0.0046016,
  tanF2: 0.0045786,
};

const RAD = Math.PI / 180;
const poly = (c: number[], t: number) => c.reduce((s, a, i) => s + a * t ** i, 0);
const dpoly = (c: number[], t: number) => c.reduce((s, a, i) => (i === 0 ? s : s + i * a * t ** (i - 1)), 0);

interface Observer {
  rhoSin: number;
  rhoCos: number;
  lon: number;
  lat: number;
}

function observer(latDeg: number, lonDeg: number, heightM = 0): Observer {
  const phi = latDeg * RAD;
  const u = Math.atan(0.99664719 * Math.tan(phi));
  const h = heightM / 6378140;
  return { rhoSin: 0.99664719 * Math.sin(u) + h * Math.sin(phi), rhoCos: Math.cos(u) + h * Math.cos(phi), lon: lonDeg, lat: latDeg };
}

/** Fundamental-plane quantities for the observer at t (hours from t0, TDT). */
function state(e: BesselianElements, o: Observer, t: number) {
  const x = poly(e.x, t);
  const y = poly(e.y, t);
  const d = poly(e.d, t) * RAD;
  const dd = dpoly(e.d, t) * RAD;
  const muDot = dpoly(e.mu, t) * RAD;
  const H = (poly(e.mu, t) + o.lon - 0.00417807 * e.deltaT) * RAD;
  const xi = o.rhoCos * Math.sin(H);
  const eta = o.rhoSin * Math.cos(d) - o.rhoCos * Math.cos(H) * Math.sin(d);
  const zeta = o.rhoSin * Math.sin(d) + o.rhoCos * Math.cos(H) * Math.cos(d);
  const xiDot = muDot * o.rhoCos * Math.cos(H);
  const etaDot = muDot * xi * Math.sin(d) - zeta * dd;
  const L1 = poly(e.l1, t) - zeta * e.tanF1;
  const L2 = poly(e.l2, t) - zeta * e.tanF2;
  const u = x - xi;
  const v = y - eta;
  const a = dpoly(e.x, t) - xiDot;
  const b = dpoly(e.y, t) - etaDot;
  return { u, v, a, b, n2: a * a + b * b, L1, L2, H, d, zeta };
}

/** Refines a contact (penumbral L1 or umbral L2 shadow edge) starting from t; sign −1 = before maximum, +1 = after. */
function contact(e: BesselianElements, o: Observer, t: number, umbral: boolean, sign: -1 | 1): number | null {
  for (let i = 0; i < 20; i++) {
    const s = state(e, o, t);
    const L = Math.abs(umbral ? s.L2 : s.L1);
    const n = Math.sqrt(s.n2);
    const S = (s.a * s.v - s.u * s.b) / (n * L);
    if (Math.abs(S) > 1) return null;
    const tau = -(s.u * s.a + s.v * s.b) / s.n2 + (sign * L * Math.sqrt(1 - S * S)) / n;
    t += tau;
    if (Math.abs(tau) < 1e-6) return t;
  }
  return t;
}

export interface LocalEclipse {
  /** No eclipse visible from here (outside the penumbra). */
  visible: boolean;
  kind: "total" | "annular" | "partial" | "none";
  /** UTC instants. */
  partialStart: Date | null;
  totalityStart: Date | null;
  maximum: Date | null;
  totalityEnd: Date | null;
  partialEnd: Date | null;
  /** Seconds of totality (or annularity), 0 if partial. */
  durationS: number;
  /** Eclipse magnitude (fraction of the Sun's diameter covered) at maximum. */
  magnitude: number;
  /** Fraction of the Sun's disc area covered at maximum, 0–1. */
  obscuration: number;
  /** Sun's altitude above the horizon at maximum, degrees (geocentric approximation). */
  sunAltitude: number;
  /** The eclipse is under way at sunrise or sunset here (part of it happens with the Sun below the horizon). */
  horizon: "sunrise" | "sunset" | null;
}

function toDate(e: BesselianElements, t: number): Date {
  const ms = Date.UTC(e.date.year, e.date.month - 1, e.date.day) + ((e.t0 + t) * 3600 - e.deltaT) * 1000;
  return new Date(Math.round(ms / 1000) * 1000);
}

/** Area of the Sun covered by the Moon, given magnitude m and the Moon/Sun diameter ratio k. */
export function obscurationOf(m: number, k: number): number {
  if (m <= 0) return 0;
  if (m >= 1 && k >= 1) return 1;
  // Centre distance in Sun radii (Sun radius 1, Moon radius k): magnitude m = (1 + k − dist) / 2.
  const dist = Math.max(0, 1 + k - 2 * m);
  if (dist <= Math.abs(k - 1)) return Math.min(1, k * k);
  const a1 = Math.acos((dist * dist + 1 - k * k) / (2 * dist));
  const a2 = Math.acos((dist * dist + k * k - 1) / (2 * dist * k));
  const area = a1 + k * k * a2 - 0.5 * Math.sqrt(Math.max(0, (-dist + 1 + k) * (dist + 1 - k) * (dist - 1 + k) * (dist + 1 + k)));
  return Math.min(1, area / Math.PI);
}

function altitude(e: BesselianElements, o: Observer, t: number): number {
  const s = state(e, o, t);
  const sinAlt = Math.sin(s.d) * Math.sin(o.lat * RAD) + Math.cos(s.d) * Math.cos(o.lat * RAD) * Math.cos(s.H);
  return Math.asin(Math.max(-1, Math.min(1, sinAlt))) / RAD;
}

export function localEclipse(latDeg: number, lonDeg: number, e: BesselianElements = ECLIPSE_2027_08_02, heightM = 0): LocalEclipse {
  const o = observer(latDeg, lonDeg, heightM);
  // Time of maximum: minimise the distance from the shadow axis.
  let t = 0;
  for (let i = 0; i < 30; i++) {
    const s = state(e, o, t);
    const tau = -(s.u * s.a + s.v * s.b) / s.n2;
    t += tau;
    if (Math.abs(tau) < 1e-7) break;
  }
  const s = state(e, o, t);
  const m = Math.sqrt(s.u * s.u + s.v * s.v);
  const magnitude = (s.L1 - m) / (s.L1 + s.L2);
  const sinAlt = Math.sin(s.d) * Math.sin(latDeg * RAD) + Math.cos(s.d) * Math.cos(latDeg * RAD) * Math.cos(s.H);
  const sunAltitude = Math.asin(Math.max(-1, Math.min(1, sinAlt))) / RAD;
  const none: LocalEclipse = { visible: false, kind: "none", partialStart: null, totalityStart: null, maximum: null, totalityEnd: null, partialEnd: null, durationS: 0, magnitude: 0, obscuration: 0, sunAltitude, horizon: null };
  if (m >= s.L1 || t < -3 || t > 3) return none;

  const central = m < Math.abs(s.L2);
  const kind: LocalEclipse["kind"] = central ? (s.L2 < 0 ? "total" : "annular") : "partial";
  const c1 = contact(e, o, t, false, -1);
  const c4 = contact(e, o, t, false, 1);
  const c2 = central ? contact(e, o, t, true, -1) : null;
  const c3 = central ? contact(e, o, t, true, 1) : null;
  // Moon/Sun apparent diameter ratio from the shadow radii.
  const k = (s.L1 - s.L2) / (s.L1 + s.L2);
  // The Sun's upper limb and refraction lift it about 0.8° – count the eclipse as seen above −0.8°.
  const altStart = c1 === null ? sunAltitude : altitude(e, o, c1);
  const altEnd = c4 === null ? sunAltitude : altitude(e, o, c4);
  const up = (a: number) => a > -0.8;
  if (!up(altStart) && !up(sunAltitude) && !up(altEnd)) return { ...none, kind: "none" };
  const horizon = !up(altStart) ? "sunrise" : !up(altEnd) ? "sunset" : null;
  return {
    visible: true,
    horizon,
    kind,
    partialStart: c1 === null ? null : toDate(e, c1),
    totalityStart: c2 === null ? null : toDate(e, c2),
    maximum: toDate(e, t),
    totalityEnd: c3 === null ? null : toDate(e, c3),
    partialEnd: c4 === null ? null : toDate(e, c4),
    durationS: c2 !== null && c3 !== null ? Math.round((c3 - c2) * 3600) : 0,
    // Inside the central path the magnitude is the Moon/Sun diameter ratio (NASA convention: 0.9281 on the 2027 Feb 6
    // centre line, 1.079 on 2027 Aug 2); (L1 − m)/(L1 + L2) holds only for partial phases.
    magnitude: central ? k : Math.max(0, magnitude),
    obscuration: kind === "total" ? 1 : obscurationOf(Math.max(0, magnitude), k),
    sunAltitude,
  };
}

export interface MoonDisc {
  /** Moon centre relative to the Sun centre, in Sun radii: +x = east (screen left when facing the Sun), +y = north. */
  x: number;
  y: number;
  /** Moon radius in Sun radii. */
  k: number;
  /** Sun's altitude, degrees. */
  altitude: number;
}

/**
 * Where the Moon's disc sits on the Sun's disc at `when`, as seen from the place – for the eclipse animation.
 * In the fundamental plane the Sun's radius is (L1 + L2) / 2, so the observer's offset from the shadow axis
 * (u, v) scaled by 2 / (L1 + L2) is the Moon's offset in Sun radii (magnitude = (1 + k − distance) / 2).
 */
export function moonDiscAt(latDeg: number, lonDeg: number, when: Date, e: BesselianElements = ECLIPSE_2027_08_02, heightM = 0): MoonDisc {
  const o = observer(latDeg, lonDeg, heightM);
  const t = (when.getTime() - Date.UTC(e.date.year, e.date.month - 1, e.date.day)) / 3.6e6 - e.t0 + e.deltaT / 3600;
  const s = state(e, o, t);
  const scale = 2 / (s.L1 + s.L2);
  const sinAlt = Math.sin(s.d) * Math.sin(latDeg * RAD) + Math.cos(s.d) * Math.cos(latDeg * RAD) * Math.cos(s.H);
  return { x: s.u * scale, y: s.v * scale, k: (s.L1 - s.L2) / (s.L1 + s.L2), altitude: Math.asin(Math.max(-1, Math.min(1, sinAlt))) / RAD };
}
