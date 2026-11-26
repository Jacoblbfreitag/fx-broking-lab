/**
 * FX options: Garman–Kohlhagen and the volatility smile.
 *
 * Garman–Kohlhagen is Black–Scholes with two interest rates: the foreign (base) currency
 * behaves like a stock paying a continuous dividend equal to its interest rate.
 * Options brokers quote VOLATILITY, not premium: "1M EUR/SEK 25-delta risk reversal 0.4 bid".
 *
 * Conventions here are kept simple: continuous rates, forward deltas without premium
 * adjustment. Real Scandi markets often use premium-adjusted deltas because the premium is
 * paid in the base currency; the shape of the smile is the same idea.
 */
import { normCdf, normInv, normPdf } from './math/normal';
import { bisect } from './math/solve';

export interface GkInputs {
  spot: number;
  strike: number;
  /** Time in years. */
  T: number;
  vol: number;
  /** Quote-currency (domestic) rate, continuous. */
  rd: number;
  /** Base-currency (foreign) rate, continuous. */
  rf: number;
}

export const gkForward = ({ spot, T, rd, rf }: Pick<GkInputs, 'spot' | 'T' | 'rd' | 'rf'>) => spot * Math.exp((rd - rf) * T);

function d1d2({ spot, strike, T, vol, rd, rf }: GkInputs) {
  const F = gkForward({ spot, T, rd, rf });
  const sd = vol * Math.sqrt(T);
  const d1 = (Math.log(F / strike) + 0.5 * sd * sd) / sd;
  return { F, d1, d2: d1 - sd };
}

/** Premium in quote-currency units per 1 unit of base notional (i.e. "SEK pips" for EUR/SEK). */
export function gkPrice(inp: GkInputs, type: 'call' | 'put'): number {
  const { F, d1, d2 } = d1d2(inp);
  const df = Math.exp(-inp.rd * inp.T);
  return type === 'call' ? df * (F * normCdf(d1) - inp.strike * normCdf(d2)) : df * (inp.strike * normCdf(-d2) - F * normCdf(-d1));
}

/** Forward delta (no discounting, no premium adjustment): N(d1) for a call, N(d1) − 1 for a put. */
export function forwardDelta(inp: GkInputs, type: 'call' | 'put'): number {
  const { d1 } = d1d2(inp);
  return type === 'call' ? normCdf(d1) : normCdf(d1) - 1;
}

/** Spot delta: forward delta × exp(−rf T). */
export const spotDelta = (inp: GkInputs, type: 'call' | 'put') => forwardDelta(inp, type) * Math.exp(-inp.rf * inp.T);

/** Vega per 1 vol point (1%), in quote currency per unit of base. */
export function vega(inp: GkInputs): number {
  const { d1 } = d1d2(inp);
  return inp.spot * Math.exp(-inp.rf * inp.T) * normPdf(d1) * Math.sqrt(inp.T) * 0.01;
}

/** Strike with a given forward CALL delta at volatility `vol`. */
export function strikeFromCallDelta(F: number, vol: number, T: number, delta: number): number {
  const sd = vol * Math.sqrt(T);
  return F * Math.exp(-sd * normInv(delta) + 0.5 * sd * sd);
}

/** The at-the-money delta-neutral straddle strike: the strike where call and put deltas cancel. */
export const atmDnsStrike = (F: number, vol: number, T: number) => F * Math.exp(0.5 * vol * vol * T);

export interface SmileQuote {
  atm: number;
  /** 25-delta risk reversal: vol(25Δ call) − vol(25Δ put). */
  rr25: number;
  /** 25-delta butterfly: average of the wings minus ATM (smile-strangle approximation). */
  bf25: number;
}

/** Wing vols from the three market quotes. */
export const wingVols = ({ atm, rr25, bf25 }: SmileQuote) => ({
  call25: atm + bf25 + rr25 / 2,
  put25: atm + bf25 - rr25 / 2,
});

/**
 * Smile as a function of CALL delta x in (0, 1): a parabola through
 * (0.25, 25Δ call vol), (0.5, ATM), (0.75, 25Δ put vol). A 25Δ put has call delta ≈ 0.75.
 */
export function volAtCallDelta(q: SmileQuote, x: number): number {
  const { call25, put25 } = wingVols(q);
  const a = q.atm;
  // Lagrange interpolation through the three points.
  const l0 = ((x - 0.5) * (x - 0.75)) / ((0.25 - 0.5) * (0.25 - 0.75));
  const l1 = ((x - 0.25) * (x - 0.75)) / ((0.5 - 0.25) * (0.5 - 0.75));
  const l2 = ((x - 0.25) * (x - 0.5)) / ((0.75 - 0.25) * (0.75 - 0.5));
  return Math.max(0.005, call25 * l0 + a * l1 + put25 * l2);
}

/** Vol at a STRIKE: solve the fixed point delta = N(d1(K, σ(delta))). */
export function volAtStrike(q: SmileQuote, F: number, T: number, K: number): number {
  const sqT = Math.sqrt(T);
  const f = (x: number) => {
    const v = volAtCallDelta(q, x);
    const d1 = (Math.log(F / K) + 0.5 * v * v * T) / (v * sqT);
    return normCdf(d1) - x;
  };
  const x = bisect(f, 1e-6, 1 - 1e-6, 1e-10);
  return volAtCallDelta(q, Number.isFinite(x) ? x : 0.5);
}

/** Price of a straddle (call + put at the same strike). */
export const straddle = (inp: GkInputs) => gkPrice(inp, 'call') + gkPrice(inp, 'put');
