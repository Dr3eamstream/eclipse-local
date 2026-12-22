import { test } from "node:test";
import assert from "node:assert/strict";
import { ECLIPSE_2027_02_06, localEclipse, moonPhase, nextMoonPhase } from "../dist/index.js";

const within = (a, iso, s) => assert.ok(Math.abs(a - new Date(iso)) <= s * 1000, `${a.toISOString()} vs ${iso}`);

test("2027 Aug 2: NASA greatest eclipse and greatest duration", () => {
  const ge = localEclipse(25.505, 33.18333);
  assert.equal(ge.kind, "total");
  within(ge.maximum, "2027-08-02T10:06:37.7Z", 5);
  assert.ok(Math.abs(ge.durationS - 382.6) < 3);
  assert.ok(Math.abs(localEclipse(26 + 49 / 60, 31 + 8 / 60).durationS - 383.2) < 3);
});
test("2027 Feb 6: NASA greatest annular eclipse", () => {
  const ge = localEclipse(-31.30333, -48.46833, ECLIPSE_2027_02_06);
  assert.equal(ge.kind, "annular");
  within(ge.maximum, "2027-02-06T15:59:35.7Z", 2);
  assert.ok(Math.abs(ge.durationS - 470.9) < 2);
});
test("Seville just misses totality, Cádiz does not, New York sees nothing", () => {
  const seville = localEclipse(37.3891, -5.9845);
  assert.equal(seville.kind, "partial");
  assert.ok(seville.obscuration > 0.98 && seville.obscuration < 0.99);
  assert.equal(localEclipse(36.5271, -6.2886).kind, "total");
  assert.equal(localEclipse(40.7128, -74.006).visible, false);
});
test("moon phases of January 2024 and the eclipse new moon of April 2024 (USNO, to the minute)", () => {
  const from = new Date("2024-01-01T00:00:00Z");
  within(nextMoonPhase("last-quarter", from), "2024-01-04T03:30:00Z", 90);
  within(nextMoonPhase("new", from), "2024-01-11T11:57:00Z", 90);
  within(nextMoonPhase("first-quarter", from), "2024-01-18T03:53:00Z", 90);
  within(nextMoonPhase("full", from), "2024-01-25T17:54:00Z", 90);
  within(nextMoonPhase("new", new Date("2024-04-01T00:00:00Z")), "2024-04-08T18:21:00Z", 90);
});
test("phase names and illumination", () => {
  assert.equal(moonPhase(new Date("2024-01-25T17:54:00Z")).name, "Full Moon");
  assert.ok(moonPhase(new Date("2024-01-25T17:54:00Z")).illumination > 0.995);
  const q = moonPhase(new Date("2024-01-18T03:53:00Z"));
  assert.equal(q.name, "First Quarter");
  assert.ok(Math.abs(q.illumination - 0.5) < 0.01 && q.waxing);
  assert.equal(moonPhase(new Date("2024-01-30T00:00:00Z")).name, "Waning Gibbous");
});
