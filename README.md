# eclipse-local

When does the solar eclipse start *here*, how long does totality last, and what does the Moon look like tonight? A small TypeScript library with no dependencies. It runs in the browser and in Node 18+, offline, without an API key.

- **Solar eclipses:** contact times, kind (total, annular, partial), duration, magnitude, covered area and Sun altitude for any latitude and longitude. Elements for 6 February 2027 (annular), 2 August 2027 (total) and 22 July 2028 (total) are included.
- **Moon:** phase name, lit fraction, distance, and the exact time of the next new moon, first quarter, full moon or last quarter.

## Use

```bash
git clone https://github.com/Dr3eamstream/eclipse-local.git
cd eclipse-local && npm install && npm run build
```

```js
import { localEclipse, moonPhase, nextMoonPhase, ECLIPSE_2028_07_22 } from "./dist/index.js";

const luxor = localEclipse(25.687, 32.64); // 2 August 2027 is the default
luxor.kind; // "total"
luxor.totalityStart; // Date (UTC)
luxor.durationS; // seconds of totality

localEclipse(-33.869, 151.209, ECLIPSE_2028_07_22).kind; // Sydney, "total"

moonPhase(); // { name, illumination, waxing, elongation, distanceKm }
nextMoonPhase("full"); // Date (UTC)
```

All times are UTC. Show them in local time with `Intl.DateTimeFormat` and an IANA time zone.

## Accuracy

`npm test` compares the results with published values:

| Check | Reference | Tolerance in the test |
|---|---|---|
| Greatest eclipse, 2 August 2027 | NASA | time 5 s, duration 3 s |
| Greatest eclipse, 6 February 2027 | NASA | time 2 s, duration 2 s |
| Principal moon phases, January and April 2024 | US Naval Observatory, given to the minute | 90 s |

Limits: the calculation uses a smooth Moon, so mountains and valleys on its edge (Baily's beads) can shift contacts by a few seconds, most of all near the edge of the path. Height above sea level is an optional fourth argument. Future values depend on a predicted ΔT.

**Never look at the Sun without eclipse glasses that meet ISO 12312-2, except during totality.**

## Other eclipses

Pass your own Besselian elements as the third argument of `localEclipse`; the `BesselianElements` type lists the fields. NASA publishes elements for [every eclipse of five millennia](https://eclipse.gsfc.nasa.gov/SEcat5/SEcatalog.html).

## Where it is used

It was written for the [2027 eclipse calculator](https://www.dreamingzodiac.com/solar-eclipse-2027) of Dreaming Zodiac and its free [moon phase and countdown widgets](https://www.dreamingzodiac.com/widgets).

## Licence

MIT. Eclipse predictions by Fred Espenak, NASA GSFC. Corrections are welcome as issues.
