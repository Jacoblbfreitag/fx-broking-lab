/**
 * Simulations of how the Scandi currencies behave. All paths are simulated with a
 * seeded random generator: they show the mechanism, not history.
 */
import { DKK_CENTRAL } from '../data/markets';
import { makeGaussian } from './math/rng';

/**
 * The Danish peg. Market forces push EUR/DKK around (noise + a persistent pressure).
 * Danmarks Nationalbank defends the peg: inside a "comfort zone" it does nothing; outside it
 * intervenes (buys or sells DKK against EUR) and, if pressure persists, changes its policy rate
 * relative to the ECB. Intervention pulls the rate back; the rate change reduces the pressure.
 */
export interface PegParams {
  days: number;
  seed: number;
  /** Daily push on EUR/DKK in pips (+ = DKK weakening). */
  pressure: number;
  /** Daily noise in pips. */
  noise: number;
  /** Distance from the central rate (in pips) before the central bank steps in. */
  comfortPips: number;
  /** Fraction of the excess removed per day of intervention. */
  strength: number;
}

export interface PegPath {
  rate: number[];
  /** Intervention per day (DKK bn, + = buying DKK / selling EUR reserves). */
  intervention: number[];
  /** Policy-rate spread to the ECB in percentage points. */
  spread: number[];
  reserves: number[];
}

export function simulatePeg({ days, seed, pressure, noise, comfortPips, strength }: PegParams, startReserves = 600): PegPath {
  const g = makeGaussian(seed);
  const pip = 0.0001;
  let x = DKK_CENTRAL + 0.0005;
  let spread = 0;
  let reserves = startReserves;
  let streak = 0;
  const out: PegPath = { rate: [], intervention: [], spread: [], reserves: [] };
  for (let t = 0; t < days; t++) {
    // Rate spread to the ECB dampens the pressure: +0.1pp spread halves a 1-pip push, roughly.
    const effPressure = pressure * Math.max(0, 1 - 5 * Math.sign(pressure) * spread);
    x += effPressure * pip + noise * pip * g() - 0.02 * (x - DKK_CENTRAL);
    const dev = (x - DKK_CENTRAL) / pip;
    let iv = 0;
    if (Math.abs(dev) > comfortPips) {
      const excess = dev - Math.sign(dev) * comfortPips;
      x -= strength * excess * pip;
      iv = Math.sign(dev) * strength * Math.abs(excess) * 0.6; // bn DKK, illustrative scale
      streak++;
    } else {
      streak = Math.max(0, streak - 1);
    }
    // Persistent intervention → move the policy rate by 10bp, at most every 20 days.
    if (streak >= 15) {
      spread += 0.1 * Math.sign(dev);
      streak = 0;
    }
    reserves -= iv;
    out.rate.push(x);
    out.intervention.push(iv);
    out.spread.push(spread);
    out.reserves.push(reserves);
  }
  return out;
}

/**
 * NOK and oil. Simulated daily returns where EUR/NOK falls (NOK strengthens) when oil rises.
 * `beta` is the % move in EUR/NOK per 1% move in Brent.
 */
export function simulateNokOil(n: number, seed: number, beta: number, oilVol = 0.02, otherVol = 0.004): { oil: number[]; eurnok: number[] } {
  const g = makeGaussian(seed);
  const oil: number[] = [];
  const eurnok: number[] = [];
  for (let i = 0; i < n; i++) {
    const o = oilVol * g();
    oil.push(o);
    eurnok.push(beta * o + otherVol * g());
  }
  return { oil, eurnok };
}

/**
 * Reaction to a data release, minute by minute. The jump is sensitivity × surprise (in standard
 * deviations of the forecast range); positioning makes a surprise against the crowd move more.
 * Returns the price path in pips from the pre-release level.
 */
export function releaseReaction(surpriseSd: number, pipsPerSd: number, crowdedAgainst: number, minutes: number, seed: number, noisePips = 6): number[] {
  const g = makeGaussian(seed);
  const jump = surpriseSd * pipsPerSd * (1 + crowdedAgainst);
  const path: number[] = [];
  let p = 0;
  for (let m = -10; m <= minutes; m++) {
    if (m === 0) p += 0.7 * jump;
    if (m > 0 && m <= 5) p += (0.3 * jump) / 5; // follow-through as the market digests
    p += noisePips * (m >= 0 && m < 15 ? 1.6 : 0.6) * g() * 0.5;
    path.push(p);
  }
  return path;
}
