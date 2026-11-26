import { useState } from 'react';
import { Chart, line, palette } from '../components/Chart';
import { Playground, Slider, Stats, Toggle, num, pct } from '../components/Controls';
import { TexBlock } from '../components/Formula';
import { CodeRef, Example, InPlainWords, InterviewCorner, LessonFooter, LessonHeader, Note, OnTheJob, Quiz, Section, Symbols, Takeaways, Term, TryThis } from '../components/Lesson';
import { dayBasis, depoRates, pairById, pairs, type Ccy } from '../data/markets';
import { addDays, badDayReason, daysBetween, isGoodDay, shortDates, spotDate, tenorDate, weekdayName } from '../models/dates';
import { curveTenors, forwardPoints, forwardRate, outright } from '../models/forwards';

const tenors = ['1W', '2W', '1M', '2M', '3M', '6M', '9M', '1Y'];
const presets: { label: string; date: string; pair: string }[] = [
  { label: 'A normal Thursday', date: '2026-11-26', pair: 'EURSEK' },
  { label: 'Before Scandi Christmas', date: '2026-12-22', pair: 'EURSEK' },
  { label: 'Danish Constitution Day', date: '2026-06-03', pair: 'EURDKK' },
  { label: 'US Thanksgiving in USD/SEK', date: '2026-11-24', pair: 'USDSEK' },
  { label: 'Spot at month-end', date: '2026-04-28', pair: 'EURNOK' },
];

