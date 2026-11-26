/**
 * Value dates: when the money actually moves.
 *
 * Spot settles two good business days after the trade (T+2). A "good business day"
 * means a banking day in BOTH currencies' financial centres. Forward dates are counted
 * from spot using the modified-following rule and the end-end rule.
 *
 * The holiday calendars here are simplified (main bank holidays only) so you can see the
 * rules at work. Real desks use the official settlement calendars (e.g. CLS, TARGET2).
 * Dates are ISO strings 'YYYY-MM-DD' handled in UTC so time zones never shift a day.
 */
import type { Ccy } from '../data/markets';

export const toDate = (s: string) => new Date(s + 'T00:00:00Z');
export const iso = (d: Date) => d.toISOString().slice(0, 10);
export const addDays = (s: string, n: number) => iso(new Date(toDate(s).getTime() + n * 86400000));
export const daysBetween = (a: string, b: string) => Math.round((toDate(b).getTime() - toDate(a).getTime()) / 86400000);
const ymd = (y: number, m: number, d: number) => iso(new Date(Date.UTC(y, m - 1, d)));
export const weekday = (s: string) => toDate(s).getUTCDay(); // 0 = Sunday
export const isWeekend = (s: string) => weekday(s) === 0 || weekday(s) === 6;

/** Easter Sunday (anonymous Gregorian algorithm). */
export function easterSunday(year: number): string {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31);
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return ymd(year, month, day);
}

/** n-th given weekday (0 = Sun) of a month; n = -1 for the last. */
function nthWeekday(year: number, month: number, dow: number, n: number): string {
  if (n > 0) {
    const first = new Date(Date.UTC(year, month - 1, 1)).getUTCDay();
    return ymd(year, month, 1 + ((dow - first + 7) % 7) + 7 * (n - 1));
  }
  const lastDay = new Date(Date.UTC(year, month, 0));
  const back = (lastDay.getUTCDay() - dow + 7) % 7;
  return ymd(year, month, lastDay.getUTCDate() - back);
}

/** US federal holidays move to Friday/Monday when they fall on a weekend. */
function observed(s: string): string {
  const w = weekday(s);
  return w === 6 ? addDays(s, -1) : w === 0 ? addDays(s, 1) : s;
}

/** Swedish Midsummer Eve: the Friday between 19 and 25 June. */
export function midsummerEve(year: number): string {
  let d = ymd(year, 6, 19);
  while (weekday(d) !== 5) d = addDays(d, 1);
  return d;
}

const cache = new Map<string, Set<string>>();

/** Simplified bank-holiday calendar for a currency's main centre in one year. */
export function holidays(ccy: Ccy, year: number): Set<string> {
  const key = `${ccy}${year}`;
  const hit = cache.get(key);
  if (hit) return hit;
  const easter = easterSunday(year);
  const e = (n: number) => addDays(easter, n);
  const fixed = (m: number, d: number) => ymd(year, m, d);
  let list: string[] = [];
  switch (ccy) {
    case 'EUR': // TARGET2
      list = [fixed(1, 1), e(-2), e(1), fixed(5, 1), fixed(12, 25), fixed(12, 26)];
      break;
    case 'DKK': // incl. the bank holiday on the Friday after Ascension
      list = [fixed(1, 1), e(-3), e(-2), e(1), e(39), e(40), e(50), fixed(6, 5), fixed(12, 24), fixed(12, 25), fixed(12, 26), fixed(12, 31)];
      break;
    case 'SEK':
      list = [fixed(1, 1), fixed(1, 6), e(-2), e(1), fixed(5, 1), e(39), fixed(6, 6), midsummerEve(year), fixed(12, 24), fixed(12, 25), fixed(12, 26), fixed(12, 31)];
      break;
    case 'NOK':
      list = [fixed(1, 1), e(-3), e(-2), e(1), fixed(5, 1), fixed(5, 17), e(39), e(50), fixed(12, 24), fixed(12, 25), fixed(12, 26), fixed(12, 31)];
      break;
    case 'USD':
      list = [
        observed(fixed(1, 1)), nthWeekday(year, 1, 1, 3), nthWeekday(year, 2, 1, 3), nthWeekday(year, 5, 1, -1), observed(fixed(6, 19)),
        observed(fixed(7, 4)), nthWeekday(year, 9, 1, 1), nthWeekday(year, 10, 1, 2), observed(fixed(11, 11)), nthWeekday(year, 11, 4, 4), observed(fixed(12, 25)),
      ];
      break;
    case 'GBP':
      list = [observed(fixed(1, 1)), e(-2), e(1), nthWeekday(year, 5, 1, 1), nthWeekday(year, 5, 1, -1), nthWeekday(year, 8, 1, -1), fixed(12, 25), fixed(12, 26)];
      break;
  }
  const set = new Set(list);
  cache.set(key, set);
  return set;
}

