import { useState } from 'react';
import { Playground, Slider, Stats, Toggle } from '../components/Controls';
import { CodeRef, Example, InPlainWords, InterviewCorner, LessonFooter, LessonHeader, Note, OnTheJob, Quiz, Section, Takeaways, Term, TryThis } from '../components/Lesson';
import { pairById, type Ccy } from '../data/markets';
import { brokerage, summarise, swapBrokerage, toCsv, validateTicket, type BlotterRow, type Ticket } from '../models/broking';
import { spotDate, tenorDate } from '../models/dates';
import { makeUniform } from '../models/math/rng';

const money = (x: number) => Math.round(x).toLocaleString('en-US');
const banks = ['Bank A', 'Bank B', 'Bank C', 'Bank D', 'Bank E'];
const ticketPairs = ['EURSEK', 'EURNOK', 'EURDKK', 'USDSEK', 'USDNOK'];
const TRADE_DATE = '2026-11-26';

const goodTicket: Ticket = { tradeDate: TRADE_DATE, valueDate: spotDate(TRADE_DATE, 'EUR', 'SEK'), base: 'EUR', quote: 'SEK', buyer: 'Bank E', seller: 'Bank D', amount: 30, rate: 10.9955, counterAmount: 329.865, product: 'spot' };
const errorPresets: { label: string; t: Ticket }[] = [
  { label: 'Clean ticket', t: goodTicket },
  { label: 'Fat finger', t: { ...goodTicket, rate: 1.09955, counterAmount: 32.9865 } },
  { label: 'Wrong value date', t: { ...goodTicket, valueDate: '2026-11-27' } },
  { label: 'Same name twice', t: { ...goodTicket, seller: 'Bank E' } },
  { label: 'Counter-amount typo', t: { ...goodTicket, counterAmount: 329.685 } },
];

/** A simulated day's blotter: 24 trades across pairs, deterministic. */
function makeBlotter(): BlotterRow[] {
  const u = makeUniform(42);
  const rows: BlotterRow[] = [];
  for (let i = 0; i < 24; i++) {
    const pairId = ticketPairs[Math.floor(u() * ticketPairs.length)];
    const p = pairById(pairId);
    const buyer = banks[Math.floor(u() * banks.length)];
    let seller = banks[Math.floor(u() * banks.length)];
    if (seller === buyer) seller = banks[(banks.indexOf(buyer) + 1) % banks.length];
    const amount = [10, 20, 25, 30, 50, 75, 100][Math.floor(u() * 7)];
    const price = Math.round((p.spot + (u() - 0.5) * p.spot * 0.004) * 1e4) / 1e4;
    rows.push({ pair: `${p.base}/${p.quote}`, buyer, seller, amount, price, fee: brokerage(amount, 6) * 2 });
  }
  return rows;
}
const blotter = makeBlotter();

