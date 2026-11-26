/**
 * Bisection: find x in [lo, hi] with f(x) = 0, given f(lo) and f(hi) have
 * opposite signs. Slow but bullet-proof: each step halves the interval.
 * Used to back out strikes from deltas on the volatility smile.
 */
export function bisect(f: (x: number) => number, lo: number, hi: number, tol = 1e-12, maxIter = 200): number {
  let fLo = f(lo);
  const fHi = f(hi);
  if (fLo === 0) return lo;
  if (fHi === 0) return hi;
  if (fLo * fHi > 0) return NaN; // no root bracketed
  for (let i = 0; i < maxIter; i++) {
    const mid = 0.5 * (lo + hi);
    const fMid = f(mid);
    if (fMid === 0 || hi - lo < tol) return mid;
    if (fLo * fMid < 0) {
      hi = mid;
    } else {
      lo = mid;
      fLo = fMid;
    }
  }
  return 0.5 * (lo + hi);
}
