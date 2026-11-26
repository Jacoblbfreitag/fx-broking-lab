/**
 * Forwards and FX swaps.
 *
 * Covered interest parity (CIP): a forward is the spot rate adjusted for the interest
 * you earn on one currency and pay on the other until the value date. No view on the
 * future exchange rate is involved: it is pure arithmetic of deposits.
 *
 *   F = S × (1 + r_quote · d / B_quote) / (1 + r_base · d / B_base)
 *
 * Forward points = (F − S) / pip. The higher-yielding currency trades at a forward
 * DISCOUNT: you are compensated with a worse rate for the interest you earn by holding it.
 */

export interface CipInputs {
  spot: number;
  rBase: number;
  rQuote: number;
  days: number;
  basisBase?: number;
  basisQuote?: number;
}

export function forwardRate({ spot, rBase, rQuote, days, basisBase = 360, basisQuote = 360 }: CipInputs): number {
  return (spot * (1 + (rQuote * days) / basisQuote)) / (1 + (rBase * days) / basisBase);
}

export const forwardPoints = (inp: CipInputs, pip = 0.0001) => (forwardRate(inp) - inp.spot) / pip;

/** Outright forward = spot + points × pip. */
export const outright = (spot: number, points: number, pip = 0.0001) => spot + points * pip;

/**
 * The quote-currency interest rate implied by a market forward (or swap points),
 * given the base-currency rate. This is how dealers read "implied yields" off FX swaps:
 * e.g. the implied USD rate from EUR/USD swaps, or implied SEK from EUR/SEK.
 */
export function impliedQuoteRate(spot: number, fwd: number, rBase: number, days: number, basisBase = 360, basisQuote = 360): number {
  return ((fwd / spot) * (1 + (rBase * days) / basisBase) - 1) * (basisQuote / days);
}

/** The base-currency rate implied by a forward, given the quote rate. */
export function impliedBaseRate(spot: number, fwd: number, rQuote: number, days: number, basisBase = 360, basisQuote = 360): number {
  return (((spot / fwd) * (1 + (rQuote * days) / basisQuote)) - 1) * (basisBase / days);
}

/**
 * Cross-currency basis in basis points: how far the market's implied quote rate sits
 * from the actual quote rate. Zero if CIP holds exactly; non-zero in practice because
 * of funding demand, balance-sheet costs and quarter/year-end effects.
 */
export function cipBasisBp(spot: number, marketPoints: number, rBase: number, rQuote: number, days: number, pip = 0.0001, basisBase = 360, basisQuote = 360): number {
  const implied = impliedQuoteRate(spot, outright(spot, marketPoints, pip), rBase, days, basisBase, basisQuote);
  return (implied - rQuote) * 1e4;
}

/**
 * An FX swap: exchange currencies on the near date and swap them back on the far date.
 * "Buy and sell" (B/S) = buy base near, sell base far. The near rate is usually spot (or close
 * to it) and the far rate is near + swap points. The two legs offset the FX risk: what is left is
 * the interest-rate differential, which is what swap traders are really trading.
 */
export interface SwapLeg {
  date: string;
  rate: number;
  base: number; // + receive, − pay
  quote: number;
}

export function fxSwapLegs(side: 'buy-sell' | 'sell-buy', notionalBase: number, nearRate: number, points: number, nearDate: string, farDate: string, pip = 0.0001): { near: SwapLeg; far: SwapLeg; netQuote: number } {
  const s = side === 'buy-sell' ? 1 : -1;
  const farRate = nearRate + points * pip;
  const near: SwapLeg = { date: nearDate, rate: nearRate, base: s * notionalBase, quote: -s * notionalBase * nearRate };
  const far: SwapLeg = { date: farDate, rate: farRate, base: -s * notionalBase, quote: s * notionalBase * farRate };
  return { near, far, netQuote: near.quote + far.quote };
}

/** Standard money-market tenors with approximate day counts, for curves and charts. */
export const curveTenors: { tenor: string; days: number }[] = [
  { tenor: '1W', days: 7 },
  { tenor: '2W', days: 14 },
  { tenor: '1M', days: 30 },
  { tenor: '2M', days: 61 },
  { tenor: '3M', days: 91 },
  { tenor: '6M', days: 182 },
  { tenor: '9M', days: 273 },
  { tenor: '1Y', days: 365 },
];

/**
 * Turn-of-year (and quarter-end) premium: swaps that span the year-end often trade richer,
 * because banks shrink balance sheets for reporting dates and demand for funding spikes.
 * Modelled as an extra basis (in bp, annualised over one day) on the single day spanning the turn.
 * Returns the extra points a swap of `days` length picks up if it spans the turn.
 */
export function turnPremiumPoints(spot: number, extraRateOnTurnDay: number, spansTurn: boolean, basisQuote = 360, pip = 0.0001): number {
  if (!spansTurn) return 0;
  return (spot * extraRateOnTurnDay * (1 / basisQuote)) / pip;
}