export default function Booking() {
  // ── Ticket ──
  const [t, setT] = useState<Ticket>(goodTicket);
  const set = <K extends keyof Ticket>(k: K, v: Ticket[K]) => setT((x) => ({ ...x, [k]: v }));
  const pairId = `${t.base}${t.quote}`;
  const market = pairById(pairId).spot;
  const errors = validateTicket(t, market);
  const choosePair = (id: string) => {
    const p = pairById(id);
    setT((x) => ({ ...x, base: p.base as Ccy, quote: p.quote as Ccy, rate: p.spot, counterAmount: Math.round(x.amount * p.spot * 1e4) / 1e4, valueDate: x.product === 'spot' ? spotDate(x.tradeDate, p.base, p.quote) : x.valueDate }));
  };

  // ── Brokerage ──
  const [spotAmt, setSpotAmt] = useState(50);
  const [spotFee, setSpotFee] = useState(6);
  const [swapAmt, setSwapAmt] = useState(200);
  const [swapDays, setSwapDays] = useState(91);
  const [swapFee, setSwapFee] = useState(20);
  const [swapMin, setSwapMin] = useState(1);

  // ── Blotter ──
  const [view, setView] = useState<'pair' | 'client'>('pair');
  const byPair = summarise(blotter);
  const clients = banks.map((b) => {
    const mine = blotter.filter((r) => r.buyer === b || r.seller === b);
    return { bank: b, trades: mine.length, volume: mine.reduce((s, r) => s + r.amount, 0), fees: mine.reduce((s, r) => s + r.fee / 2, 0) };
  });
  const download = () => {
    const csv = toCsv(['pair', 'buyer', 'seller', 'amount_m', 'price', 'brokerage_eur'], blotter.map((r) => [r.pair, r.buyer, r.seller, r.amount, r.price.toFixed(4), r.fee]));
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `blotter-${TRADE_DATE}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const confirmText = `${t.tradeDate} · ${t.product.toUpperCase()} ${t.base}/${t.quote}
${t.buyer} BUYS ${t.base} ${money(t.amount * 1e6)}
${t.seller} SELLS ${t.base} ${money(t.amount * 1e6)}
Rate ${t.rate}  ·  ${t.quote} ${money(t.counterAmount * 1e6)}
Value date ${t.valueDate}`;

  return (
    <article>
      <LessonHeader id="booking" />

      <Section title="1. The trade ticket">
        <InPlainWords>
          The moment a trade is done, it must be <Term name="Booking">booked</Term>: entered into the firm’s system with every
          detail, so both banks get a <Term name="Confirmation">confirmation</Term> and the trade can settle. As a trainee this is
          your main job at first, and it is where most of the desk’s expensive mistakes are made or caught. A wrong digit, a
          swapped buyer and seller, or the wrong value date can cost more than a month’s brokerage. Fill in the ticket below, or
          load one of the classic mistakes and see the checks catch it.
        </InPlainWords>
        <div className="sector-picker">
          <Toggle label="Load" value={errorPresets.find((p) => JSON.stringify(p.t) === JSON.stringify(t))?.label ?? ''} onChange={(v) => setT(errorPresets.find((p) => p.label === v)!.t)} options={errorPresets.map((p) => ({ value: p.label, label: p.label }))} />
        </div>
        <div className="form-grid">
          <label>Trade date<input type="date" value={t.tradeDate} onChange={(e) => set('tradeDate', e.target.value)} /></label>
          <label>Product<select value={t.product} onChange={(e) => set('product', e.target.value as Ticket['product'])}><option value="spot">Spot</option><option value="forward">Outright forward</option></select></label>
          <label>Value date<input type="date" value={t.valueDate} onChange={(e) => set('valueDate', e.target.value)} /></label>
          <label>Pair<select value={pairId} onChange={(e) => choosePair(e.target.value)}>{ticketPairs.map((p) => <option key={p} value={p}>{p.slice(0, 3)}/{p.slice(3)}</option>)}</select></label>
          <label>Buyer of {t.base}<select value={t.buyer} onChange={(e) => set('buyer', e.target.value)}>{banks.map((b) => <option key={b}>{b}</option>)}</select></label>
          <label>Seller of {t.base}<select value={t.seller} onChange={(e) => set('seller', e.target.value)}>{banks.map((b) => <option key={b}>{b}</option>)}</select></label>
          <label>Amount ({t.base} m)<input type="number" step="any" value={t.amount} onChange={(e) => set('amount', Number(e.target.value))} /></label>
          <label>Rate<input type="number" step="any" value={t.rate} onChange={(e) => set('rate', Number(e.target.value))} /></label>
          <label>Counter-amount ({t.quote} m)<input type="number" step="any" value={t.counterAmount} onChange={(e) => set('counterAmount', Number(e.target.value))} /></label>
        </div>
        <ul className="check-list">
          {errors.length === 0 ? <li className="ok">✓ All checks pass. Ready to confirm.</li> : errors.map((e) => <li key={e} className="bad">✗ {e}</li>)}
        </ul>
        <div className="grid-2">
          <pre className="note-out">{confirmText}</pre>
          <div className="muted" style={{ fontSize: 14 }}>
            Spot for this trade date: <strong>{spotDate(t.tradeDate, t.base, t.quote)}</strong>. 1M forward:{' '}
            <strong>{tenorDate(spotDate(t.tradeDate, t.base, t.quote), '1M', [t.base, t.quote])}</strong>. Market mid (illustrative): {market}.
          </div>
        </div>
        <TryThis
          items={[
            'Load “Fat finger”: 1.09955 instead of 10.9955. The rate check catches it because it is miles from the market. A typo of a few pips would not be caught; only matching against the banks’ confirmations does that.',
            'Change the product to forward and keep the spot value date: a forward must value after spot.',
            'Set the trade date to 2026-12-22. The ticket’s value date is now wrong; find the right one in Module 2.',
          ]}
        />
        <CodeRef file="src/models/broking.ts">validateTicket() holds the checks.</CodeRef>
      </Section>

      <Section title="2. Brokerage">
        <p>
          Brokerage is charged to both sides. Spot is usually a fee per million. Swaps are often charged per million scaled by
          tenor, with a minimum, because a longer swap carries more interest-rate value. All numbers here are illustrative.
        </p>
        <Playground
          controls={
            <>
              <Slider label="Spot trade" value={spotAmt} min={5} max={500} step={5} onChange={setSpotAmt} format={(v) => `€${v}m`} />
              <Slider label="Spot fee per million" value={spotFee} min={1} max={20} step={0.5} onChange={setSpotFee} format={(v) => `€${v}`} />
              <Slider label="Swap amount" value={swapAmt} min={10} max={1000} step={10} onChange={setSwapAmt} format={(v) => `€${v}m`} />
              <Slider label="Swap length" value={swapDays} min={1} max={365} step={1} onChange={setSwapDays} format={(v) => `${v}d`} />
              <Slider label="Swap fee per million per year" value={swapFee} min={5} max={60} step={1} onChange={setSwapFee} format={(v) => `€${v}`} />
              <Slider label="Minimum per million" value={swapMin} min={0} max={5} step={0.25} onChange={setSwapMin} format={(v) => `€${v}`} />
            </>
          }
        >
          <Stats
            items={[
              { label: 'Spot brokerage, each side', value: `€${money(brokerage(spotAmt, spotFee))}` },
              { label: 'Swap brokerage, each side', value: `€${money(swapBrokerage(swapAmt, swapDays, swapFee, swapMin))}` },
              { label: 'Minimum applies?', value: (swapFee * swapDays) / 360 < swapMin ? 'Yes' : 'No', hint: `scaled fee €${((swapFee * swapDays) / 360).toFixed(2)}/m` },
            ]}
          />
        </Playground>
        <Example>
          A €200m 3-month swap at €20 per million per year: 200 × 20 × 91/360 = €1,011 per side. The same amount T/N (1 day) would be
          200 × 20/360 = €11, so the €1 minimum per million kicks in: €200 per side. Brokerage invoices go out monthly, built from
          exactly these lines, so every booked trade has to be right.
        </Example>
      </Section>

      <Section title="3. Collating data for clients">
        <p>
          “Sending information to clients and collating data” mostly means this: at the end of the day (or month), turn the{' '}
          <Term name="Blotter">blotter</Term> into a summary a bank can use, such as their volumes, brokerage and the{' '}
          <Term name="VWAP">VWAP</Term> of the day’s trades. This is a simulated day of 24 trades.
        </p>
        <div className="sector-picker">
          <Toggle label="Summarise by" value={view} onChange={setView} options={[{ value: 'pair', label: 'Pair' }, { value: 'client', label: 'Client' }]} />
          <button type="button" className="button" onClick={download}>Download the blotter as CSV</button>
        </div>
        <div className="table-wrap">
          {view === 'pair' ? (
            <table className="data">
              <thead><tr><th>Pair</th><th>Trades</th><th>Volume (m)</th><th>VWAP</th><th>High</th><th>Low</th><th>Brokerage (€)</th></tr></thead>
              <tbody>
                {byPair.map((s) => <tr key={s.pair}><td>{s.pair}</td><td>{s.trades}</td><td>{s.volume}</td><td>{s.vwap.toFixed(4)}</td><td>{s.high.toFixed(4)}</td><td>{s.low.toFixed(4)}</td><td>{money(s.fees)}</td></tr>)}
              </tbody>
            </table>
          ) : (
            <table className="data">
              <thead><tr><th>Client</th><th>Trades</th><th>Volume (m)</th><th>Their brokerage (€)</th><th>Share of desk volume</th></tr></thead>
              <tbody>
                {clients.map((c) => <tr key={c.bank}><td>{c.bank}</td><td>{c.trades}</td><td>{c.volume}</td><td>{money(c.fees)}</td><td>{((c.volume / (2 * blotter.reduce((s, r) => s + r.amount, 0))) * 100).toFixed(1)}%</td></tr>)}
              </tbody>
            </table>
          )}
        </div>
        <TryThis
          items={[
            'Download the CSV and rebuild the “by pair” table in Excel with a pivot table, then with SUMIFS. Both should match to the cent.',
            'Compute one VWAP by hand: Σ(price × amount) / Σ amount for one pair.',
          ]}
        />
      </Section>

      <Section title="4. The Excel you will use">
        <div className="table-wrap">
          <table className="data">
            <thead><tr><th>Task</th><th className="wrap">Formula</th></tr></thead>
            <tbody>
              <tr><td>Spot date (T+2, with a holiday list)</td><td className="wrap"><code>=WORKDAY.INTL(TradeDate, 2, 1, Holidays)</code></td></tr>
              <tr><td>Forward rate</td><td className="wrap"><code>=Spot*(1+RateQ*Days/360)/(1+RateB*Days/360)</code></td></tr>
              <tr><td>Forward points</td><td className="wrap"><code>=(Fwd-Spot)*10000</code></td></tr>
              <tr><td>Cross rate (NOK/SEK)</td><td className="wrap"><code>=EURSEK/EURNOK</code>, bid <code>=EURSEK_bid/EURNOK_ask</code></td></tr>
              <tr><td>Volume by client and pair</td><td className="wrap"><code>=SUMIFS(Amount, Buyer, B2, Pair, C1) + SUMIFS(Amount, Seller, B2, Pair, C1)</code></td></tr>
              <tr><td>VWAP</td><td className="wrap"><code>=SUMPRODUCT((Pair=C1)*Price*Amount)/SUMIFS(Amount, Pair, C1)</code></td></tr>
              <tr><td>Look up a client’s fee schedule</td><td className="wrap"><code>=XLOOKUP(Client, Fees[Client], Fees[PerMillion])</code></td></tr>
              <tr><td>Check confirmations match</td><td className="wrap"><code>=IF(ABS(OurAmt-TheirAmt)&lt;0.01, "OK", "CHECK")</code></td></tr>
            </tbody>
          </table>
        </div>
        <Note title="Speed matters">
          Learn the keyboard shortcuts (Ctrl+Shift+L filters, Ctrl+T tables, Alt+= sum, F4 to lock references) and keep every sheet
          checkable: totals that should tie to the confirmations, and a column flagging anything that does not. A tidy spreadsheet
          you can explain is worth more than a clever one.
        </Note>
        <OnTheJob>
          “Proficient with Excel” in a broking ad means: you can take a messy trade export and produce a clean client summary
          quickly, without errors, and it ties out. Practise exactly that with the CSV above before the interview.
        </OnTheJob>
      </Section>

      <Takeaways
        items={[
          'Book immediately and completely: counterparties, direction, amount, rate, counter-amount, value date, brokerage.',
          'System checks catch fat fingers and bad dates; only matching against the banks’ confirmations catches small typos.',
          'Spot brokerage is per million; swap brokerage is often per million scaled by tenor, with a minimum.',
          'Client data = blotter → summaries: volume, VWAP, high/low, brokerage.',
          'Excel: WORKDAY.INTL, SUMIFS, SUMPRODUCT, XLOOKUP and pivot tables cover most of the job.',
        ]}
      />
      <InterviewCorner id="booking" />
      <Quiz
        questions={[
          {
            q: '€25m EUR/SEK at 10.9960. The counter-amount is…',
            options: ['SEK 274.90m', 'SEK 274.89m', 'SEK 2.749bn', 'SEK 27.49m'],
            answer: 0,
            why: '25 × 10.996 = 274.9, so SEK 274,900,000.',
          },
          {
            q: 'Which booking error is the system’s rate-tolerance check least likely to catch?',
            options: ['1.0996 instead of 10.996', 'Rate typed as 109.96', 'A missing digit in the amount: 2.5m instead of 25m', 'Rate typed as 0'],
            answer: 2,
            why: 'The amount is not checked against any market level. Only the counterparty’s confirmation catches it, which is why matching confirmations quickly matters.',
          },
          {
            q: 'Prices 11.00 (10m) and 11.01 (30m). The VWAP is…',
            options: ['11.005', '11.0075', '11.0025', '11.01'],
            answer: 1,
            why: '(11.00 × 10 + 11.01 × 30) / 40 = 11.0075.',
          },
        ]}
      />
      <LessonFooter id="booking" />
    </article>
  );
}
