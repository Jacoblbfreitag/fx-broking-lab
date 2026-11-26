/**
 * The broker's tools: the order book ("the picture"), matching, brokerage, trade tickets
 * and the end-of-day summary you send to clients.
 *
 * A voice broker does not take positions. They collect bids and offers from banks, show the
 * best of each to the market, and bring a buyer and a seller together. When a trade is "done",
 * both sides are booked and each pays brokerage.
 */
import type { Ccy } from '../data/markets';
import { isGoodDay, spotDate } from './dates';

export type Side = 'bid' | 'offer';

export interface Order {
  id: number;
  bank: string;
  side: Side;
  price: number;
  /** Amount in millions of base currency. */
  amount: number;
  /** Arrival order, for time priority. */
  time: number;
}

export interface Trade {
  buyer: string;
  seller: string;
  price: number;
  amount: number;
  /** The price-maker (the resting order) and the aggressor who hit or lifted it. */
  aggressor: string;
}

/** Price priority, then time priority. */
export function sortBook(orders: Order[]): { bids: Order[]; offers: Order[] } {
  const bids = orders.filter((o) => o.side === 'bid').sort((a, b) => b.price - a.price || a.time - b.time);
  const offers = orders.filter((o) => o.side === 'offer').sort((a, b) => a.price - b.price || a.time - b.time);
  return { bids, offers };
}

/** The "picture": best bid and best offer the broker calls out, e.g. "40-45, 20 by 30". */
export function picture(orders: Order[]): { bid?: Order; offer?: Order; choice: boolean } {
  const { bids, offers } = sortBook(orders);
  const bid = bids[0];
  const offer = offers[0];
  return { bid, offer, choice: !!bid && !!offer && Math.abs(bid.price - offer.price) < 1e-12 };
}

/**
 * Add an order and match it against resting orders. A new bid at or above the best offer
 * "pays" (lifts) the offer; a new offer at or below the best bid "gives" (hits) the bid.
 * Trades happen at the RESTING order's price (the price that was shown).
 */
export function addOrder(book: Order[], incoming: Order): { book: Order[]; trades: Trade[] } {
  const rest = book.map((o) => ({ ...o }));
  const trades: Trade[] = [];
  let left = incoming.amount;
  const opposite = incoming.side === 'bid' ? 'offer' : 'bid';
  while (left > 1e-9) {
    const candidates = sortBook(rest)[opposite === 'offer' ? 'offers' : 'bids'];
    const best = candidates[0];
    if (!best) break;
    const crosses = incoming.side === 'bid' ? incoming.price >= best.price - 1e-12 : incoming.price <= best.price + 1e-12;
    if (!crosses || best.bank === incoming.bank) break;
    const qty = Math.min(left, best.amount);
    trades.push({
      buyer: incoming.side === 'bid' ? incoming.bank : best.bank,
      seller: incoming.side === 'bid' ? best.bank : incoming.bank,
      price: best.price,
      amount: qty,
      aggressor: incoming.bank,
    });
    left -= qty;
    best.amount -= qty;
    if (best.amount <= 1e-9) rest.splice(rest.indexOf(best), 1);
  }
  if (left > 1e-9) rest.push({ ...incoming, amount: left });
  return { book: rest, trades };
}

/** Brokerage in currency units: a fee per million of notional (illustrative rates). */
export const brokerage = (amountMillions: number, feePerMillion: number) => amountMillions * feePerMillion;

/**
 * Brokerage on an FX swap is often charged per million AND scaled by tenor, because a
 * longer swap carries more interest-rate risk. Here: fee per million per year, with a minimum.
 */
export const swapBrokerage = (amountMillions: number, days: number, feePerMillionPerYear: number, minPerMillion: number) =>
  amountMillions * Math.max(minPerMillion, (feePerMillionPerYear * days) / 360);

export interface Ticket {
  tradeDate: string;
  valueDate: string;
  base: Ccy;
  quote: Ccy;
  buyer: string;
  seller: string;
  /** Millions of base currency. */
  amount: number;
  rate: number;
  /** Counter-amount the user typed, in millions of quote currency. */
  counterAmount: number;
  product: 'spot' | 'forward';
}

/**
 * Checks a booking clerk (or a middle-office system) runs before a ticket goes out for
 * confirmation. Returns a list of problems; empty means the ticket is clean.
 */
export function validateTicket(t: Ticket, marketMid: number, tolerance = 0.01): string[] {
  const errors: string[] = [];
  if (!t.buyer || !t.seller) errors.push('Both counterparties must be filled in.');
  if (t.buyer && t.buyer === t.seller) errors.push('Buyer and seller are the same bank.');
  if (!(t.amount > 0)) errors.push('Amount must be positive.');
  if (!(t.rate > 0)) errors.push('Rate must be positive.');
  else if (Math.abs(t.rate / marketMid - 1) > tolerance) errors.push(`Rate ${t.rate} is more than ${(tolerance * 100).toFixed(0)}% away from the market (${marketMid.toFixed(4)}): a likely fat-finger.`);
  const expectCounter = t.amount * t.rate;
  if (Math.abs(t.counterAmount - expectCounter) > 0.0005 * Math.max(1, expectCounter)) errors.push(`Counter-amount should be ${expectCounter.toFixed(4)}m ${t.quote} (amount × rate).`);
  if (!isGoodDay(t.valueDate, [t.base, t.quote])) errors.push(`Value date ${t.valueDate} is not a good business day in both ${t.base} and ${t.quote}.`);
  const spot = spotDate(t.tradeDate, t.base, t.quote);
  if (t.product === 'spot' && t.valueDate !== spot) errors.push(`A spot trade done on ${t.tradeDate} values ${spot}, not ${t.valueDate}.`);
  if (t.product === 'forward' && t.valueDate <= spot) errors.push(`A forward must value after spot (${spot}).`);
  return errors;
}

export interface BlotterRow {
  pair: string;
  buyer: string;
  seller: string;
  amount: number;
  price: number;
  fee: number;
}

/** End-of-day summary by pair: trades, volume, volume-weighted average price, brokerage. */
export function summarise(rows: BlotterRow[]) {
  const by = new Map<string, { pair: string; trades: number; volume: number; vwap: number; fees: number; high: number; low: number }>();
  for (const r of rows) {
    const s = by.get(r.pair) ?? { pair: r.pair, trades: 0, volume: 0, vwap: 0, fees: 0, high: -Infinity, low: Infinity };
    s.vwap = (s.vwap * s.volume + r.price * r.amount) / (s.volume + r.amount);
    s.trades++;
    s.volume += r.amount;
    s.fees += r.fee;
    s.high = Math.max(s.high, r.price);
    s.low = Math.min(s.low, r.price);
    by.set(r.pair, s);
  }
  return [...by.values()];
}

/** Rows to CSV text (what you paste into Excel or attach to the client email). */
export function toCsv(header: string[], rows: (string | number)[][]): string {
  const esc = (v: string | number) => {
    const s = String(v);
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  return [header, ...rows].map((r) => r.map(esc).join(',')).join('\n');
}
