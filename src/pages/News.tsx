import { useMemo, useState } from 'react';
import { Chart, line, palette } from '../components/Chart';
import { Playground, Slider, Stats, Toggle, num } from '../components/Controls';
import { TexBlock } from '../components/Formula';
import { CodeRef, Example, InPlainWords, InterviewCorner, LessonFooter, LessonHeader, Note, OnTheJob, Quiz, Section, Symbols, Takeaways, Term, TryThis } from '../components/Lesson';
import { releaseReaction } from '../models/scandi';

type EventId = 'cpif' | 'nb' | 'nfp';
const events: Record<EventId, { label: string; pair: string; level: number; unit: string; consensus: number; sd: number; sign: number; pipsPerSd: number; why: string }> = {
  cpif: { label: 'Swedish CPIF (y/y)', pair: 'EUR/SEK', level: 11.0, unit: '%', consensus: 2.3, sd: 0.15, sign: -1, pipsPerSd: 60, why: 'Higher inflation → Riksbank more hawkish → SEK stronger → EUR/SEK down' },
  nb: { label: 'Norges Bank policy rate', pair: 'EUR/NOK', level: 11.7, unit: '%', consensus: 4.0, sd: 0.1, sign: -1, pipsPerSd: 80, why: 'Higher NOK rates → NOK stronger → EUR/NOK down' },
  nfp: { label: 'US non-farm payrolls (k)', pair: 'USD/SEK', level: 9.5652, unit: 'k', consensus: 150, sd: 60, sign: 1, pipsPerSd: 70, why: 'Stronger US jobs → higher USD rates → USD stronger → USD/SEK up' },
};

const calendar: [string, string, string, string][] = [
  ['Riksbank decision', 'SEK', 'About eight a year, 09:30 CET', 'Rate and rate path; the biggest SEK event'],
  ['Swedish CPIF', 'SEK', 'Monthly, 08:00 CET', 'The Riksbank’s target measure; CPIF ex energy too'],
  ['Norges Bank decision', 'NOK', 'About eight a year, 10:00 CET', 'Rate and, in report months, a new rate path'],
  ['Norwegian CPI-ATE', 'NOK', 'Monthly, 08:00 CET', 'Core inflation Norges Bank watches'],
  ['Norges Bank FX purchases', 'NOK', 'Announced monthly', 'Daily NOK flows linked to the oil fund'],
  ['ECB decision', 'EUR, DKK', 'About eight a year, 14:15 CET', 'Nationalbanken usually moves the same day'],
  ['Nationalbanken reserves', 'DKK', 'Monthly', 'Shows whether it has been intervening'],
  ['US CPI, payrolls', 'USD crosses', 'Monthly, 14:30 CET', 'Move USD/SEK, USD/NOK and dollar swap points'],
  ['Fed decision', 'USD crosses', 'Eight a year, 20:00 CET', 'Dollar rates and global risk'],
  ['Oil inventories (EIA)', 'NOK', 'Weekly, Wednesday 16:30 CET', 'Oil moves, which NOK follows'],
];

