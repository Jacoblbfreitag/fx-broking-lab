import { useMemo, useState } from 'react';
import type { Data } from 'plotly.js';
import { Chart, line, palette } from '../components/Chart';
import { Playground, Slider, Stats, num, pct } from '../components/Controls';
import { CodeRef, Example, InPlainWords, InterviewCorner, LessonFooter, LessonHeader, Note, OnTheJob, Quiz, Section, Takeaways, Term, TryThis } from '../components/Lesson';
import { DKK_BAND, DKK_CENTRAL } from '../data/markets';
import { simulateNokOil, simulatePeg } from '../models/scandi';
import { correlation, olsLine } from '../models/stats';

// Illustrative sensitivities: % move in each pair for a 10% fall in global equities.
const riskOffBetas = [
  { pair: 'EUR/SEK', beta: 2.5, why: 'SEK is sold as a small, open, risk-sensitive currency' },
  { pair: 'EUR/NOK', beta: 3.5, why: 'NOK falls with risk and with oil, and liquidity thins' },
  { pair: 'EUR/DKK', beta: 0.02, why: 'Pegged: the central bank absorbs the flow' },
  { pair: 'EUR/USD', beta: -1.5, why: 'Dollar demand in a sell-off' },
  { pair: 'USD/SEK', beta: 4.0, why: 'Both effects add up' },
];

