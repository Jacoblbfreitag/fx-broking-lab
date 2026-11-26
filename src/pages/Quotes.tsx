import { useState } from 'react';
import type { Data } from 'plotly.js';
import { Chart, line, linspace, palette } from '../components/Chart';
import { Playground, Slider, Stats, Toggle, num } from '../components/Controls';
import { TexBlock } from '../components/Formula';
import { MentalDrill } from '../components/MentalDrill';
import { CodeRef, Example, InPlainWords, InterviewCorner, LessonFooter, LessonHeader, OnTheJob, Quiz, Section, Symbols, Takeaways, Term, TryThis } from '../components/Lesson';
import { pairById, pairs } from '../data/markets';
import { crossChain, crossCommonBase, mid, pipValue, pnlQuoteCcy, spreadPips, splitQuote, twoWay, type TwoWay } from '../models/quotes';

const money = (x: number) => Math.round(x).toLocaleString('en-US');
const scandi = pairs.filter((p) => p.id !== 'EURUSD');

type CrossCase = 'NOKSEK' | 'USDSEK' | 'EURSEK';
const crossCases: Record<CrossCase, { title: string; legs: [string, string]; how: string; build: (a: TwoWay, b: TwoWay) => TwoWay }> = {
  NOKSEK: { title: 'NOK/SEK from EUR/NOK and EUR/SEK', legs: ['EURNOK', 'EURSEK'], how: 'Common base (EUR): divide. NOK/SEK = EUR/SEK ÷ EUR/NOK', build: (a, b) => crossCommonBase(a, b) },
  USDSEK: { title: 'USD/SEK from EUR/USD and EUR/SEK', legs: ['EURUSD', 'EURSEK'], how: 'Common base (EUR): divide. USD/SEK = EUR/SEK ÷ EUR/USD', build: (a, b) => crossCommonBase(a, b) },
  EURSEK: { title: 'EUR/SEK from EUR/USD and USD/SEK', legs: ['EURUSD', 'USDSEK'], how: 'Chain (USD in the middle): multiply. EUR/SEK = EUR/USD × USD/SEK', build: (a, b) => crossChain(a, b) },
};

