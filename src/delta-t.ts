/**
 * ΔT = TT − UT in seconds. Lunar and solar theories (Meeus) run on Terrestrial Time, while our inputs are UTC;
 * without ΔT every Moon event comes out about a minute late (ΔT ≈ 69 s in the 2020s).
 * 1800–2005: Espenak & Meeus polynomials (NASA Five Millennium Canon). 2005–2026: measured values (IERS),
 * linearly interpolated. After 2026: held near the current value with a slow drift – the future is unknown.
 */
const MEASURED: [number, number][] = [
  [2005, 64.69], [2010, 66.07], [2015, 67.64], [2020, 69.36], [2023, 69.2], [2026, 69.1],
];

export function deltaT(date: Date): number {
  const y = date.getUTCFullYear() + (date.getUTCMonth() + 0.5) / 12;
  if (y < 1800) return 13.7;
  if (y < 1860) {
    const t = y - 1860;
    return 13.72 - 0.332447 * t + 0.0068612 * t ** 2 + 0.0041116 * t ** 3 - 0.00037436 * t ** 4 + 0.0000121272 * t ** 5 - 0.0000001699 * t ** 6 + 0.000000000875 * t ** 7;
  }
  if (y < 1900) {
    const t = y - 1860;
    return 7.62 + 0.5737 * t - 0.251754 * t ** 2 + 0.01680668 * t ** 3 - 0.0004473624 * t ** 4 + t ** 5 / 233174;
  }
  if (y < 1920) {
    const t = y - 1900;
    return -2.79 + 1.494119 * t - 0.0598939 * t ** 2 + 0.0061966 * t ** 3 - 0.000197 * t ** 4;
  }
  if (y < 1941) {
    const t = y - 1920;
    return 21.2 + 0.84493 * t - 0.0761 * t ** 2 + 0.0020936 * t ** 3;
  }
  if (y < 1961) {
    const t = y - 1950;
    return 29.07 + 0.407 * t - t ** 2 / 233 + t ** 3 / 2547;
  }
  if (y < 1986) {
    const t = y - 1975;
    return 45.45 + 1.067 * t - t ** 2 / 260 - t ** 3 / 718;
  }
  if (y < 2005) {
    const t = y - 2000;
    return 63.86 + 0.3345 * t - 0.060374 * t ** 2 + 0.0017275 * t ** 3 + 0.000651814 * t ** 4 + 0.00002373599 * t ** 5;
  }
  for (let i = 1; i < MEASURED.length; i++) {
    const [y1, v1] = MEASURED[i];
    if (y <= y1) {
      const [y0, v0] = MEASURED[i - 1];
      return v0 + ((v1 - v0) * (y - y0)) / (y1 - y0);
    }
  }
  return 69.1 + 0.15 * (y - 2026);
}
