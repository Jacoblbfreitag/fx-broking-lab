import { describe, expect, it } from 'vitest';
import { pairs, DKK_CENTRAL } from '../src/data/markets';
import { interviewQuestions, extraTopics } from '../src/data/interview';
import { lessons } from '../src/lessons';
import { normCdf, normInv } from '../src/models/math/normal';
import { crossChain, crossCommonBase, invert, mid, pnlQuoteCcy, spreadPips, splitQuote, twoWay } from '../src/models/quotes';
import { easterSunday, isGoodDay, midsummerEve, shortDates, spotDate, tenorDate } from '../src/models/dates';
import { cipBasisBp, forwardPoints, forwardRate, fxSwapLegs, impliedBaseRate, impliedQuoteRate, outright } from '../src/models/forwards';
import { atmDnsStrike, forwardDelta, gkForward, gkPrice, strikeFromCallDelta, volAtCallDelta, volAtStrike, wingVols } from '../src/models/options';
import { simulateNokOil, simulatePeg, releaseReaction } from '../src/models/scandi';
import { olsLine } from '../src/models/stats';
import { addOrder, picture, summarise, swapBrokerage, toCsv, validateTicket, type Order } from '../src/models/broking';

describe('data', () => {
  it('USD and NOK/SEK crosses are consistent with the EUR legs', () => {
    const p = Object.fromEntries(pairs.map((x) => [x.id, x.spot]));
    expect(p.USDSEK).toBeCloseTo(p.EURSEK / p.EURUSD, 3);
    expect(p.USDNOK).toBeCloseTo(p.EURNOK / p.EURUSD, 3);
    expect(p.USDDKK).toBeCloseTo(p.EURDKK / p.EURUSD, 3);
    expect(p.NOKSEK).toBeCloseTo(p.EURSEK / p.EURNOK, 3);
  });
  it('every lesson has at least two interview questions, every question a valid topic', () => {
    for (const l of lessons) expect(interviewQuestions.filter((q) => q.topic === l.id).length).toBeGreaterThanOrEqual(2);
    const topics = new Set([...lessons.map((l) => l.id), ...Object.keys(extraTopics)]);
    expect(interviewQuestions.filter((q) => !topics.has(q.topic))).toEqual([]);
  });
});

describe('normal', () => {
  it('inverse CDF', () => {
    expect(normInv(0.975)).toBeCloseTo(1.959964, 6);
    expect(normCdf(normInv(0.25))).toBeCloseTo(0.25, 10);
  });
});

describe('quotes', () => {
  it('spread, mid and inversion', () => {
    const q = { bid: 10.998, ask: 11.002 };
    expect(spreadPips(q)).toBeCloseTo(40, 8);
    expect(mid(q)).toBeCloseTo(11, 12);
    const inv = invert(q);
    expect(inv.bid).toBeCloseTo(1 / 11.002, 12);
    expect(inv.bid).toBeLessThan(inv.ask);
  });
  it('NOK/SEK through EUR is wider than either leg in relative terms', () => {
    const eursek = twoWay(11, 20);
    const eurnok = twoWay(11.7, 25);
    const x = crossCommonBase(eurnok, eursek);
    expect(mid(x)).toBeCloseTo(11 / 11.7, 4);
    expect(x.bid).toBeCloseTo(eursek.bid / eurnok.ask, 12);
    expect((x.ask - x.bid) / mid(x)).toBeGreaterThan((eursek.ask - eursek.bid) / mid(eursek));
  });
  it('chain cross multiplies', () => {
    const x = crossChain({ bid: 1.1499, ask: 1.1501 }, { bid: 9.564, ask: 9.566 });
    expect(x.bid).toBeCloseTo(1.1499 * 9.564, 12);
  });
  it('P&L and price splitting', () => {
    expect(pnlQuoteCcy(1, 10e6, 11.0, 11.0025)).toBeCloseTo(25000, 6);
    expect(splitQuote(10.9985)).toEqual({ bigFigure: '10.99', pips: '85' });
  });
});

