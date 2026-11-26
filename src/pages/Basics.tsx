import { useState } from 'react';
import { Chart, line, palette } from '../components/Chart';
import { Playground, Slider, Stats, pct } from '../components/Controls';
import { CodeRef, Example, InPlainWords, InterviewCorner, LessonFooter, LessonHeader, Note, OnTheJob, Quiz, Section, Takeaways, Term, TryThis } from '../components/Lesson';
import { brokerage } from '../models/broking';

const range = (n: number) => Array.from({ length: n }, (_, i) => i + 1);

export default function Basics() {
  // ── Why reach matters ──
  const [p, setP] = useState(0.1);
  const [banks, setBanks] = useState(25);
  const ns = range(40);
  const fill = (n: number, q: number) => 1 - (1 - q) ** n;

  // ── How a desk earns ──
  const [dailyVol, setDailyVol] = useState(3000);
  const [fee, setFee] = useState(6);
  const [days, setDays] = useState(250);
  const perSide = brokerage(dailyVol, fee);
  const annual = perSide * 2 * days;

  return (
    <article>
      <LessonHeader id="basics" />

      <Section title="1. What an interdealer broker does">
        <InPlainWords>
          Banks trade currencies with each other all day. A bank that wants to buy €200m against Swedish kronor could ring ten
          other banks, one after another, and tell each of them what it wants. Or it can ring one{' '}
          <Term name="Interdealer broker">interdealer broker</Term>, who is already talking to all of those banks, knows who is
          bidding and who is offering, and can find the other side in seconds, without anyone learning who is behind the order
          until the trade is done. That is the job: the broker is the market’s switchboard. The broker never owns the position;
          it earns <Term name="Brokerage">brokerage</Term> from both sides for bringing them together.
        </InPlainWords>
        <div className="table-wrap">
          <table className="data">
            <thead>
              <tr><th>Who</th><th className="wrap">What they do</th><th className="wrap">Takes market risk?</th></tr>
            </thead>
            <tbody>
              <tr><td>Interdealer broker (voice / hybrid)</td><td className="wrap">Collects bids and offers from dealers, shows the best prices, matches buyer and seller, gives up names after the trade</td><td className="wrap">No: <Term name="Matched principal">matched</Term> or agency only</td></tr>
              <tr><td>Market maker (a bank’s dealer)</td><td className="wrap">Quotes two-way prices to clients and other banks and manages the resulting position</td><td className="wrap">Yes</td></tr>
              <tr><td>Electronic platform</td><td className="wrap">A screen where dealers post and hit prices automatically</td><td className="wrap">No (the platform), yes (the users)</td></tr>
              <tr><td>End client (fund, corporate)</td><td className="wrap">Trades with a bank to hedge or invest; does not usually use an interdealer broker directly</td><td className="wrap">Yes</td></tr>
            </tbody>
          </table>
        </div>
        <p>
          Three things make banks pay for that service. <strong>Reach</strong>: one call covers the whole street.{' '}
          <strong>Anonymity</strong>: names are only revealed when the deal is done (a process called{' '}
          <Term name="Name give-up">name give-up</Term>), so a bank can show a large interest without moving the market against
          itself. <strong>Information</strong>: the broker sees the whole market and can tell a client where things really trade.
        </p>
        <Playground
          controls={
            <>
              <Slider label="Chance any one bank has the other side right now" value={p} min={0.02} max={0.4} step={0.01} onChange={setP} format={(v) => pct(v, 0)} />
              <Slider label="Banks the broker talks to" value={banks} min={1} max={40} step={1} onChange={setBanks} format={(v) => String(v)} />
            </>
          }
        >
          <Stats
            items={[
              { label: 'Chance a single call finds the other side', value: pct(p, 0) },
              { label: `Chance the broker finds it (${banks} banks)`, value: pct(fill(banks, p), 0) },
              { label: 'Calls a bank would make alone, on average', value: (1 / p).toFixed(1), hint: 'and each call leaks information' },
            ]}
          />
          <Chart
            data={[
              line(ns, ns.map((n) => fill(n, p)), 'Chance of finding the other side', { line: { color: palette[0], width: 3 } }),
              { x: [banks], y: [fill(banks, p)], type: 'scatter', mode: 'markers', name: 'This broker', marker: { color: palette[1], size: 11 } },
            ]}
            layout={{ yaxis: { tickformat: '.0%', range: [0, 1.02] } }}
            x="Number of dealers the broker is talking to"
            y="Probability"
            height={300}
          />
        </Playground>
        <TryThis
          items={[
            'Set the chance per bank to 5% (an illiquid product such as a 9-month NOK/SEK swap). With one bank it is hopeless; with 30 it is likely. That is why brokers matter most in less liquid products.',
            'At 30% (spot EUR/SEK in small size) a bank finds a price on its own easily. This is where electronic platforms took over.',
          ]}
        />
      </Section>

      <Section title="2. Voice, hybrid and electronic">
        <p>
          Spot FX between banks in normal sizes is now mostly traded on screens. Voice broking survives, and does well, where a
          trade needs a human: large sizes, less liquid pairs and tenors, forward-starting or broken-dated{' '}
          <Term name="FX swap">FX swaps</Term>, option structures, and fast markets when screen prices disappear. Most desks today
          are <Term name="Hybrid broking">hybrid</Term>: the broker works the phone and chat and also runs the firm’s screens.
        </p>
        <div className="table-wrap">
          <table className="data">
            <thead><tr><th>Product on a Scandi FX desk</th><th className="wrap">What it is</th><th className="wrap">Where it trades</th><th>Module</th></tr></thead>
            <tbody>
              <tr><td>Spot</td><td className="wrap">Exchange two currencies for settlement in two business days</td><td className="wrap">Mostly electronic; voice for size and in fast markets</td><td>1</td></tr>
              <tr><td>Outright forward</td><td className="wrap">Exchange at a fixed rate on a later date</td><td className="wrap">Voice and electronic; corporates hedge with these via banks</td><td>2</td></tr>
              <tr><td>FX swap (short dates to 1Y+)</td><td className="wrap">Buy on one date, sell back on another; the interbank funding product</td><td className="wrap">The core voice product: O/N, T/N, S/N, 1W–1Y, turns, broken dates</td><td>3</td></tr>
              <tr><td>FX options</td><td className="wrap">The right to exchange at a strike; quoted in volatility</td><td className="wrap">Largely voice: ATM, risk reversals, butterflies, structures</td><td>5</td></tr>
            </tbody>
          </table>
        </div>
        <Note title="How big is the FX market?">
          The BIS Triennial Survey puts global FX turnover at several trillion dollars a day, and FX swaps are the largest single
          product, bigger than spot. The Scandi currencies are small next to the dollar or euro, but they are among the more
          actively traded smaller currencies, and the Nordic banks fund themselves heavily through FX swaps. That is the market this
          desk serves.
        </Note>
      </Section>

      <Section title="3. How the desk earns">
        <p>
          A broker charges brokerage to both sides of each trade, usually a small fee per million of notional, with schedules
          agreed with each bank (and, for swaps, often scaled by tenor). Rates here are illustrative: real schedules are negotiated
          and confidential.
        </p>
        <Playground
          controls={
            <>
              <Slider label="Desk volume per day (millions, one side)" value={dailyVol} min={250} max={10000} step={250} onChange={setDailyVol} format={(v) => `${v.toLocaleString('en-US')}m`} />
              <Slider label="Fee per million, per side" value={fee} min={1} max={25} step={0.5} onChange={setFee} format={(v) => `€${v}`} />
              <Slider label="Trading days a year" value={days} min={200} max={260} step={1} onChange={setDays} format={(v) => String(v)} />
            </>
          }
        >
          <Stats
            items={[
              { label: 'Brokerage per day (both sides)', value: `€${Math.round(perSide * 2).toLocaleString('en-US')}` },
              { label: 'Per year', value: `€${(annual / 1e6).toFixed(1)}m` },
              { label: 'Brokerage on one €50m trade', value: `€${Math.round(brokerage(50, fee) * 2)}`, hint: 'both sides together' },
            ]}
          />
        </Playground>
        <Example>
          At €6 per million per side, a €50m swap earns the desk €300 from each bank, €600 in total. A desk doing €3bn of
          volume a day turns that into about €36k a day. Brokerage is small per trade, so the business lives on{' '}
          <strong>volume and relationships</strong>: being the broker banks call first.
        </Example>
        <CodeRef file="src/models/broking.ts" />
      </Section>

      <Section title="4. A day on the desk">
        <ul className="timeline">
          <li><time>07:00</time>In early. Read the overnight news and Asian session, check levels in EUR/SEK, EUR/NOK, EUR/DKK, USD and oil. Today’s data and central-bank calendar (Module 8).</li>
          <li><time>07:30</time>Prepare the <Term name="Run">run</Term>: the list of prices the desk will show clients this morning, by product and tenor.</li>
          <li><time>08:00</time>Markets open in Scandinavia. Phones and chats light up: banks call to show bids and offers, the brokers build the <Term name="Picture">picture</Term> and call it out (Module 6).</li>
          <li><time>08:00–10:00</time>Nordic data releases (CPI, GDP, labour market) and central bank decisions usually land in the morning, Nordic time. Fast markets: accuracy matters most here.</li>
          <li><time>All day</time>The trainee books every trade the moment it is done, checks tickets, sends confirmations, updates the blotter, answers simple client requests (Module 7).</li>
          <li><time>14:30</time>US data (08:30 New York). Dollar crosses move; USD/SEK and USD/NOK swaps reprice.</li>
          <li><time>17:00</time>The WM 4pm London <Term name="Fix">fix</Term> (17:00 in Copenhagen): a benchmark many clients trade at. A sensitive time for conduct (Module 9).</li>
          <li><time>Close</time>Reconcile the day’s trades with the banks’ confirmations, prepare client data (volumes, brokerage), and write up anything that went wrong.</li>
        </ul>
        <OnTheJob>
          The ad for a trainee on a Scandi FX desk lists: assisting brokers in executing trades, inputting trades into the booking
          systems, sending information to clients and collating data, liaising with clients by phone and in person, and monitoring
          markets and news. Each is a module here: 6, 7, 7, 6 and 8. Most of a trainee’s first months is booking accurately and
          learning to listen; trust on a desk is earned by never getting a ticket wrong.
        </OnTheJob>
      </Section>

      <Takeaways
        items={[
          'An interdealer broker matches banks with each other and earns brokerage from both sides; it does not take market risk.',
          'Banks pay for reach, anonymity and information. The less liquid the product, the more the broker is worth.',
          'Spot is mostly electronic; voice and hybrid broking dominate FX swaps, broken dates, larger sizes and options.',
          'Brokerage per trade is small: the business is volume and relationships.',
          'A trainee starts with booking, data and listening, then moves to taking calls.',
        ]}
      />
      <InterviewCorner id="basics" />
      <Quiz
        questions={[
          {
            q: 'When does each bank learn who the other side of a brokered trade is?',
            options: ['Before it shows a price', 'When the trade is agreed (name give-up)', 'Never', 'At settlement'],
            answer: 1,
            why: 'Prices are shown anonymously. Once the deal is done the broker gives each side the other’s name so they can check credit and settle.',
          },
          {
            q: 'Which product is the largest by daily turnover in global FX?',
            options: ['Spot', 'Outright forwards', 'FX swaps', 'FX options'],
            answer: 2,
            why: 'FX swaps: banks use them every day to fund themselves in other currencies and to roll positions.',
          },
          {
            q: 'An interdealer broker’s income comes mainly from…',
            options: ['Trading profits on its own positions', 'Brokerage fees from both sides of each trade', 'Interest on client deposits', 'Data subscriptions only'],
            answer: 1,
            why: 'Brokers earn fees per trade (and some data revenue). They are paid for matching, not for taking risk.',
          },
        ]}
      />
      <LessonFooter id="basics" />
    </article>
  );
}
