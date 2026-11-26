/**
 * Mental-arithmetic questions of the kind broking interviews and numeracy tests use.
 * Each question carries its answer, the tolerance it is marked with, and the working.
 */
import { makeUniform } from './math/rng';

export type DrillKind = 'pips' | 'pnl' | 'convert' | 'percent' | 'cross' | 'points' | 'side';

export interface DrillQuestion {
  kind: DrillKind;
  prompt: string;
  answer: number;
  tolerance: number;
  unit: string;
  working: string;
}

export const drillKinds: { id: DrillKind; label: string }[] = [
  { id: 'pips', label: 'Pip differences' },
  { id: 'pnl', label: 'P&L in money' },
  { id: 'convert', label: 'Amount × rate' },
  { id: 'percent', label: 'Percentages' },
  { id: 'cross', label: 'Cross rates' },
  { id: 'points', label: 'Forward points' },
  { id: 'side', label: 'Which side?' },
];

const fmt = (x: number, d = 4) => x.toFixed(d);
const money = (x: number) => Math.round(x).toLocaleString('en-US');

export function makeQuestion(kind: DrillKind, seed: number): DrillQuestion {
  const u = makeUniform(seed);
  const pick = <T,>(xs: T[]) => xs[Math.floor(u() * xs.length)];
  const between = (a: number, b: number, step = 1) => a + step * Math.floor((u() * (b - a)) / step + 0.5);
  switch (kind) {
    case 'pips': {
      const a = 10.9 + between(0, 2000) / 10000;
      const diff = between(5, 180);
      const b = a + diff / 10000;
      return { kind, prompt: `How many pips from ${fmt(a)} to ${fmt(b)}?`, answer: diff, tolerance: 0, unit: 'pips', working: `${fmt(b)} − ${fmt(a)} = ${fmt(diff / 10000)} = ${diff} pips.` };
    }
    case 'pnl': {
      const amt = pick([5, 10, 15, 20, 25, 50, 75, 100]);
      const pips = between(3, 60);
      const side = pick(['bought', 'sold']);
      const up = u() < 0.5;
      const sign = (side === 'bought') === up ? 1 : -1;
      const pnl = sign * amt * 1e6 * pips * 1e-4;
      return {
        kind,
        prompt: `You ${side} €${amt}m EUR/SEK. The price is now ${pips} pips ${up ? 'higher' : 'lower'}. P&L in SEK? (negative for a loss)`,
        answer: pnl,
        tolerance: 0.5,
        unit: 'SEK',
        working: `One pip on €${amt}m is SEK ${money(amt * 100)}. ${pips} × ${money(amt * 100)} = ${money(Math.abs(pnl))}, a ${sign > 0 ? 'gain' : 'loss'}.`,
      };
    }
    case 'convert': {
      const amt = pick([2, 3, 4, 5, 8, 12, 15, 25]);
      const rate = pick([7.46, 9.5, 10.2, 11.0, 11.25, 11.7, 0.94]);
      return { kind, prompt: `Convert €${amt}m at ${rate}. How many millions of the other currency?`, answer: amt * rate, tolerance: 0.005, unit: 'm', working: `${amt} × ${rate} = ${fmt(amt * rate, 3)}m.` };
    }
    case 'percent': {
      const p = pick([2, 3, 4, 6, 7, 8, 12, 15, 35, 45]);
      const base = pick([1.2, 2.4, 3.5, 4.8, 6, 7.5, 12, 18]) * 1e6;
      return { kind, prompt: `What is ${p}% of ${money(base)}?`, answer: (p / 100) * base, tolerance: 0.5, unit: '', working: `${money(base)} × ${p / 100} = ${money((p / 100) * base)}. Tip: 1% is ${money(base / 100)}, then multiply by ${p}.` };
    }
    case 'cross': {
      const eursek = pick([10.8, 11.0, 11.2, 11.5]);
      const eurnok = pick([11.4, 11.6, 11.7, 12.0]);
      return { kind, prompt: `EUR/SEK is ${eursek}, EUR/NOK is ${eurnok}. What is NOK/SEK (4 decimals)?`, answer: eursek / eurnok, tolerance: 0.0006, unit: '', working: `NOK/SEK = EUR/SEK ÷ EUR/NOK = ${eursek} ÷ ${eurnok} = ${fmt(eursek / eurnok)}.` };
    }
    case 'points': {
      const spot = pick([7.46, 10, 11, 11.7]);
      const diffBp = pick([-200, -150, -100, -50, 25, 50, 100, 200]);
      const months = pick([1, 3, 6, 12]);
      const pts = (spot * (diffBp / 1e4) * (months / 12)) / 1e-4;
      return {
        kind,
        prompt: `Spot ${spot}. Quote-currency rate minus base rate = ${diffBp > 0 ? '+' : ''}${diffBp}bp. Roughly how many forward points for ${months}M?`,
        answer: pts,
        tolerance: Math.max(1, Math.abs(pts) * 0.05),
        unit: 'pips',
        working: `points ≈ spot × rate difference × time = ${spot} × ${diffBp / 1e4} × ${months}/12 = ${fmt(pts * 1e-4, 5)}, i.e. ${pts.toFixed(1)} pips.`,
      };
    }
    case 'side': {
      const bid = 11 + between(0, 50) / 10000;
      const ask = bid + between(5, 30) / 10000;
      const clientSells = u() < 0.5;
      return {
        kind,
        prompt: `EUR/SEK ${fmt(bid)} / ${fmt(ask)}. A client wants to ${clientSells ? 'sell EUR (buy SEK)' : 'buy EUR (sell SEK)'}. At which rate?`,
        answer: clientSells ? bid : ask,
        tolerance: 0.00001,
        unit: '',
        working: clientSells ? `Selling the base currency hits the bid: ${fmt(bid)}.` : `Buying the base currency pays the offer: ${fmt(ask)}.`,
      };
    }
  }
}

/** Parse a typed answer: allows commas, spaces, "k" and "m" suffixes. */
export function parseAnswer(s: string): number {
  const t = s.trim().toLowerCase().replace(/[, ]/g, '');
  const m = t.match(/^([-+−]?[0-9]*\.?[0-9]+)([km]?)$/);
  if (!m) return NaN;
  const x = Number(m[1].replace('−', '-'));
  return m[2] === 'k' ? x * 1e3 : m[2] === 'm' ? x * 1e6 : x;
}

export const isCorrect = (q: DrillQuestion, typed: number) => Number.isFinite(typed) && Math.abs(typed - q.answer) <= q.tolerance + 1e-9;
