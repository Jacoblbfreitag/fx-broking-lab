/**
 * The standard normal distribution: the workhorse of every option formula.
 *
 * N(x)  = probability that a standard normal variable is below x  (the CDF)
 * n(x)  = the bell-curve density                                  (the PDF)
 */

const INV_SQRT_2PI = 1 / Math.sqrt(2 * Math.PI);

/** Density n(x) = exp(-x²/2) / √(2π). */
export function normPdf(x: number): number {
  return INV_SQRT_2PI * Math.exp(-0.5 * x * x);
}

/**
 * Cumulative distribution N(x).
 * JavaScript has no built-in N(x), so we use Hart's (1968) rational
 * approximation as published by Graeme West, "Better approximations to
 * cumulative normal functions" (2005). Accurate to ~1e-14, i.e. full precision.
 */
export function normCdf(x: number): number {
  const xAbs = Math.abs(x);
  let c: number;
  if (xAbs > 37) {
    c = 0;
  } else {
    const e = Math.exp(-0.5 * xAbs * xAbs);
    if (xAbs < 7.07106781186547) {
      let b = 3.52624965998911e-2 * xAbs + 0.700383064443688;
      b = b * xAbs + 6.37396220353165;
      b = b * xAbs + 33.912866078383;
      b = b * xAbs + 112.079291497871;
      b = b * xAbs + 221.213596169931;
      b = b * xAbs + 220.206867912376;
      c = e * b;
      b = 8.83883476483184e-2 * xAbs + 1.75566716318264;
      b = b * xAbs + 16.064177579207;
      b = b * xAbs + 86.7807322029461;
      b = b * xAbs + 296.564248779674;
      b = b * xAbs + 637.333633378831;
      b = b * xAbs + 793.826512519948;
      b = b * xAbs + 440.413735824752;
      c = c / b;
    } else {
      let b = xAbs + 0.65;
      b = xAbs + 4 / b;
      b = xAbs + 3 / b;
      b = xAbs + 2 / b;
      b = xAbs + 1 / b;
      c = e / b / 2.506628274631;
    }
  }
  return x > 0 ? 1 - c : c;
}

/**
 * Inverse CDF N⁻¹(p): the x with N(x) = p.
 * Acklam's rational approximation (relative error ~1e-9), refined with one Newton step.
 */
export function normInv(p: number): number {
  if (p <= 0) return -Infinity;
  if (p >= 1) return Infinity;
  const a = [-39.69683028665376, 220.9460984245205, -275.9285104469687, 138.357751867269, -30.66479806614716, 2.506628277459239];
  const b = [-54.47609879822406, 161.5858368580409, -155.6989798598866, 66.80131188771972, -13.28068155288572];
  const c = [-0.007784894002430293, -0.3223964580411365, -2.400758277161838, -2.549732539343734, 4.374664141464968, 2.938163982698783];
  const d = [0.007784695709041462, 0.3224671290700398, 2.445134137142996, 3.754408661907416];
  const pLow = 0.02425;
  let x: number;
  if (p < pLow) {
    const q = Math.sqrt(-2 * Math.log(p));
    x = (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1);
  } else if (p <= 1 - pLow) {
    const q = p - 0.5;
    const r = q * q;
    x = ((((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q) / (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1);
  } else {
    const q = Math.sqrt(-2 * Math.log(1 - p));
    x = -(((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1);
  }
  // One Newton step against the accurate CDF.
  const e = normCdf(x) - p;
  return x - e / normPdf(x);
}
