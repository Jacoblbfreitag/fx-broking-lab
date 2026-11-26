import { useState } from 'react';
import type { Data } from 'plotly.js';
import { Chart, line, palette } from '../components/Chart';
import { Playground, Slider, Stats, Toggle, num, pct } from '../components/Controls';
import { TexBlock } from '../components/Formula';
import { CodeRef, Example, InPlainWords, InterviewCorner, LessonFooter, LessonHeader, Note, OnTheJob, Quiz, Section, Symbols, Takeaways, Term, TryThis } from '../components/Lesson';
import { depoRates } from '../data/markets';
import { addDays, daysBetween, shortDates, weekdayName } from '../models/dates';
import { curveTenors, forwardPoints, fxSwapLegs, impliedQuoteRate, outright } from '../models/forwards';

const money = (x: number) => Math.round(x).toLocaleString('en-US');

export default function Swaps() {
  // ── The two legs ──
  const [side, setSide] = useState<'buy-sell' | 'sell-buy'>('sell-buy');
  const [notional, setNotional] = useState(100);
  const [pts, setPts] = useState(-69);
  const spot = 11.0;
  const legs = fxSwapLegs(side, notional * 1e6, spot, pts, '2026-11-30', '2027-03-01');

  // ── Short dates ──
  const trade = '2026-11-26';
  const sd = shortDates(trade, 'EUR', 'SEK');
  const tnDays = daysBetween(sd.TN.near, sd.TN.far);
  const [rollAmount, setRollAmount] = useState(50);
  const tnPts = forwardPoints({ spot, rBase: depoRates.EUR, rQuote: depoRates.SEK, days: tnDays });

  // ── Curve, implied yield and basis ──
  const [rEur, setREur] = useState(0.02);
  const [rUsd, setRUsd] = useState(0.0375);
  const [basis, setBasis] = useState(-15);
  const eurusd = 1.15;
  // Market points: what you get if USD is "more expensive" by the basis (negative EUR basis = paying up for USD).
  const marketPoints = (d: number) => forwardPoints({ spot: eurusd, rBase: rEur, rQuote: rUsd - basis / 1e4, days: d });
  const theoPoints = (d: number) => forwardPoints({ spot: eurusd, rBase: rEur, rQuote: rUsd, days: d });

  // ── Turn of year ──
  const [turnBp, setTurnBp] = useState(150);
  const turnDays = Array.from({ length: 21 }, (_, i) => addDays('2026-12-21', i));
  const onRate = (d: string) => depoRates.USD + (d === '2026-12-31' ? turnBp / 1e4 : 0);

  return (
    <article>
      <LessonHeader id="swaps" />

      <Section title="1. Two trades in one">
        <InPlainWords>
          An <Term name="FX swap">FX swap</Term> is a spot (or near) trade and a forward trade in the opposite direction, done
          together. A Swedish bank that has kronor but needs euros for three months
          <strong> buys</strong> EUR against SEK for spot and <strong>sells</strong> them back in three months: a buy/sell swap. Because the
          amounts are the same, the exchange-rate risk cancels out. What is left is the difference in interest between the two
          currencies, shown in the <Term name="Swap points">swap points</Term>. That is why FX swaps are really a money-market
          product, and why they make up most of what a Scandi FX desk brokers.
        </InPlainWords>
        <Playground
          controls={
            <>
              <Toggle label="Side (from the bank’s view, in EUR)" value={side} onChange={setSide} options={[{ value: 'buy-sell', label: 'Buy/sell EUR' }, { value: 'sell-buy', label: 'Sell/buy EUR' }]} />
              <Slider label="Amount" value={notional} min={10} max={500} step={10} onChange={setNotional} format={(v) => `€${v}m`} />
              <Slider label="3M swap points" value={pts} min={-150} max={50} step={0.5} onChange={setPts} format={(v) => v.toFixed(1)} />
            </>
          }
        >
          <div className="table-wrap">
            <table className="data">
              <thead><tr><th>Leg</th><th>Value date</th><th>Rate</th><th>EUR</th><th>SEK</th></tr></thead>
              <tbody>
                {[['Near (spot)', legs.near], ['Far (3M)', legs.far]].map(([name, l]) => {
                  const leg = l as typeof legs.near;
                  return (
                    <tr key={name as string}>
                      <td>{name as string}</td>
                      <td>{leg.date}</td>
                      <td>{leg.rate.toFixed(4)}</td>
                      <td className={leg.base >= 0 ? 'pos' : 'neg'}>{money(leg.base)}</td>
                      <td className={leg.quote >= 0 ? 'pos' : 'neg'}>{money(leg.quote)}</td>
                    </tr>
                  );
                })}
                <tr style={{ fontWeight: 700 }}><td>Net</td><td /><td /><td>0</td><td className={legs.netQuote >= 0 ? 'pos' : 'neg'}>{money(legs.netQuote)}</td></tr>
              </tbody>
            </table>
          </div>
        </Playground>
        <p>
          The net SEK amount is the swap points × notional: it is the interest differential for three months, paid or received
          through the exchange rates. Here, the side that <em>sells</em> EUR near and buys them back far gives up its euros (2%)
          and holds kronor (1.75%), so it is compensated by buying the euros back cheaper.
        </p>
        <Note title="Why the near rate does not matter much">
          The near leg is usually done at a rate close to spot, agreed after the points are dealt. Moving the near rate a few pips
          changes both legs by the same amount and barely changes the economics. That is why swap brokers can trade points
          without anyone caring much where spot is.
        </Note>
      </Section>

      <Section title="2. Short dates and rolling">
        <p>
          The most traded swaps are one day long: <Term name="Overnight">overnight</Term> (O/N, today to tomorrow),{' '}
          <Term name="Tom-next">tom-next</Term> (T/N, tomorrow to spot) and spot-next (S/N, spot to the day after). A bank holding a
          spot position it does not want to settle rolls it each day with a T/N swap. Together with the weekly and monthly tenors
          these form the <Term name="Short-date curve">short-date</Term> market.
        </p>
        <div className="table-wrap">
          <table className="data">
            <thead><tr><th>Swap</th><th>Near</th><th>Far</th><th>Days</th></tr></thead>
            <tbody>
              {(['ON', 'TN', 'SN'] as const).map((k) => (
                <tr key={k}><td>{k.split('').join('/')}</td><td>{weekdayName(sd[k].near)} {sd[k].near}</td><td>{weekdayName(sd[k].far)} {sd[k].far}</td><td>{daysBetween(sd[k].near, sd[k].far)}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="muted">EUR/SEK, trade date Thursday {trade}. T/N spans the weekend, so it is {tnDays} days of interest, not one.</p>
        <Playground
          controls={<Slider label="Long EUR/SEK position to roll" value={rollAmount} min={10} max={500} step={10} onChange={setRollAmount} format={(v) => `€${v}m`} />}
        >
          <Stats
            items={[
              { label: 'T/N points (theory)', value: num(tnPts, 2), hint: `EUR ${pct(depoRates.EUR)} vs SEK ${pct(depoRates.SEK)}` },
              { label: 'Roll: sell T/N, buy spot', value: `SEK ${money(-rollAmount * 1e6 * tnPts * 1e-4)}`, hint: 'gain from holding the higher-yielder' },
            ]}
          />
        </Playground>
        <Example>
          A bank is long €50m EUR/SEK for value tomorrow and wants to keep the position. It does a T/N swap: sells €50m for tomorrow
          (cancelling the settlement) and buys €50m for spot. Because EUR yields more than SEK, T/N points are slightly negative and
          it buys the euros back a fraction cheaper. It earns the carry. Every day, every bank with an open position does this, which
          is why the short dates trade all day.
        </Example>
      </Section>

      <Section title="3. Implied yields and the basis">
        <p>
          Read the parity formula backwards and swap points tell you an <Term name="Implied yield">implied interest rate</Term>.
          Dealers do it all the time: “what’s the implied dollar rate in EUR/USD 3-months?” If the implied rate is not the cash
          rate, the gap is the <Term name="Cross-currency basis">cross-currency basis</Term>: the extra cost of borrowing one
          currency through FX swaps. It is usually negative for EUR, SEK and NOK against USD: everyone wants dollars, so you pay up
          for them.
        </p>
        <TexBlock>{String.raw`r_q^{\text{implied}} = \left(\frac{F}{S}\left(1 + r_b\frac{d}{360}\right) - 1\right)\frac{360}{d}, \qquad \text{basis} = r_q^{\text{cash}} - r_q^{\text{implied}}`}</TexBlock>
        <Symbols
          items={[
            ['F/S', 'Forward over spot, from the market swap points'],
            ['r_b', 'Base-currency cash rate (here EUR)'],
            ['\\text{basis}', 'Shown from the EUR side: negative = it costs extra to get USD through the swap'],
          ]}
        />
        <Playground
          controls={
            <>
              <Slider label="EUR cash rate" value={rEur} min={0} max={0.05} step={0.0005} onChange={setREur} format={(v) => pct(v, 2)} />
              <Slider label="USD cash rate" value={rUsd} min={0} max={0.06} step={0.0005} onChange={setRUsd} format={(v) => pct(v, 2)} />
              <Slider label="EUR/USD basis" value={basis} min={-80} max={20} step={1} onChange={setBasis} format={(v) => `${v}bp`} />
            </>
          }
        >
          <Stats
            items={[
              { label: '3M points (CIP, no basis)', value: num(theoPoints(91), 1) },
              { label: '3M points (market)', value: num(marketPoints(91), 1) },
              { label: 'Implied USD rate', value: pct(impliedQuoteRate(eurusd, outright(eurusd, marketPoints(91)), rEur, 91), 2), hint: `cash ${pct(rUsd, 2)}` },
            ]}
          />
          <Chart
            data={[
              line(curveTenors.map((t) => t.tenor), curveTenors.map((t) => theoPoints(t.days)), 'CIP points', { line: { color: palette[5], dash: 'dash' } }),
              line(curveTenors.map((t) => t.tenor), curveTenors.map((t) => marketPoints(t.days)), 'Market points', { line: { color: palette[0], width: 3 }, mode: 'lines+markers' }),
            ]}
            x="Tenor"
            y="EUR/USD swap points"
            height={300}
          />
        </Playground>
        <TryThis
          items={[
            'Set the basis to −50bp (a funding squeeze, as in 2008, 2011 or March 2020). Market points rise above CIP: anyone swapping euros into dollars gets fewer dollars forward, i.e. pays a higher implied USD rate.',
            'Set the basis to zero: the market and CIP lines coincide. That was roughly the world before 2008.',
          ]}
        />
        <CodeRef file="src/models/forwards.ts" />
      </Section>

      <Section title="4. The turn of the year">
        <p>
          On reporting dates, especially 31 December, many banks shrink their balance sheets and lend less. Overnight funding over
          the year-end becomes expensive, and every swap that spans that date carries the extra cost. Brokers quote{' '}
          <Term name="Turn">the turn</Term> on its own, and traders watch quarter-ends for smaller versions of the same effect.
        </p>
        <Playground controls={<Slider label="Extra cost of USD funding over the turn" value={turnBp} min={0} max={500} step={10} onChange={setTurnBp} format={(v) => `${v}bp`} />}>
          <Chart
            data={[
              {
                x: turnDays,
                y: turnDays.map((d) => onRate(d) * 100),
                type: 'bar',
                name: 'Overnight USD rate (%)',
                marker: { color: turnDays.map((d) => (d === '2026-12-31' ? palette[3] : palette[0])) },
              } as Data,
            ]}
            layout={{ hovermode: 'closest' }}
            x="Overnight from"
            y="Rate, % p.a."
            height={280}
          />
          <Stats
            items={[
              { label: 'Rate on the turn night', value: pct(onRate('2026-12-31'), 2) },
              { label: 'Extra cost on $100m, one night', value: `$${money((100e6 * turnBp) / 1e4 / 360)}` },
              { label: 'Same, spread over a 1M swap', value: `${num(turnBp / 30, 1)}bp`, hint: 'added to its annualised rate' },
            ]}
          />
        </Playground>
        <OnTheJob>
          From October onwards, “turn” swaps (e.g. a swap from 31 December to 2 January, or any 1M and 2M that spans it) are a big
          topic on the desk. Banks start to fund over the turn early, and brokers who know who still needs it are worth a lot to
          their clients. Knowing your value dates exactly (Module 2) is what lets you tell a client whether their swap spans the turn.
        </OnTheJob>
      </Section>

      <Takeaways
        items={[
          'An FX swap = near trade + opposite far trade in the same amount. FX risk cancels; the interest differential remains.',
          'Swap points × notional = the interest differential paid through the rates.',
          'O/N, T/N and S/N roll positions one good day forward; T/N over a weekend covers three days of interest.',
          'Implied yield from points vs the cash rate = the cross-currency basis: the premium paid for funding, usually for dollars.',
          'Swaps that span the year-end (and quarter-ends) carry a turn premium.',
        ]}
      />
      <InterviewCorner id="swaps" />
      <Quiz
        questions={[
          {
            q: 'A Danish bank needs USD for one month and has DKK. Which swap does it do in USD/DKK?',
            options: ['Sell/buy USD', 'Buy/sell USD', 'Spot only', 'An option'],
            answer: 1,
            why: 'It needs to receive USD now and give them back later: buy USD near, sell USD far.',
          },
          {
            q: 'Traded on a Thursday, how many days of interest does the EUR/SEK T/N cover?',
            options: ['1', '2', '3', '4'],
            answer: 2,
            why: 'Tom is Friday and spot is Monday, so the swap runs over the weekend: three days of interest for one roll.',
          },
          {
            q: 'A negative EUR/USD cross-currency basis means…',
            options: ['Dollars are cheap to borrow via FX swaps', 'Borrowing USD via FX swaps costs more than the USD cash rate', 'CIP holds exactly', 'EUR rates are negative'],
            answer: 1,
            why: 'Market points imply a higher USD rate than cash: demand for dollar funding pushes up the price.',
          },
        ]}
      />
      <LessonFooter id="swaps" />
    </article>
  );
}