export default function Forwards() {
  // ── Dates ──
  const [trade, setTrade] = useState('2026-11-26');
  const [pairId, setPairId] = useState('EURSEK');
  const pair = pairById(pairId);
  const ccys: Ccy[] = [pair.base, pair.quote];
  const valid = /^\d{4}-\d{2}-\d{2}$/.test(trade);
  const spot = valid ? spotDate(trade, pair.base, pair.quote) : '';
  const sd = valid ? shortDates(trade, pair.base, pair.quote) : null;
  // Days skipped between trade and spot, with the reason.
  const skipped: { d: string; why: string }[] = [];
  if (valid) for (let d = addDays(trade, 1); d < spot; d = addDays(d, 1)) {
    const why = badDayReason(d, ccys);
    if (why) skipped.push({ d, why });
  }

  // ── CIP ──
  const [fwdPair, setFwdPair] = useState('EURSEK');
  const fp = pairById(fwdPair);
  const [rB, setRB] = useState(depoRates[fp.base]);
  const [rQ, setRQ] = useState(depoRates[fp.quote]);
  const [days, setDays] = useState(91);
  const inp = { spot: fp.spot, rBase: rB, rQuote: rQ, days, basisBase: dayBasis[fp.base], basisQuote: dayBasis[fp.quote] };
  const F = forwardRate(inp);
  const pts = forwardPoints(inp);
  const choosePair = (id: string) => {
    const p = pairById(id);
    setFwdPair(id);
    setRB(depoRates[p.base]);
    setRQ(depoRates[p.quote]);
  };

  // ── Points to outright ──
  const [ptsBid, setPtsBid] = useState(-70.5);
  const [ptsAsk, setPtsAsk] = useState(-68.5);
  const spotBid = 10.999;
  const spotAsk = 11.001;

  return (
    <article>
      <LessonHeader id="forwards" />

      <Section title="1. Value dates: when the money moves">
        <InPlainWords>
          An FX trade is agreed today but the currencies change hands later, on the <Term name="Value date">value date</Term>.
          For <Term name="Spot">spot</Term> that is two good business days after the trade date (<Term name="T+2">T+2</Term>). A
          good business day is a day when banks are open in <em>both</em> currencies’ countries. A Swedish holiday therefore moves
          EUR/SEK spot, a Danish one moves EUR/DKK spot, and the Scandi countries have quite a few holidays that the rest of Europe
          does not. Booking the wrong value date is one of the classic trainee errors.
        </InPlainWords>
        <div className="sector-picker">
          <Toggle label="Scenario" value={presets.find((p) => p.date === trade && p.pair === pairId)?.label ?? ''} onChange={(v) => { const p = presets.find((x) => x.label === v)!; setTrade(p.date); setPairId(p.pair); }} options={presets.map((p) => ({ value: p.label, label: p.label }))} />
        </div>
        <div className="form-grid">
          <label>Trade date<input type="date" value={trade} onChange={(e) => setTrade(e.target.value)} /></label>
          <label>Pair<select value={pairId} onChange={(e) => setPairId(e.target.value)}>{pairs.map((p) => <option key={p.id} value={p.id}>{p.base}/{p.quote}</option>)}</select></label>
        </div>
        {valid && sd && (
          <>
            <Stats
              items={[
                { label: 'Trade date', value: `${weekdayName(trade)} ${trade.slice(5)}`, hint: isGoodDay(trade, ccys) ? '' : 'not a good day itself' },
                { label: 'Tom (T+1)', value: `${weekdayName(sd.TN.near)} ${sd.TN.near.slice(5)}` },
                { label: 'Spot', value: `${weekdayName(spot)} ${spot.slice(5)}`, hint: `${daysBetween(trade, spot)} calendar days after trade` },
              ]}
            />
            {skipped.length > 0 && (
              <Note title="Days skipped">
                {skipped.map((s) => `${weekdayName(s.d)} ${s.d}: ${s.why}`).join(' · ')}
              </Note>
            )}
            <div className="table-wrap">
              <table className="data">
                <thead><tr><th>Tenor</th><th>Value date</th><th>Day</th><th>Days from spot</th></tr></thead>
                <tbody>
                  {tenors.map((t) => {
                    const d = tenorDate(spot, t, ccys);
                    return (
                      <tr key={t}><td>{t}</td><td>{d}</td><td>{weekdayName(d)}</td><td>{daysBetween(spot, d)}</td></tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </>
        )}
        <TryThis
          items={[
            'Pick “Before Scandi Christmas”: a EUR/SEK trade on 22 December values on the 28th, because 24–26 December are closed in Sweden and the 26th–27th is a weekend.',
            'Pick “Danish Constitution Day” (5 June): EUR/DKK spot skips it, but switch the pair to EUR/SEK and it does not.',
            'Pick “US Thanksgiving”: a US holiday on T+1 does not count for USD/SEK, but a US holiday on the spot date pushes spot out.',
            'Pick “Spot at month-end”. Spot lands on the last good day of April, so every monthly tenor lands on the last good day of its month: the end-end rule.',
          ]}
        />
        <Note title="The two rules for forward dates">
          <strong>Modified following</strong>: if a forward date is not a good day, move to the next good day, unless that takes
          you into the next month, in which case move back. <strong>End-end</strong>: if spot is the last good day of a month, the
          monthly forwards are the last good day of their months. The calendars in this app are simplified to the main bank
          holidays; desks use the official settlement calendars.
        </Note>
        <CodeRef file="src/models/dates.ts" />
      </Section>

      <Section title="2. Forwards and covered interest parity">
        <p>
          A <Term name="Outright forward">forward</Term> fixes today the rate for an exchange on a later date. Its price is not a
          forecast: it follows from interest rates by <Term name="Covered interest parity">covered interest parity</Term>. A bank
          can always build a forward itself: borrow one currency, change it at spot, deposit the other. The forward must cost the
          same, or there would be free money.
        </p>
        <TexBlock>{String.raw`F = S \times \frac{1 + r_{q}\,\frac{d}{B_q}}{1 + r_{b}\,\frac{d}{B_b}}, \qquad \text{points} = \frac{F - S}{0.0001} \approx S\,(r_q - r_b)\,\frac{d}{360}\times 10^4`}</TexBlock>
        <Symbols
          items={[
            ['S, F', 'Spot and forward rate (quote currency per base)'],
            ['r_q, r_b', 'Money-market rates of the quote and base currency'],
            ['d', 'Days from spot to the forward date'],
            ['B', 'Day-count basis: 360 for EUR, USD and the Scandis, 365 for GBP'],
          ]}
        />
        <div className="sector-picker">
          <Toggle label="Pair" value={fwdPair} onChange={choosePair} options={pairs.filter((p) => p.id !== 'USDDKK').map((p) => ({ value: p.id, label: `${p.base}/${p.quote}` }))} />
        </div>
        <Playground
          controls={
            <>
              <Slider label={`${fp.base} rate`} value={rB} min={-0.01} max={0.06} step={0.0005} onChange={setRB} format={(v) => pct(v, 2)} />
              <Slider label={`${fp.quote} rate`} value={rQ} min={-0.01} max={0.06} step={0.0005} onChange={setRQ} format={(v) => pct(v, 2)} />
              <Slider label="Days from spot" value={days} min={1} max={365} step={1} onChange={setDays} format={(v) => `${v}d`} />
            </>
          }
        >
          <Stats
            items={[
              { label: 'Spot', value: num(fp.spot, 4) },
              { label: 'Forward', value: num(F, 4) },
              { label: 'Forward points', value: num(pts, 1), hint: pts < 0 ? `${fp.base} at a forward discount` : `${fp.base} at a forward premium` },
              { label: 'Rule of thumb', value: num(fp.spot * (rQ - rB) * (days / 360) * 1e4, 1), hint: 'spot × Δr × d/360' },
            ]}
          />
          <Chart
            data={[
              line(curveTenors.map((t) => t.tenor), curveTenors.map((t) => forwardPoints({ ...inp, days: t.days })), 'Points at these rates', { line: { color: palette[0], width: 3 }, mode: 'lines+markers' }),
              line(curveTenors.map((t) => t.tenor), curveTenors.map((t) => forwardPoints({ ...inp, rQuote: rQ + 0.005, days: t.days })), `${fp.quote} rate +0.5%`, { line: { color: palette[1], dash: 'dash' } }),
              line(curveTenors.map((t) => t.tenor), curveTenors.map((t) => forwardPoints({ ...inp, rBase: rB + 0.005, days: t.days })), `${fp.base} rate +0.5%`, { line: { color: palette[2], dash: 'dot' } }),
            ]}
            x="Tenor"
            y="Forward points (pips)"
            height={300}
          />
        </Playground>
        <Example>
          EUR/SEK spot 11.0000, EUR 2.00%, SEK 1.75%, 91 days. F = 11 × (1 + 0.0175 × 91/360) ÷ (1 + 0.02 × 91/360) = 10.9931, so
          3-month points are about −69. Euros earn more interest, so you get fewer kronor for them forward: the higher-yielding
          currency trades at a <Term name="Forward discount">forward discount</Term>.
        </Example>
        <TryThis
          items={[
            'Set both rates equal: the points vanish at every tenor.',
            'Pick EUR/NOK. NOK rates are above EUR rates, so points are positive: EUR is at a forward premium against NOK.',
            'Raise the SEK rate by 0.5% (dashed line). EUR/SEK points rise at every tenor, more at longer ones. A Riksbank surprise moves the whole swap curve; Module 3.',
          ]}
        />
      </Section>

      <Section title="3. From points to an outright">
        <p>
          Forwards are quoted as two-way <Term name="Forward points">points</Term> added to spot. The outright bid is spot bid +
          points bid, the outright offer is spot offer + points offer. Screens show the sign, but in voice markets the minus is
          often dropped: the rule is that if the left-hand number is bigger than the right, the points are negative and you{' '}
          <em>subtract</em> them.
        </p>
        <Playground
          controls={
            <>
              <Slider label="Points bid" value={ptsBid} min={-120} max={0} step={0.5} onChange={(v) => { setPtsBid(v); if (v > ptsAsk) setPtsAsk(v); }} format={(v) => v.toFixed(1)} />
              <Slider label="Points offer" value={ptsAsk} min={-120} max={0} step={0.5} onChange={(v) => { setPtsAsk(v); if (v < ptsBid) setPtsBid(v); }} format={(v) => v.toFixed(1)} />
            </>
          }
        >
          <div className="picture">
            <span>3M EUR/SEK {Math.abs(ptsBid).toFixed(1)} / {Math.abs(ptsAsk).toFixed(1)}</span>
            <small>as said on the desk: left bigger than right → subtract</small>
          </div>
          <Stats
            items={[
              { label: 'Spot', value: `${spotBid.toFixed(4)} / ${spotAsk.toFixed(4)}` },
              { label: 'Outright bid', value: outright(spotBid, ptsBid).toFixed(5) },
              { label: 'Outright offer', value: outright(spotAsk, ptsAsk).toFixed(5) },
              { label: 'Outright spread', value: `${((outright(spotAsk, ptsAsk) - outright(spotBid, ptsBid)) / 1e-4).toFixed(1)} pips` },
            ]}
          />
        </Playground>
        <OnTheJob>
          Corporate clients hedge with outrights through their banks, and the banks cover the interest-rate part with FX swaps in
          the interbank market. That is why a Scandi broking desk mostly quotes <strong>points</strong>, not outrights: the spot
          part is traded separately, often electronically.
        </OnTheJob>
      </Section>

      <Takeaways
        items={[
          'Spot values T+2 good business days; a holiday in either currency skips the day. USD on T+1 is the exception.',
          'Forward dates use modified following and the end-end rule.',
          'Forwards come from interest rates (covered interest parity), not from forecasts.',
          'Points ≈ spot × rate difference × days/360. The higher-yielding currency trades at a forward discount.',
          'Outright = spot + points; if the left number is bigger, the points are negative.',
        ]}
      />
      <InterviewCorner id="forwards" />
      <Quiz
        questions={[
          {
            q: 'A EUR/SEK trade is done on a Thursday. Friday is a Swedish holiday. When is spot?',
            options: ['Friday', 'Monday', 'Tuesday', 'Wednesday'],
            answer: 2,
            why: 'Friday is not a good day, the weekend is skipped, so Monday is T+1 and Tuesday is T+2.',
          },
          {
            q: 'USD rates are above SEK rates. USD/SEK forward points are…',
            options: ['Positive', 'Negative', 'Zero', 'It depends on the outlook'],
            answer: 1,
            why: 'The base currency (USD) yields more, so it trades at a forward discount: negative points.',
          },
          {
            q: 'Spot 7.4600 / 7.4602, 6M points 8.2 / 7.6. The outright offer is…',
            options: ['7.46096', '7.45944', '7.45938', '7.46102'],
            answer: 1,
            why: 'Left bigger than right → the points are −8.2 / −7.6. Offer = 7.4602 − 0.00076 = 7.45944.',
          },
        ]}
      />
      <LessonFooter id="forwards" />
    </article>
  );
}