export default function Quotes() {
  // ── Reading a quote ──
  const [pairId, setPairId] = useState('EURSEK');
  const pair = pairById(pairId);
  const [spread, setSpread] = useState(pair.spreadPips);
  const [amount, setAmount] = useState(10);
  const q = twoWay(pair.spot, spread, pair.pip);
  const bidS = splitQuote(q.bid, pair.decimals);
  const askS = splitQuote(q.ask, pair.decimals);
  const pv = pipValue(amount * 1e6, pair.pip);

  // ── P&L ──
  const [entry, setEntry] = useState(11.0015);
  const [exitPx, setExitPx] = useState(10.995);
  const [side, setSide] = useState<'buy' | 'sell'>('buy');
  const [size, setSize] = useState(25);
  const s = side === 'buy' ? 1 : -1;
  const exits = linspace(10.97, 11.03, 61);

  // ── Crosses ──
  const [cc, setCc] = useState<CrossCase>('NOKSEK');
  const c = crossCases[cc];
  const [sprA, setSprA] = useState(pairById(c.legs[0]).spreadPips);
  const [sprB, setSprB] = useState(pairById(c.legs[1]).spreadPips);
  const legA = twoWay(pairById(c.legs[0]).spot, sprA);
  const legB = twoWay(pairById(c.legs[1]).spot, sprB);
  const x = c.build(legA, legB);
  const relBp = (t: TwoWay) => ((t.ask - t.bid) / mid(t)) * 1e4;
  const pickCross = (v: CrossCase) => {
    setCc(v);
    setSprA(pairById(crossCases[v].legs[0]).spreadPips);
    setSprB(pairById(crossCases[v].legs[1]).spreadPips);
  };

  return (
    <article>
      <LessonHeader id="quotes" />

      <Section title="1. Reading a two-way price">
        <InPlainWords>
          An FX price tells you how much of one currency buys one unit of another. In EUR/SEK = 11.00, the euro is the{' '}
          <Term name="Base currency">base currency</Term> and the krona the <Term name="Quote currency">quote currency</Term>: one
          euro costs 11 kronor. A market maker always shows two prices: the <Term name="Bid">bid</Term>, where they buy the base
          currency, and the <Term name="Offer">offer</Term> (ask), where they sell it. If you want to sell euros you “hit the bid”;
          if you want to buy euros you “pay the offer”. The gap between them is the <Term name="Spread">spread</Term>, measured in{' '}
          <Term name="Pip">pips</Term>.
        </InPlainWords>
        <div className="sector-picker">
          <Toggle label="Pair" value={pairId} onChange={(v) => { setPairId(v); setSpread(pairById(v).spreadPips); }} options={scandi.map((p) => ({ value: p.id, label: `${p.base}/${p.quote}` }))} />
        </div>
        <Playground
          controls={
            <>
              <Slider label="Spread" value={spread} min={1} max={80} step={1} onChange={setSpread} format={(v) => `${v} pips`} />
              <Slider label="Amount" value={amount} min={1} max={200} step={1} onChange={setAmount} format={(v) => `${pair.base} ${v}m`} />
              <p className="muted" style={{ margin: 0, fontSize: 13 }}>{pair.note}</p>
            </>
          }
        >
          <div className="picture">
            <span>{bidS.bigFigure}<u>{bidS.pips}</u> / {askS.bigFigure}<u>{askS.pips}</u></span>
            <small>said on the desk: “{bidS.pips}–{askS.pips}”{bidS.bigFigure !== askS.bigFigure ? ' (the big figure changes inside the spread)' : ''}</small>
          </div>
          <Stats
            items={[
              { label: `Client sells ${pair.base} at`, value: num(q.bid, pair.decimals), hint: 'hits the bid' },
              { label: `Client buys ${pair.base} at`, value: num(q.ask, pair.decimals), hint: 'pays the offer' },
              { label: 'Spread', value: `${num(spreadPips(q, pair.pip), 0)} pips` },
              { label: 'One pip is worth', value: `${pair.quote} ${money(pv)}`, hint: `on ${pair.base} ${amount}m` },
              { label: 'Cost of crossing the spread', value: `${pair.quote} ${money(pv * spread)}`, hint: 'buy then sell straight away' },
            ]}
          />
        </Playground>
        <TexBlock>{String.raw`\text{P\&L (quote ccy)} = \pm\,N \times (S_{\text{exit}} - S_{\text{entry}}), \qquad \text{pip value} = N \times 0.0001`}</TexBlock>
        <Symbols
          items={[
            ['N', 'Notional in the base currency (e.g. €10,000,000)'],
            ['S', 'Exchange rate: units of quote currency per one base unit'],
            ['\\pm', '+ if you bought the base currency, − if you sold it'],
          ]}
        />
        <TryThis
          items={[
            'Switch to EUR/DKK. The spread is a few pips because the peg keeps it in a tiny range (Module 4). On DKK 100m one pip is only DKK 10,000.',
            'Notice that the pip value is always in the QUOTE currency. On EUR/SEK it is in kronor, on USD/NOK in kroner. To report it in euros you convert it at spot.',
            'On the desk the “big figure” (11.00) is assumed and only the last two digits are spoken. If the big figure changes inside the spread, say it out loud to avoid an expensive misunderstanding.',
          ]}
        />
      </Section>

      <Section title="2. Pips and P&L">
        <Playground
          controls={
            <>
              <Toggle value={side} onChange={setSide} options={[{ value: 'buy', label: 'Bought EUR' }, { value: 'sell', label: 'Sold EUR' }]} />
              <Slider label="Amount" value={size} min={1} max={100} step={1} onChange={setSize} format={(v) => `€${v}m`} />
              <Slider label="Entry rate" value={entry} min={10.97} max={11.03} step={0.0001} onChange={setEntry} format={(v) => v.toFixed(4)} />
              <Slider label="Exit rate" value={exitPx} min={10.97} max={11.03} step={0.0001} onChange={setExitPx} format={(v) => v.toFixed(4)} />
            </>
          }
        >
          <Stats
            items={[
              { label: 'Move', value: `${num((exitPx - entry) / 1e-4, 0)} pips` },
              { label: 'P&L', value: `SEK ${money(pnlQuoteCcy(s as 1 | -1, size * 1e6, entry, exitPx))}` },
              { label: 'In EUR (at exit rate)', value: `€${money(pnlQuoteCcy(s as 1 | -1, size * 1e6, entry, exitPx) / exitPx)}` },
            ]}
          />
          <Chart
            data={[
              line(exits, exits.map((e) => pnlQuoteCcy(s as 1 | -1, size * 1e6, entry, e) / 1e3), 'P&L (SEK thousands)', { line: { color: palette[0], width: 3 } }),
              { x: [exitPx], y: [pnlQuoteCcy(s as 1 | -1, size * 1e6, entry, exitPx) / 1e3], type: 'scatter', mode: 'markers', name: 'Now', marker: { color: palette[1], size: 11 } } as Data,
            ]}
            x="EUR/SEK at exit"
            y="SEK thousands"
            height={300}
          />
        </Playground>
        <Example>
          You buy €25m EUR/SEK at 11.0015; it falls to 10.9940 bid. You lose 75 pips. One pip on €25m is SEK 2,500, so the loss is
          75 × 2,500 = SEK 187,500 (about €17k). The habit to build: <strong>pips × pip value</strong>, said out loud, every
          time.
        </Example>
      </Section>

      <Section title="3. Cross rates">
        <p>
          Most Scandi liquidity is against the euro. A price in NOK/SEK or USD/SEK is often built from two more liquid legs: a{' '}
          <Term name="Cross rate">cross rate</Term>. The trick is to get the bid and offer right: to buy the cross you must deal on
          the side of each leg that costs you, so the cross spread is wider than you might expect.
        </p>
        <div className="sector-picker">
          <Toggle label="Build" value={cc} onChange={pickCross} options={(Object.keys(crossCases) as CrossCase[]).map((k) => ({ value: k, label: k.slice(0, 3) + '/' + k.slice(3) }))} />
        </div>
        <Playground
          controls={
            <>
              <Slider label={`${c.legs[0].slice(0, 3)}/${c.legs[0].slice(3)} spread`} value={sprA} min={1} max={60} step={1} onChange={setSprA} format={(v) => `${v} pips`} />
              <Slider label={`${c.legs[1].slice(0, 3)}/${c.legs[1].slice(3)} spread`} value={sprB} min={1} max={60} step={1} onChange={setSprB} format={(v) => `${v} pips`} />
              <p className="muted" style={{ margin: 0, fontSize: 13 }}>{c.how}</p>
            </>
          }
        >
          <div className="table-wrap">
            <table className="data">
              <thead><tr><th>Pair</th><th>Bid</th><th>Offer</th><th>Spread (pips)</th><th>Spread (bp of price)</th></tr></thead>
              <tbody>
                {[
                  [c.legs[0], legA],
                  [c.legs[1], legB],
                  [cc, x],
                ].map(([name, t]) => (
                  <tr key={name as string} style={{ fontWeight: name === cc ? 700 : 400 }}>
                    <td>{(name as string).slice(0, 3)}/{(name as string).slice(3)}{name === cc ? ' (cross)' : ''}</td>
                    <td>{(t as TwoWay).bid.toFixed(4)}</td>
                    <td>{(t as TwoWay).ask.toFixed(4)}</td>
                    <td>{spreadPips(t as TwoWay).toFixed(1)}</td>
                    <td>{relBp(t as TwoWay).toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Playground>
        <TexBlock>{String.raw`\text{NOK/SEK}_{\text{bid}} = \frac{\text{EUR/SEK}_{\text{bid}}}{\text{EUR/NOK}_{\text{offer}}}, \qquad \text{NOK/SEK}_{\text{offer}} = \frac{\text{EUR/SEK}_{\text{offer}}}{\text{EUR/NOK}_{\text{bid}}}`}</TexBlock>
        <Example title="Why the bid uses the offer of one leg">
          To buy NOK with SEK through euros you do two trades. First you buy euros with your kronor, so you pay the EUR/SEK
          offer. Then you sell those euros for kroner, so you hit the EUR/NOK bid. Each krone has cost you EUR/SEK offer ÷ EUR/NOK
          bid kronor: that is the NOK/SEK offer. The bid is the mirror image. Each leg is dealt on its worse side, so the cross
          spread in basis points is roughly the sum of the two legs’ spreads.
        </Example>
        <TryThis
          items={[
            'Compare the last column: the cross spread in basis points is about the sum of the two legs. That is why a bank with a real NOK/SEK interest calls a broker who may find a direct NOK/SEK counterparty instead.',
            'Switch to EUR/SEK built through USD. EUR/USD is so tight that the cross is almost as tight as USD/SEK alone.',
          ]}
        />
        <CodeRef file="src/models/quotes.ts" />
      </Section>

      <Section title="4. Practise: quick-fire arithmetic">
        <p>
          Brokers do these sums in their heads while talking. Type the answer and press Enter. You can write 25k or 1.5m.
        </p>
        <MentalDrill kinds={['side', 'pips', 'pnl', 'convert', 'cross']} />
        <OnTheJob>
          A senior broker will ask “what’s a pip on 50 euro-sek?” or “where’s NOK/SEK off those?” without warning. Answering in
          two seconds, correctly, is how a trainee earns the right to take calls. Accuracy first: one wrong figure on a recorded
          line is worse than a slow right one.
        </OnTheJob>
      </Section>

      <Takeaways
        items={[
          'Base/quote: EUR/SEK 11.00 means one euro costs 11 kronor. Bid = market buys the base, offer = market sells it.',
          'Client sells base → hits the bid; client buys base → pays the offer.',
          'One pip on 1 million of base is 100 units of the quote currency for 4-decimal pairs.',
          'Crosses: common base → divide; chain → multiply. Deal each leg on its worse side.',
          'Speak only the pips, but say the big figure when it changes or could be misunderstood.',
        ]}
      />
      <InterviewCorner id="quotes" />
      <Quiz
        questions={[
          {
            q: 'EUR/NOK is 11.6980 / 11.7020. A bank wants to buy NOK 117m. Roughly how many euros does it pay?',
            options: ['€10.0017m', '€9.9983m', '€10.0000m', '€10.0034m'],
            answer: 0,
            why: 'Buying NOK means selling EUR, so the bank hits the EUR/NOK bid, 11.6980: 117,000,000 ÷ 11.698 ≈ €10.0017m. The bid is the worse rate for a seller of euros, so it pays slightly more than €10m.',
          },
          {
            q: 'One pip on USD 40m USD/SEK is worth…',
            options: ['SEK 400', 'SEK 4,000', 'USD 4,000', 'SEK 40,000'],
            answer: 1,
            why: '40,000,000 × 0.0001 = 4,000, in the quote currency: SEK.',
          },
          {
            q: 'EUR/SEK 11.0000 and EUR/USD 1.1500. USD/SEK is about…',
            options: ['12.6500', '9.5652', '0.1045', '10.4545'],
            answer: 1,
            why: 'Common base EUR: USD/SEK = EUR/SEK ÷ EUR/USD = 11 ÷ 1.15 ≈ 9.5652.',
          },
        ]}
      />
      <LessonFooter id="quotes" />
    </article>
  );
}
