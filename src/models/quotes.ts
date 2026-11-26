/**
 * FX quotes: two-way prices, pips, cross rates and P&L.
 *
 * A quote "EUR/SEK 10.9980 / 11.0020" means: the market maker BUYS one euro
 * (the base currency) for 10.9980 kronor (the bid) and SELLS one euro for 11.0020 (the ask/offer).
 */

export interface TwoWay {
  bid: number;
  ask: number;
}

export const mid = (q: TwoWay) => (q.bid + q.ask) / 2;

/** Spread in pips. */
export const spreadPips = (q: TwoWay, pip = 0.0001) => (q.ask - q.bid) / pip;

/** Build a two-way quote around a mid with a total spread in pips. */
export const twoWay = (m: number, spreadInPips: number, pip = 0.0001): TwoWay => ({
  bid: m - (spreadInPips * pip) / 2,
  ask: m + (spreadInPips * pip) / 2,
});

/** Invert a quote: from X/Y to Y/X. The bid and ask swap places. */
export const invert = (q: TwoWay): TwoWay => ({ bid: 1 / q.ask, ask: 1 / q.bid });

/**
 * Cross through a common BASE currency: from C/X and C/Y get X/Y.
 * Example: EUR/NOK and EUR/SEK give NOK/SEK = EURSEK / EURNOK.
 * To buy NOK/SEK (buy NOK, sell SEK) you sell EUR/SEK at its bid and buy EUR/NOK at its ask:
 *   NOK/SEK bid = EURSEK bid / EURNOK ask,  ask = EURSEK ask / EURNOK bid.
 */
export const crossCommonBase = (cx: TwoWay, cy: TwoWay): TwoWay => ({ bid: cy.bid / cx.ask, ask: cy.ask / cx.bid });

/**
 * Cross through a chain: from X/C and C/Y get X/Y by multiplying.
 * Example: EUR/USD × USD/SEK = EUR/SEK. Bid × bid, ask × ask.
 */
export const crossChain = (xc: TwoWay, cy: TwoWay): TwoWay => ({ bid: xc.bid * cy.bid, ask: xc.ask * cy.ask });

/**
 * Cross through a common QUOTE currency: from X/C and Y/C get X/Y.
 * Example: EUR/USD and GBP/USD give EUR/GBP = EURUSD / GBPUSD.
 */
export const crossCommonQuote = (xc: TwoWay, yc: TwoWay): TwoWay => ({ bid: xc.bid / yc.ask, ask: xc.ask / yc.bid });

/** P&L in the QUOTE currency of buying (side +1) or selling (side −1) `notional` units of base. */
export const pnlQuoteCcy = (side: 1 | -1, notional: number, entry: number, exit: number) => side * notional * (exit - entry);

/** Value of one pip on `notional` units of base, in the quote currency. */
export const pipValue = (notional: number, pip = 0.0001) => notional * pip;

/**
 * How brokers say a price: the "big figure" is usually dropped and only the last pips are spoken.
 * splitQuote(10.9985, 4) → { bigFigure: '10.99', pips: '85' }
 */
export function splitQuote(price: number, decimals = 4): { bigFigure: string; pips: string } {
  const s = price.toFixed(decimals);
  return { bigFigure: s.slice(0, -2), pips: s.slice(-2) };
}

/** Round to the quoting precision. */
export const roundTo = (x: number, decimals = 4) => Math.round(x * 10 ** decimals) / 10 ** decimals;