describe('dates', () => {
  it('Easter and Midsummer', () => {
    expect(easterSunday(2026)).toBe('2026-04-05');
    expect(easterSunday(2027)).toBe('2027-03-28');
    expect(midsummerEve(2026)).toBe('2026-06-19');
    expect(midsummerEve(2027)).toBe('2027-06-25');
  });
  it('spot is T+2 and skips weekends', () => {
    expect(spotDate('2026-11-26', 'EUR', 'SEK')).toBe('2026-11-30');
  });
  it('USD holiday on T+1 counts; on T+2 it pushes spot', () => {
    // Thanksgiving 2026-11-26.
    expect(spotDate('2026-11-25', 'USD', 'SEK')).toBe('2026-11-27');
    expect(spotDate('2026-11-24', 'USD', 'SEK')).toBe('2026-11-27');
  });
  it('Scandi Christmas pushes spot past the holidays', () => {
    expect(spotDate('2026-12-22', 'EUR', 'SEK')).toBe('2026-12-28');
    expect(isGoodDay('2026-06-05', ['EUR', 'DKK'])).toBe(false);
    expect(isGoodDay('2026-06-05', ['EUR', 'SEK'])).toBe(true);
  });
  it('end-end and modified following', () => {
    expect(tenorDate('2026-04-30', '1M', ['EUR', 'SEK'])).toBe('2026-05-29');
    expect(tenorDate('2026-03-30', '2M', ['EUR', 'SEK'])).toBe('2026-05-29');
    expect(tenorDate('2026-03-16', '1M', ['EUR', 'SEK'])).toBe('2026-04-16');
    expect(tenorDate('2026-03-16', '1W', ['EUR', 'SEK'])).toBe('2026-03-23');
  });
  it('O/N, T/N and S/N chain together', () => {
    const d = shortDates('2026-11-26', 'EUR', 'SEK');
    expect(d.ON.far).toBe(d.TN.near);
    expect(d.TN.far).toBe(d.SN.near);
    expect(d.TN.far).toBe('2026-11-30');
  });
});

describe('forwards & swaps', () => {
  const inp = { spot: 11, rBase: 0.02, rQuote: 0.0175, days: 91 };
  it('equal rates give no points; higher base rate gives negative points', () => {
    expect(forwardRate({ ...inp, rQuote: 0.02 })).toBeCloseTo(11, 12);
    expect(forwardPoints(inp)).toBeLessThan(0);
  });
  it('implied rates invert CIP', () => {
    const F = forwardRate(inp);
    expect(impliedQuoteRate(11, F, 0.02, 91)).toBeCloseTo(0.0175, 12);
    expect(impliedBaseRate(11, F, 0.0175, 91)).toBeCloseTo(0.02, 12);
    expect(cipBasisBp(11, forwardPoints(inp), 0.02, 0.0175, 91)).toBeCloseTo(0, 8);
  });
  it('a buy/sell swap nets to the points', () => {
    const s = fxSwapLegs('buy-sell', 10e6, 11, -6.8, '2026-11-30', '2027-03-01');
    expect(s.near.base + s.far.base).toBe(0);
    expect(s.netQuote).toBeCloseTo(10e6 * -6.8 * 0.0001, 6);
    expect(outright(11, -6.8)).toBeCloseTo(10.99932, 10);
  });
});

describe('options', () => {
  const base = { spot: 11, strike: 11.1, T: 0.25, vol: 0.07, rd: 0.0175, rf: 0.02 };
  it('put–call parity', () => {
    const F = gkForward(base);
    expect(gkPrice(base, 'call') - gkPrice(base, 'put')).toBeCloseTo(Math.exp(-base.rd * base.T) * (F - base.strike), 12);
  });
  it('ATM DNS strike has 50 delta, and the 25-delta strike reproduces its delta', () => {
    const F = gkForward(base);
    const K = atmDnsStrike(F, 0.07, 0.25);
    expect(forwardDelta({ ...base, strike: K }, 'call')).toBeCloseTo(0.5, 10);
    const K25 = strikeFromCallDelta(F, 0.08, 0.25, 0.25);
    expect(forwardDelta({ ...base, strike: K25, vol: 0.08 }, 'call')).toBeCloseTo(0.25, 8);
  });
  it('smile passes through the market quotes and is self-consistent on strikes', () => {
    const q = { atm: 0.07, rr25: 0.008, bf25: 0.003 };
    const w = wingVols(q);
    expect(volAtCallDelta(q, 0.25)).toBeCloseTo(w.call25, 12);
    expect(volAtCallDelta(q, 0.75)).toBeCloseTo(w.put25, 12);
    expect(volAtCallDelta(q, 0.5)).toBeCloseTo(0.07, 12);
    const F = 11;
    const K25 = strikeFromCallDelta(F, w.call25, 0.25, 0.25);
    expect(volAtStrike(q, F, 0.25, K25)).toBeCloseTo(w.call25, 6);
  });
});