export default function News() {
  // ── Surprise ──
  const [ev, setEv] = useState<EventId>('cpif');
  const e = events[ev];
  const [actual, setActual] = useState(e.consensus + 2 * e.sd);
  const [crowd, setCrowd] = useState(0);
  const [seed, setSeed] = useState(3);
  const z = (actual - e.consensus) / e.sd;
  const path = useMemo(() => releaseReaction(z * e.sign, e.pipsPerSd, crowd, 30, seed), [z, e, crowd, seed]);
  const mins = path.map((_, i) => i - 10);
  const chooseEvent = (id: EventId) => {
    setEv(id);
    setActual(events[id].consensus + 2 * events[id].sd);
  };

  // ── Morning note ──
  const [lv, setLv] = useState({ eursek: '10.9950', eurnok: '11.7120', eurdkk: '7.4603', eurusd: '1.1490', brent: '72.40' });
  const [overnight, setOvernight] = useState('Equities softer in Asia; EUR/NOK up 0.3% as Brent slipped below $73.');
  const [today, setToday] = useState('08:00 Swedish CPIF (cons. 2.3% y/y). 14:30 US CPI.');
  const [desk, setDesk] = useState('Active in 1M–3M EUR/SEK swaps; year-end turn interest picking up in USD/NOK.');
  const note = `SCANDI FX MORNING · ${new Date().toISOString().slice(0, 10)}

LEVELS  EUR/SEK ${lv.eursek} · EUR/NOK ${lv.eurnok} · EUR/DKK ${lv.eurdkk} · EUR/USD ${lv.eurusd} · Brent ${lv.brent}

OVERNIGHT  ${overnight}

TODAY  ${today}

ON THE DESK  ${desk}

This is market colour, not investment advice. Prices indicative.`;

  return (
    <article>
      <LessonHeader id="news" />

      <Section title="1. The calendar">
        <InPlainWords>
          Currencies move most when something new is learned: an inflation number, a central bank decision, a jump in oil. Each
          release has a <Term name="Consensus">consensus</Term> forecast, and the market moves on the{' '}
          <Term name="Data surprise">surprise</Term>, the gap between the actual number and what was expected. A broker needs to know
          what is coming today, when, what is expected, and which way a surprise would push each currency, because clients will
          call the second it comes out.
        </InPlainWords>
        <div className="table-wrap">
          <table className="data">
            <thead><tr><th>Event</th><th>Moves</th><th className="wrap">When (typical)</th><th className="wrap">Why it matters</th></tr></thead>
            <tbody>
              {calendar.map(([a, b, c, d]) => <tr key={a}><td>{a}</td><td>{b}</td><td className="wrap">{c}</td><td className="wrap">{d}</td></tr>)}
            </tbody>
          </table>
        </div>
        <p className="muted">Times and frequencies are typical and change: always check the central banks’ published calendars.</p>
      </Section>

      <Section title="2. Surprises and reactions">
        <TexBlock>{String.raw`z = \frac{\text{actual} - \text{consensus}}{\text{spread of forecasts}}, \qquad \text{move} \approx \beta \times z \times (1 + \text{positioning})`}</TexBlock>
        <Symbols
          items={[
            ['z', 'The surprise in standard deviations of the forecasts'],
            ['\\beta', 'How many pips the pair usually moves per one-standard-deviation surprise'],
            ['\\text{positioning}', 'How crowded the market was on the wrong side: extra fuel for the move'],
          ]}
        />
        <div className="sector-picker">
          <Toggle label="Event" value={ev} onChange={chooseEvent} options={(Object.keys(events) as EventId[]).map((k) => ({ value: k, label: events[k].label }))} />
        </div>
        <Playground
          controls={
            <>
              <Slider label={`Actual (consensus ${e.consensus}${e.unit})`} value={actual} min={e.consensus - 4 * e.sd} max={e.consensus + 4 * e.sd} step={e.sd / 4} onChange={setActual} format={(v) => `${v.toFixed(ev === 'nfp' ? 0 : 2)}${e.unit}`} />
              <Slider label="Market positioned against the surprise" value={crowd} min={0} max={1} step={0.1} onChange={setCrowd} format={(v) => (v === 0 ? 'neutral' : `${(v * 100).toFixed(0)}% extra`)} />
              <button type="button" className="button" onClick={() => setSeed((s) => s + 1)}>Replay with new noise</button>
            </>
          }
        >
          <Stats
            items={[
              { label: 'Surprise', value: `${z >= 0 ? '+' : ''}${num(z, 1)} sd` },
              { label: `${e.pair} 30 minutes later`, value: `${path[path.length - 1] >= 0 ? '+' : ''}${num(path[path.length - 1], 0)} pips` },
              { label: 'Level', value: (e.level + path[path.length - 1] * 1e-4).toFixed(4) },
            ]}
          />
          <Chart
            data={[line(mins, path.map((p) => e.level + p * 1e-4), e.pair, { line: { color: palette[0], width: 2, shape: 'hv' } })]}
            layout={{ shapes: [{ type: 'line', x0: 0, x1: 0, yref: 'paper', y0: 0, y1: 1, line: { color: palette[3], dash: 'dot' } }], yaxis: { tickformat: '.4f' } }}
            x="Minutes from the release (simulated)"
            y={e.pair}
            height={300}
          />
          <p className="muted" style={{ fontSize: 13.5 }}>{e.why}.</p>
        </Playground>
        <TryThis
          items={[
            'Set the actual equal to consensus: the line just wobbles. No surprise, no move (on average).',
            'Make CPIF 2 standard deviations above consensus, then add positioning: the drop in EUR/SEK is bigger, because people who were short SEK rush to cover.',
            'Switch to payrolls: USD/SEK moves the other way, because the surprise is about the dollar, not the krona.',
          ]}
        />
        <Note title="What the screen does not show">
          Markets react to the details too: core vs headline, revisions to last month, the central bank’s wording, a whisper number
          that differs from the published consensus. And they react to other markets moving at the same time. “It was in line but
          the krona still moved” usually has one of these explanations. A good broker tells the client which.
        </Note>
        <CodeRef file="src/models/scandi.ts">releaseReaction() makes the simulated path.</CodeRef>
      </Section>

      <Section title="3. Writing the morning note">
        <p>
          Many desks send clients a short market update before the open. It should take thirty seconds to read: levels, what
          happened overnight, what is coming today, and what the desk is seeing. Fill in the fields and the note writes itself.
        </p>
        <div className="form-grid">
          {(Object.keys(lv) as (keyof typeof lv)[]).map((k) => (
            <label key={k}>{k === 'brent' ? 'Brent' : `${k.slice(0, 3).toUpperCase()}/${k.slice(3).toUpperCase()}`}<input value={lv[k]} onChange={(ev2) => setLv((x) => ({ ...x, [k]: ev2.target.value }))} /></label>
          ))}
        </div>
        <div className="form-grid" style={{ gridTemplateColumns: '1fr' }}>
          <label>Overnight<input value={overnight} onChange={(ev2) => setOvernight(ev2.target.value)} /></label>
          <label>Today<input value={today} onChange={(ev2) => setToday(ev2.target.value)} /></label>
          <label>On the desk (no names, no sizes that identify anyone)<input value={desk} onChange={(ev2) => setDesk(ev2.target.value)} /></label>
        </div>
        <pre className="note-out">{note}</pre>
        <button type="button" className="button" onClick={() => navigator.clipboard?.writeText(note)}>Copy the note</button>
        <Example title="What makes a good note">
          Facts before opinions, numbers before adjectives, and nothing that could identify a client or their order. “Active in
          1M–3M swaps” is colour; “Bank X is selling €500m” is a leak of confidential information (Module 9).
        </Example>
        <OnTheJob>
          Read the FT, Bloomberg or Reuters headlines, the Nordic central banks’ releases and the economic calendar every morning.
          Interviewers will ask what you read and what moved the krona this week: have a fresh one-line answer every day.
        </OnTheJob>
      </Section>

      <Takeaways
        items={[
          'Markets move on surprises against consensus, not on the numbers themselves.',
          'Know which way a surprise pushes each pair: hawkish data strengthens that currency.',
          'Positioning amplifies or reverses a move; details and revisions matter.',
          'Riksbank, Norges Bank, ECB/Nationalbanken, CPIF, CPI-ATE, US data and oil are the Scandi desk’s calendar.',
          'A morning note: levels, overnight, today, desk colour. No client information, ever.',
        ]}
      />
      <InterviewCorner id="news" />
      <Quiz
        questions={[
          {
            q: 'Norges Bank cuts rates when the market expected no change. EUR/NOK most likely…',
            options: ['Falls', 'Rises', 'Stays put', 'Moves only the next day'],
            answer: 1,
            why: 'Lower NOK rates than expected make NOK less attractive: NOK weakens, EUR/NOK rises.',
          },
          {
            q: 'Consensus 2.3%, forecasts’ standard deviation 0.15%, actual 2.6%. The surprise is…',
            options: ['+0.3 sd', '+2 sd', '+3 sd', '−2 sd'],
            answer: 1,
            why: '(2.6 − 2.3) / 0.15 = +2 standard deviations: a large surprise.',
          },
          {
            q: 'Which belongs in a client morning note?',
            options: ['“Bank C is a big seller of NOK today”', '“Swap interest picking up over the year-end”', '“Our client X will hedge after CPIF”', '“A colleague heard the Riksbank will hike”'],
            answer: 1,
            why: 'Only general colour. The others reveal client information or spread unverified rumours: conduct issues.',
          },
        ]}
      />
      <LessonFooter id="news" />
    </article>
  );
}