export const isHoliday = (s: string, ccy: Ccy) => holidays(ccy, Number(s.slice(0, 4))).has(s);
export const isGoodDay = (s: string, ccys: Ccy[]) => !isWeekend(s) && ccys.every((c) => !isHoliday(s, c));

/** Why a date is not a good value date, or null if it is. */
export function badDayReason(s: string, ccys: Ccy[]): string | null {
  if (isWeekend(s)) return 'a weekend';
  const closed = ccys.filter((c) => isHoliday(s, c));
  return closed.length ? `a ${closed.join(' and ')} holiday` : null;
}

/**
 * Spot date for a trade date: T+2 good business days.
 * Market convention for USD crosses: the first day (T+1) only has to be a business day
 * for the non-USD currency; the spot date itself must be good for both.
 */
export function spotDate(trade: string, base: Ccy, quote: Ccy): string {
  const both: Ccy[] = [base, quote];
  const nonUsd = both.filter((c) => c !== 'USD');
  let d = trade;
  let counted = 0;
  while (counted < 2) {
    d = addDays(d, 1);
    const ok = counted === 0 && nonUsd.length === 1 ? isGoodDay(d, nonUsd) : isGoodDay(d, both);
    if (ok) counted++;
  }
  return d;
}

export function nextGoodDay(s: string, ccys: Ccy[]): string {
  let d = addDays(s, 1);
  while (!isGoodDay(d, ccys)) d = addDays(d, 1);
  return d;
}

const lastDayOfMonth = (y: number, m: number) => new Date(Date.UTC(y, m, 0)).getUTCDate();

/**
 * Tenor date from spot: '1W', '2W', '1M', '3M', '6M', '1Y' …
 * Weeks add calendar days and roll forward. Months use:
 *   end-end rule: if spot is the last good day of its month, the forward is the last good day of its month;
 *   modified following: roll forward to a good day, unless that crosses into next month, then roll back.
 */
export function tenorDate(spot: string, tenor: string, ccys: Ccy[]): string {
  const n = parseInt(tenor, 10);
  const unit = tenor.slice(-1).toUpperCase();
  if (unit === 'W' || unit === 'D') {
    let d = addDays(spot, unit === 'W' ? 7 * n : n);
    while (!isGoodDay(d, ccys)) d = addDays(d, 1);
    return d;
  }
  const months = unit === 'Y' ? 12 * n : n;
  const s = toDate(spot);
  const total = s.getUTCMonth() + months;
  const y = s.getUTCFullYear() + Math.floor(total / 12);
  const m = (total % 12) + 1;
  if (nextGoodDay(spot, ccys).slice(5, 7) !== spot.slice(5, 7)) {
    let d = ymd(y, m, lastDayOfMonth(y, m));
    while (!isGoodDay(d, ccys)) d = addDays(d, -1);
    return d;
  }
  const raw = ymd(y, m, Math.min(s.getUTCDate(), lastDayOfMonth(y, m)));
  let d = raw;
  while (!isGoodDay(d, ccys)) d = addDays(d, 1);
  if (d.slice(5, 7) !== raw.slice(5, 7)) {
    d = raw;
    while (!isGoodDay(d, ccys)) d = addDays(d, -1);
  }
  return d;
}

/** Overnight, tom-next and spot-next: the three shortest swaps, all one good day long. */
export function shortDates(trade: string, base: Ccy, quote: Ccy) {
  const ccys: Ccy[] = [base, quote];
  const tom = nextGoodDay(trade, ccys);
  const spot = spotDate(trade, base, quote);
  return {
    ON: { near: trade, far: tom },
    TN: { near: tom, far: spot },
    SN: { near: spot, far: nextGoodDay(spot, ccys) },
  };
}

export const weekdayName = (s: string) => ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][weekday(s)];