export default function Scandi() {
  // ── Peg ──
  const [pressure, setPressure] = useState(0);
  const [noise, setNoise] = useState(3);
  const [comfort, setComfort] = useState(40);
  const [seed, setSeed] = useState(1);
  const days = 250;
  const peg = useMemo(() => simulatePeg({ days, seed, pressure, noise, comfortPips: comfort, strength: 0.6 }), [seed, pressure, noise, comfort]);
  const t = Array.from({ length: days }, (_, i) => i + 1);
  const maxDev = Math.max(...peg.rate.map((x) => Math.abs(x - DKK_CENTRAL))) / 1e-4;
  const totalIv = peg.intervention.reduce((a, b) => a + b, 0);

  // ── Oil ──
  const [beta, setBeta] = useState(-0.2);
  const [nDays, setNDays] = useState(250);
  const [otherVol, setOtherVol] = useState(0.004);
  const sim = useMemo(() => simulateNokOil(nDays, 7, beta, 0.02, otherVol), [nDays, beta, otherVol]);
  const fit = olsLine(sim.oil, sim.eurnok);
  const rho = correlation(sim.oil, sim.eurnok);

  // ── Risk-off ──
  const [shock, setShock] = useState(-10);

  return (
    <article>
      <LessonHeader id="scandi" />

      <Section title="1. Denmark: a currency that does not move">
        <InPlainWords>
          Denmark has pegged the krone to the euro (and before that to the Deutsche Mark) since the 1980s. It is in{' '}
          <Term name="ERM II">ERM II</Term> with a central rate of {DKK_CENTRAL} kroner per euro and an official band of ±2.25%, but{' '}
          <Term name="Danmarks Nationalbank">Danmarks Nationalbank</Term> keeps it far tighter than that. It has two tools. Small
          pressure: it <Term name="FX intervention">intervenes</Term>, buying kroner with its euro reserves when the krone is weak
          or selling kroner when it is strong. Persistent pressure: it moves its policy rate away from the ECB’s, which changes the
          reason money flows in or out. Below, push the krone and watch the central bank respond.
        </InPlainWords>
        <Playground
          controls={
            <>
              <Slider label="Pressure (+ = krone weakens)" value={pressure} min={-5} max={5} step={0.5} onChange={setPressure} format={(v) => `${v > 0 ? '+' : ''}${v} pips/day`} />
              <Slider label="Daily noise" value={noise} min={0} max={10} step={0.5} onChange={setNoise} format={(v) => `${v} pips`} />
              <Slider label="Comfort zone before intervening" value={comfort} min={10} max={100} step={5} onChange={setComfort} format={(v) => `±${v} pips`} />
              <button type="button" className="button" onClick={() => setSeed((s) => s + 1)}>New random path</button>
            </>
          }
        >
          <Stats
            items={[
              { label: 'Biggest distance from central rate', value: `${num(maxDev, 0)} pips`, hint: `${pct((maxDev * 1e-4) / DKK_CENTRAL, 2)} of the rate` },
              { label: 'ERM II band (±2.25%)', value: `${(DKK_CENTRAL * (1 - DKK_BAND)).toFixed(4)}–${(DKK_CENTRAL * (1 + DKK_BAND)).toFixed(4)}`, hint: 'never close to being tested' },
              { label: 'Net intervention', value: `DKK ${num(totalIv, 0)}bn`, hint: totalIv > 0 ? 'bought kroner' : totalIv < 0 ? 'sold kroner' : 'none' },
              { label: 'Policy spread to ECB', value: `${peg.spread[days - 1] > 0 ? '+' : ''}${num(peg.spread[days - 1], 2)}pp`, hint: 'at the end' },
            ]}
          />
          <Chart
            data={[
              line(t, peg.rate, 'EUR/DKK', { line: { color: palette[0], width: 2 } }),
              line(t, t.map(() => DKK_CENTRAL), 'Central rate', { line: { color: palette[5], dash: 'dash' } }),
              line(t, t.map(() => DKK_CENTRAL + comfort * 1e-4), 'Comfort zone', { line: { color: palette[3], dash: 'dot', width: 1 } }),
              line(t, t.map(() => DKK_CENTRAL - comfort * 1e-4), 'Comfort zone (lower)', { line: { color: palette[3], dash: 'dot', width: 1 }, showlegend: false }),
            ]}
            layout={{ yaxis: { tickformat: '.4f' } }}
            x="Trading day (simulated)"
            y="EUR/DKK"
            height={300}
          />
          <Chart
            data={[
              { x: t, y: peg.intervention, type: 'bar', name: 'Intervention (DKK bn, + = buying DKK)', marker: { color: palette[1] } } as Data,
              line(t, peg.spread, 'Policy spread to ECB (pp)', { yaxis: 'y2', line: { color: palette[2], width: 2, shape: 'hv' } }),
            ]}
            layout={{ yaxis2: { overlaying: 'y', side: 'right', title: { text: 'pp' }, zeroline: false } }}
            x="Trading day (simulated)"
            y="DKK bn"
            height={240}
          />
        </Playground>
        <TryThis
          items={[
            'Set pressure to 0: EUR/DKK just wobbles; the central bank never needs to act.',
            'Set pressure to −4 (money flowing INTO kroner, as in early 2015 when the Swiss franc cap broke). The central bank sells kroner (negative bars), and when that goes on for weeks it cuts its rate below the ECB’s: the green line steps down and the pressure fades.',
            'Narrow the comfort zone to ±10 pips. The rate is tighter, but the bank intervenes far more often.',
          ]}
        />
        <Note title="Why this matters on the desk">
          EUR/DKK spot barely moves, so the interesting trading is in DKK <em>swaps</em>: their points show the gap between Danish
          and euro interest rates, and they jump when the market expects Nationalbanken to change its rate. DKK swap volumes are
          large because Danish banks and the mortgage system fund themselves partly in euros.
        </Note>
        <CodeRef file="src/models/scandi.ts" />
      </Section>

      <Section title="2. Norway: oil and the krone">
        <p>
          Norway is one of Europe’s largest oil and gas exporters. Higher oil prices mean more export income and stronger growth
          expectations, so the krone tends to strengthen (EUR/NOK falls) when oil rises. The link is real but noisy. Measure it as
          a <Term name="Beta">beta</Term>: the % move in EUR/NOK per 1% move in Brent.
        </p>
        <Playground
          controls={
            <>
              <Slider label="True beta of EUR/NOK to oil" value={beta} min={-0.5} max={0.1} step={0.01} onChange={setBeta} format={(v) => v.toFixed(2)} />
              <Slider label="Other (non-oil) daily noise" value={otherVol} min={0.001} max={0.01} step={0.0005} onChange={setOtherVol} format={(v) => pct(v, 2)} />
              <Slider label="Days of data" value={nDays} min={20} max={1000} step={10} onChange={setNDays} format={(v) => `${v}`} />
            </>
          }
        >
          <Stats
            items={[
              { label: 'Estimated beta', value: num(fit.beta, 2), hint: `true ${beta.toFixed(2)}` },
              { label: 'Correlation', value: num(rho, 2) },
              { label: 'R²', value: pct(fit.r2, 0), hint: 'share of EUR/NOK moves explained by oil' },
              { label: 'Oil +5% → EUR/NOK', value: pct(fit.beta * 0.05, 2) },
            ]}
          />
          <Chart
            data={[
              { x: sim.oil.map((v) => v * 100), y: sim.eurnok.map((v) => v * 100), type: 'scatter', mode: 'markers', name: 'Daily returns (simulated)', marker: { color: palette[0], size: 5, opacity: 0.5 } } as Data,
              line([-6, 6], [-6, 6].map((x) => (fit.alpha * 100 + fit.beta * x)), 'Fitted line', { line: { color: palette[3], width: 3 } }),
            ]}
            layout={{ hovermode: 'closest', xaxis: { range: [-7, 7] } }}
            x="Brent, daily % change"
            y="EUR/NOK, daily % change"
            height={320}
          />
        </Playground>
        <TryThis
          items={[
            'With 20 days of data the estimated beta jumps around as you move the other sliders. A client asking “how much does NOK care about oil right now?” needs a window long enough to be stable and short enough to be current.',
            'Raise the non-oil noise: the correlation and R² fall even though the true beta has not changed. Oil is one driver among several (global risk, Norges Bank, the oil fund’s flows).',
          ]}
        />
      </Section>

      <Section title="3. Sweden, Norway and global risk">
        <p>
          SEK and NOK are small, open-economy currencies. When global investors cut risk, they sell them and buy dollars, euros or
          Swiss francs; liquidity thins and spreads widen. The numbers below are illustrative sensitivities, not estimates.
        </p>
        <Playground controls={<Slider label="Global equity move" value={shock} min={-30} max={10} step={1} onChange={setShock} format={(v) => `${v > 0 ? '+' : ''}${v}%`} />}>
          <Chart
            data={[
              {
                x: riskOffBetas.map((r) => r.pair),
                y: riskOffBetas.map((r) => (-r.beta * shock) / 10),
                type: 'bar',
                marker: { color: riskOffBetas.map((r) => ((-r.beta * shock) / 10 >= 0 ? palette[3] : palette[2])) },
                text: riskOffBetas.map((r) => r.why),
                hovertemplate: '%{x}: %{y:.2f}%<br>%{text}<extra></extra>',
                name: 'Move',
              } as Data,
            ]}
            layout={{ hovermode: 'closest', showlegend: false }}
            x="Pair"
            y="Illustrative move, %"
            height={280}
          />
        </Playground>
        <div className="table-wrap">
          <table className="data">
            <thead><tr><th>Currency</th><th className="wrap">Central bank & target</th><th className="wrap">What moves it</th><th className="wrap">Watch</th></tr></thead>
            <tbody>
              <tr><td>DKK</td><td className="wrap">Danmarks Nationalbank: a fixed exchange rate to the euro</td><td className="wrap">ECB decisions (Nationalbanken usually follows), flows into/out of DKK, intervention</td><td className="wrap">Monthly reserve figures, rate changes, DKK swap points</td></tr>
              <tr><td>SEK</td><td className="wrap"><Term name="Riksbank">Riksbank</Term>: 2% inflation (CPIF)</td><td className="wrap">Riksbank vs ECB rate path, Swedish inflation and growth, housing, global risk appetite</td><td className="wrap">CPIF, Riksbank decisions and rate path, labour market data</td></tr>
              <tr><td>NOK</td><td className="wrap"><Term name="Norges Bank">Norges Bank</Term>: 2% inflation (CPI)</td><td className="wrap">Oil and gas, Norges Bank vs ECB, global risk, Norges Bank’s daily FX purchases or sales for the oil fund</td><td className="wrap">CPI-ATE, regional network survey, Norges Bank decisions, Brent</td></tr>
            </tbody>
          </table>
        </div>
        <Example title="A risk-off morning">
          Equities drop 4% overnight. On the desk: EUR/SEK and EUR/NOK gap higher at the open, spot screens go thin, and banks call
          the brokers to find liquidity. Dollar swap points move as everyone wants USD funding (Module 3). EUR/DKK barely moves.
          The broker’s job: quote accurately, repeat details twice, book everything at once. Mistakes are most likely, and most
          expensive, on days like this.
        </Example>
        <OnTheJob>
          Clients will ask “why is NOK weaker today?” You should be able to answer in one sentence that links the move to oil,
          global risk, a central bank or a data release, and say what is coming next on the calendar (Module 8).
        </OnTheJob>
      </Section>

      <Takeaways
        items={[
          'DKK is pegged to EUR at 7.46038; Nationalbanken defends it with intervention first and its policy rate second.',
          'The action in DKK is in swaps, which price the Danish–euro rate gap.',
          'NOK tends to strengthen when oil rises; the beta is real but noisy and unstable.',
          'SEK and NOK weaken in global risk-off and liquidity thins; DKK stays put.',
          'Know each central bank’s target, its next meeting and the data that feeds it.',
        ]}
      />
      <InterviewCorner id="scandi" />
      <Quiz
        questions={[
          {
            q: 'Money floods into Danish kroner. What does Nationalbanken do first?',
            options: ['Raise its policy rate', 'Sell kroner (buy euros) in the market', 'Widen the band', 'Nothing: the peg is automatic'],
            answer: 1,
            why: 'It sells kroner to meet the demand, building up reserves. If the inflow persists, it cuts its policy rate relative to the ECB.',
          },
          {
            q: 'Brent jumps 5% and the beta of EUR/NOK to oil is −0.2. EUR/NOK moves about…',
            options: ['+1%', '−1%', '−0.2%', '+5%'],
            answer: 1,
            why: '−0.2 × 5% = −1%: NOK strengthens, EUR/NOK falls about 1%.',
          },
          {
            q: 'In a global sell-off, which pair is likely to move least?',
            options: ['EUR/SEK', 'EUR/NOK', 'EUR/DKK', 'USD/SEK'],
            answer: 2,
            why: 'The peg keeps EUR/DKK close to its central rate; the central bank absorbs the flows.',
          },
        ]}
      />
      <LessonFooter id="scandi" />
    </article>
  );
}
