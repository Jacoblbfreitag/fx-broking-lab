/**
 * Illustrative market data for the Scandi FX desk.
 * Levels are round, made-up numbers chosen to be in a realistic range.
 * They are NOT live prices: check a terminal before you quote anything.
 */
export type Ccy = 'EUR' | 'USD' | 'SEK' | 'NOK' | 'DKK' | 'GBP';

export interface Pair {
  id: string;
  base: Ccy;
  quote: Ccy;
  /** Illustrative mid. */
  spot: number;
  /** Decimals the market quotes to. */
  decimals: number;
  /** Size of one pip in price terms. */
  pip: number;
  /** Typical interbank spot spread in pips for normal size, quiet markets (illustrative). */
  spreadPips: number;
  note: string;
}

/** Illustrative short-term deposit rates (money-market, annualised). */
export const depoRates: Record<Ccy, number> = {
  EUR: 0.02,
  USD: 0.0375,
  SEK: 0.0175,
  NOK: 0.04,
  DKK: 0.0185,
  GBP: 0.0375,
};

/** Money-market day-count denominator: ACT/360 for most, ACT/365 for GBP. */
export const dayBasis: Record<Ccy, number> = { EUR: 360, USD: 360, SEK: 360, NOK: 360, DKK: 360, GBP: 365 };

export const pairs: Pair[] = [
  { id: 'EURSEK', base: 'EUR', quote: 'SEK', spot: 11.0, decimals: 4, pip: 0.0001, spreadPips: 20, note: 'The main Swedish cross; most SEK liquidity is against EUR.' },
  { id: 'EURNOK', base: 'EUR', quote: 'NOK', spot: 11.7, decimals: 4, pip: 0.0001, spreadPips: 25, note: 'The main Norwegian cross; sensitive to oil and global risk appetite.' },
  { id: 'EURDKK', base: 'EUR', quote: 'DKK', spot: 7.46, decimals: 4, pip: 0.0001, spreadPips: 3, note: 'Pegged in ERM II around 7.46038: a tiny range and tight spreads.' },
  { id: 'USDSEK', base: 'USD', quote: 'SEK', spot: 9.5652, decimals: 4, pip: 0.0001, spreadPips: 20, note: 'Liquid; moves with EUR/USD and EUR/SEK together.' },
  { id: 'USDNOK', base: 'USD', quote: 'NOK', spot: 10.1739, decimals: 4, pip: 0.0001, spreadPips: 25, note: 'Liquid; the oil-linked USD pair.' },
  { id: 'USDDKK', base: 'USD', quote: 'DKK', spot: 6.487, decimals: 4, pip: 0.0001, spreadPips: 5, note: 'Effectively EUR/USD in disguise, because DKK is pegged to EUR.' },
  { id: 'NOKSEK', base: 'NOK', quote: 'SEK', spot: 0.9402, decimals: 4, pip: 0.0001, spreadPips: 15, note: 'The Scandi cross: often priced through EUR/NOK and EUR/SEK.' },
  { id: 'EURUSD', base: 'EUR', quote: 'USD', spot: 1.15, decimals: 4, pip: 0.0001, spreadPips: 1, note: 'The world’s most traded pair; the anchor for every USD cross.' },
];

export const pairById = (id: string) => pairs.find((p) => p.id === id)!;

/** The Danish krone’s ERM II central rate and the official ±2.25% band. */
export const DKK_CENTRAL = 7.46038;
export const DKK_BAND = 0.0225;
