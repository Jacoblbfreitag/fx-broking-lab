import { useState } from 'react';
import type { Data } from 'plotly.js';
import { Chart, line, linspace, palette } from '../components/Chart';
import { Playground, Slider, Stats, Toggle, num, pct } from '../components/Controls';
import { TexBlock } from '../components/Formula';
import { CodeRef, Example, InPlainWords, InterviewCorner, LessonFooter, LessonHeader, Note, OnTheJob, Quiz, Section, Symbols, Takeaways, Term, TryThis } from '../components/Lesson';
import { atmDnsStrike, forwardDelta, gkForward, gkPrice, strikeFromCallDelta, vega, volAtCallDelta, volAtStrike, wingVols } from '../models/options';

const money = (x: number) => Math.round(x).toLocaleString('en-US');

export default function Options() {
  // ── Premium ──
  const [type, setType] = useState<'call' | 'put'>('call');
  const [spot, setSpot] = useState(11.0);
  const [strike, setStrike] = useState(11.2);
  const [vol, setVol] = useState(0.07);
  const [months, setMonths] = useState(3);
  const T = months / 12;
  const rd = 0.0175; // SEK
  const rf = 0.02; // EUR
  const inp = { spot, strike, T, vol, rd, rf };
  const prem = gkPrice(inp, type);
  const spots = linspace(10.4, 11.8, 71);
  const notional = 10e6;

  // ── Smile ──
  const [atm, setAtm] = useState(0.07);
  const [rr, setRr] = useState(0.006);
  const [bf, setBf] = useState(0.0025);
  const q = { atm, rr25: rr, bf25: bf };
  const w = wingVols(q);
  const F = gkForward({ spot: 11, T: 0.25, rd, rf });
  const xs = linspace(0.05, 0.95, 91);
  const strikes = linspace(10.3, 11.8, 61);
  const deltaRows: { label: string; x: number }[] = [
    { label: '10Δ put', x: 0.9 },
    { label: '25Δ put', x: 0.75 },
    { label: 'ATM', x: 0.5 },
    { label: '25Δ call', x: 0.25 },
    { label: '10Δ call', x: 0.1 },
  ];

  return (
    <article>
      <LessonHeader id="options" />

      <Section title="1. An option on a currency">
        <InPlainWords>
          A EUR call / SEK put gives the right, not the obligation, to buy euros against kronor at a fixed{' '}
          <Term name="Strike">strike</Term> on the expiry date. A Swedish importer who pays in euros in three months might buy one:
          if the krona weakens, they are protected; if it strengthens, they let it expire and buy at the better spot rate. The cost
          is the <Term name="Premium">premium</Term>. It is priced with <Term name="Garman–Kohlhagen">Garman–Kohlhagen</Term>, which
          is Black–Scholes with two interest rates, one for each currency.
        </InPlainWords>
        <TexBlock>{String.raw`C = e^{-r_d T}\big[F\,N(d_1) - K\,N(d_2)\big], \quad F = S e^{(r_d - r_f)T}, \quad d_{1,2} = \frac{\ln(F/K) \pm \tfrac12\sigma^2T}{\sigma\sqrt T}`}</TexBlock>
        <Symbols
          items={[
            ['r_d, r_f', 'Domestic (quote, here SEK) and foreign (base, here EUR) rates'],
            ['\\sigma', <><Term name="Implied volatility">Implied volatility</Term>: the number the market actually negotiates</>],
            ['N(d_1)', <>The forward <Term name="Delta">delta</Term> of a call: roughly the chance-weighted hedge ratio</>],
          ]}
        />
        <Playground
          controls={
            <>
              <Toggle value={type} onChange={setType} options={[{ value: 'call', label: 'EUR call' }, { value: 'put', label: 'EUR put' }]} />
              <Slider label="Spot EUR/SEK" value={spot} min={10.4} max={11.8} step={0.01} onChange={setSpot} format={(v) => v.toFixed(2)} />
              <Slider label="Strike" value={strike} min={10.4} max={11.8} step={0.01} onChange={setStrike} format={(v) => v.toFixed(2)} />
              <Slider label="Volatility" value={vol} min={0.03} max={0.2} step={0.0025} onChange={setVol} format={(v) => pct(v, 2)} />
              <Slider label="Expiry" value={months} min={1} max={24} step={1} onChange={setMonths} format={(v) => `${v}M`} />
            </>
          }
        >
          <Stats
            items={[
              { label: 'Premium', value: `${num(prem / 1e-4, 0)} SEK pips`, hint: `${pct(prem / spot, 2)} of EUR notional` },
              { label: 'On €10m', value: `SEK ${money(prem * notional)}` },
              { label: 'Delta', value: pct(forwardDelta(inp, type), 0), hint: 'hedge with this share of notional in forwards' },
              { label: 'Vega (per 1 vol)', value: `SEK ${money(vega(inp) * notional)}`, hint: 'on €10m' },
            ]}
          />
          <Chart
            data={[
              line(spots, spots.map((s) => (type === 'call' ? Math.max(0, s - strike) : Math.max(0, strike - s)) / 1e-4), 'Payoff at expiry', { line: { color: palette[5], dash: 'dash' } }),
              line(spots, spots.map((s) => gkPrice({ ...inp, spot: s }, type) / 1e-4), 'Value today', { line: { color: palette[0], width: 3 } }),
              { x: [spot], y: [prem / 1e-4], type: 'scatter', mode: 'markers', name: 'Now', marker: { color: palette[1], size: 11 } } as Data,
            ]}
            x="EUR/SEK spot"
            y="SEK pips"
            height={300}
          />
        </Playground>
        <TryThis
          items={[
            'Double the volatility: the premium roughly doubles for an at-the-money option. That is why vol is what gets negotiated.',
            'Move the strike far out of the money: delta drops towards 0 and the premium towards nothing. Deep in the money, delta goes to 100%.',
            'Lengthen the expiry from 1M to 12M: the premium rises with roughly the square root of time.',
          ]}
        />
      </Section>

      <Section title="2. Quoting vol by delta: ATM, risk reversals, butterflies">
        <p>
          FX options are quoted in volatility, and strikes are named by their delta rather than their level: “1M EUR/SEK 25-delta
          call” stays meaningful as spot moves. The whole <Term name="Volatility smile">smile</Term> is pinned down by three
          quotes per tenor: <strong>ATM</strong> (at-the-money, delta-neutral straddle), the 25-delta{' '}
          <Term name="Risk reversal">risk reversal</Term> (which side is dearer) and the 25-delta{' '}
          <Term name="Butterfly">butterfly</Term> (how much dearer both wings are than ATM).
        </p>
        <TexBlock>{String.raw`\sigma_{25C} = \text{ATM} + \text{BF} + \tfrac12\text{RR}, \qquad \sigma_{25P} = \text{ATM} + \text{BF} - \tfrac12\text{RR}`}</TexBlock>
        <Playground
          controls={
            <>
              <Slider label="ATM vol" value={atm} min={0.03} max={0.15} step={0.0025} onChange={setAtm} format={(v) => pct(v, 2)} />
              <Slider label="25Δ risk reversal" value={rr} min={-0.02} max={0.03} step={0.0005} onChange={setRr} format={(v) => `${(v * 100).toFixed(2)}`} />
              <Slider label="25Δ butterfly" value={bf} min={0} max={0.015} step={0.0005} onChange={setBf} format={(v) => `${(v * 100).toFixed(2)}`} />
            </>
          }
        >
          <Stats
            items={[
              { label: '25Δ EUR call vol', value: pct(w.call25, 2) },
              { label: 'ATM vol', value: pct(atm, 2), hint: `strike ${atmDnsStrike(F, atm, 0.25).toFixed(4)}` },
              { label: '25Δ EUR put vol', value: pct(w.put25, 2) },
            ]}
          />
          <div className="grid-2">
            <Chart
              data={[line(xs.map((x) => x * 100), xs.map((x) => volAtCallDelta(q, x) * 100), 'Vol by call delta', { line: { color: palette[0], width: 3 } })]}
              layout={{ xaxis: { autorange: 'reversed' }, showlegend: false }}
              x="Call delta (%), puts on the right"
              y="Vol %"
              height={280}
            />
            <Chart
              data={[
                line(strikes, strikes.map((k) => volAtStrike(q, F, 0.25, k) * 100), 'Vol by strike', { line: { color: palette[2], width: 3 } }),
                { x: [F], y: [volAtStrike(q, F, 0.25, F) * 100], type: 'scatter', mode: 'markers', name: '3M forward', marker: { color: palette[1], size: 10 } } as Data,
              ]}
              layout={{ showlegend: false }}
              x="Strike (3M EUR/SEK)"
              y="Vol %"
              height={280}
            />
          </div>
          <div className="table-wrap">
            <table className="data">
              <thead><tr><th>Point (3M)</th><th>Vol</th><th>Strike</th></tr></thead>
              <tbody>
                {deltaRows.map((r) => {
                  const v = volAtCallDelta(q, r.x);
                  return <tr key={r.label}><td>{r.label}</td><td>{pct(v, 2)}</td><td>{strikeFromCallDelta(F, v, 0.25, r.x).toFixed(4)}</td></tr>;
                })}
              </tbody>
            </table>
          </div>
        </Playground>
        <TryThis
          items={[
            'Set the risk reversal to 0 and the butterfly to 0: the smile is flat. Every strike trades at ATM vol, the Black–Scholes world.',
            'A positive risk reversal tilts the smile up on the right of the strike chart: EUR calls (protection against a weaker krona) are dearer. That is the usual shape for EUR/SEK and EUR/NOK.',
            'Raise the butterfly: both wings rise. The market is paying for big moves either way, typical before elections or central bank meetings.',
          ]}
        />
        <CodeRef file="src/models/options.ts">The smile uses forward deltas without premium adjustment, to keep it readable.</CodeRef>
      </Section>

      <Section title="3. Reading a vol broker’s run">
        <div className="picture" style={{ fontSize: 15, display: 'block', lineHeight: 1.7 }}>
          EUR/SEK 1M ATM 6.85 / 7.15<br />
          EUR/SEK 1M 25RR 0.45 / 0.65 EUR calls<br />
          EUR/SEK 1M 25 fly 0.20 / 0.30<br />
          EUR/NOK 3M ATM 8.10 / 8.40 · 25RR 0.90 / 1.20 EUR calls
        </div>
        <Example title="What it means">
          The best bid for 1-month at-the-money EUR/SEK vol is 6.85%, the best offer 7.15%. Someone pays 0.45 for the 25-delta
          risk reversal in favour of EUR calls, someone sells it at 0.65. Trades are normally done <strong>delta exchanged</strong>:
          together with the option, the two banks trade the delta hedge in forwards at an agreed reference rate, so neither ends
          up with spot risk from the deal. Premium is then computed from the agreed vol with the agreed spot reference.
        </Example>
        <Note title="Why options are a voice market">
          An option trade has many terms to agree: pair, expiry, strike or delta, call or put, notional, vol, spot reference, premium
          currency and date, delta hedge. Structures (risk reversals, strangles, seagulls) have several legs. That is a lot to get
          right, which is why options are still largely brokered by voice and why booking options takes extra care (Module 7).
        </Note>
        <OnTheJob>
          A trainee on an FX desk may not quote options early on, but should be able to read a run, know what “delta exchanged”
          and “25-delta risk reversal” mean, and book the hedge legs correctly. Asking a senior “why is the RR bid today?” and
          getting it right impresses.
        </OnTheJob>
      </Section>

      <Takeaways
        items={[
          'An FX option is priced with Garman–Kohlhagen: Black–Scholes with two interest rates.',
          'The market negotiates implied volatility; premium follows from it.',
          'Strikes are named by delta. ATM, 25Δ RR and 25Δ BF pin down each tenor’s smile.',
          'RR > 0: base-currency calls are dearer. BF > 0: both wings dearer than ATM.',
          'Options are usually traded delta exchanged, which removes the spot risk of the trade.',
        ]}
      />
      <InterviewCorner id="options" />
      <Quiz
        questions={[
          {
            q: 'ATM 7.0, 25Δ RR +0.6, 25Δ BF 0.3. The 25-delta put vol is…',
            options: ['6.7', '7.0', '7.3', '7.6'],
            answer: 1,
            why: 'σ25P = ATM + BF − RR/2 = 7.0 + 0.3 − 0.3 = 7.0. The call is 7.0 + 0.3 + 0.3 = 7.6.',
          },
          {
            q: 'Why are FX options usually traded “delta exchanged”?',
            options: ['To avoid paying premium', 'So the trade carries volatility risk but not spot risk', 'Regulation requires it', 'To double the notional'],
            answer: 1,
            why: 'The delta hedge offsets the option’s spot exposure at inception, so both sides trade pure vol.',
          },
          {
            q: 'A EUR/SEK 25-delta risk reversal is quoted 0.6 “EUR calls”. This means…',
            options: ['EUR calls trade at a higher vol than EUR puts', 'EUR puts are dearer', 'ATM vol is 0.6', 'Spot will rise 0.6%'],
            answer: 0,
            why: 'The risk reversal favours EUR calls: the market pays more for protection against a stronger euro / weaker krona.',
          },
        ]}
      />
      <LessonFooter id="options" />
    </article>
  );
}