describe('scandi simulations', () => {
  it('the peg holds near the central rate; pressure triggers intervention', () => {
    const calm = simulatePeg({ days: 250, seed: 1, pressure: 0, noise: 3, comfortPips: 40, strength: 0.6 });
    expect(Math.max(...calm.rate.map((x) => Math.abs(x - DKK_CENTRAL)))).toBeLessThan(0.006);
    const hot = simulatePeg({ days: 250, seed: 1, pressure: -4, noise: 3, comfortPips: 40, strength: 0.6 });
    expect(hot.intervention.some((x) => x !== 0)).toBe(true);
    expect(Math.max(...hot.rate.map((x) => Math.abs(x - DKK_CENTRAL)))).toBeLessThan(0.012);
  });
  it('regression recovers the NOK–oil beta', () => {
    const { oil, eurnok } = simulateNokOil(5000, 3, -0.25);
    expect(olsLine(oil, eurnok).beta).toBeCloseTo(-0.25, 1);
  });
  it('release reaction is finite and goes the way of the surprise', () => {
    const p = releaseReaction(2, 30, 0, 30, 5);
    expect(p.every(Number.isFinite)).toBe(true);
    expect(p[p.length - 1]).toBeGreaterThan(20);
  });
});

describe('broking', () => {
  const o = (id: number, bank: string, side: 'bid' | 'offer', price: number, amount: number): Order => ({ id, bank, side, price, amount, time: id });
  it('picture shows best bid and offer; a crossing bid lifts the offer at the offer price', () => {
    let book: Order[] = [o(1, 'A', 'bid', 10.995, 20), o(2, 'B', 'offer', 11.0005, 30), o(3, 'C', 'bid', 10.996, 10)];
    expect(picture(book).bid?.bank).toBe('C');
    const r = addOrder(book, o(4, 'D', 'bid', 11.001, 50));
    expect(r.trades).toEqual([{ buyer: 'D', seller: 'B', price: 11.0005, amount: 30, aggressor: 'D' }]);
    book = r.book;
    expect(picture(book).bid?.bank).toBe('D');
    expect(picture(book).bid?.amount).toBe(20);
  });
  it('a bank does not trade with itself', () => {
    const r = addOrder([o(1, 'A', 'offer', 11, 10)], o(2, 'A', 'bid', 11, 10));
    expect(r.trades).toEqual([]);
  });
  it('summary VWAP and swap brokerage', () => {
    const s = summarise([
      { pair: 'EURSEK', buyer: 'A', seller: 'B', amount: 10, price: 11, fee: 10 },
      { pair: 'EURSEK', buyer: 'C', seller: 'B', amount: 30, price: 11.004, fee: 30 },
    ]);
    expect(s[0].vwap).toBeCloseTo(11.003, 12);
    expect(s[0].volume).toBe(40);
    expect(swapBrokerage(100, 1, 20, 0.5)).toBeCloseTo(50, 12);
    expect(toCsv(['a', 'b'], [[1, 'x,y']])).toBe('a,b\n1,"x,y"');
  });
  it('ticket validation catches the classic errors', () => {
    const good = { tradeDate: '2026-11-26', valueDate: '2026-11-30', base: 'EUR' as const, quote: 'SEK' as const, buyer: 'A', seller: 'B', amount: 10, rate: 11.0012, counterAmount: 110.012, product: 'spot' as const };
    expect(validateTicket(good, 11)).toEqual([]);
    expect(validateTicket({ ...good, rate: 1.10012, counterAmount: 11.0012 }, 11).length).toBe(1);
    expect(validateTicket({ ...good, valueDate: '2026-11-27' }, 11).length).toBe(1);
    expect(validateTicket({ ...good, seller: 'A' }, 11).length).toBe(1);
  });
});
