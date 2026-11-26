import { useState } from 'react';
import { Slider, Toggle } from '../components/Controls';
import { CodeRef, Example, InPlainWords, InterviewCorner, LessonFooter, LessonHeader, Note, OnTheJob, Quiz, Section, Takeaways, Term, TryThis } from '../components/Lesson';
import { addOrder, picture, sortBook, type Order, type Side } from '../models/broking';
import { splitQuote } from '../models/quotes';

const banks = ['Bank A (Stockholm)', 'Bank B (Oslo)', 'Bank C (Copenhagen)', 'Bank D (London)', 'Bank E (Helsinki)'];
const short = (b: string) => b.split(' (')[0];
const pips = (p: number) => splitQuote(p).pips;

const startBook: Order[] = [
  { id: 1, bank: banks[0], side: 'bid', price: 10.994, amount: 20, time: 1 },
  { id: 2, bank: banks[3], side: 'offer', price: 10.9955, amount: 30, time: 2 },
  { id: 3, bank: banks[2], side: 'bid', price: 10.9935, amount: 50, time: 3 },
  { id: 4, bank: banks[1], side: 'offer', price: 10.996, amount: 25, time: 4 },
];

const phrases: [string, string, string][] = [
  ['“40 bid”, “I bid 40”', 'An order to buy the base currency at …40', 'Bank to broker: “I’ll bid 40 in 20 euro-sek”'],
  ['“at 55”, “I offer 55”', 'An order to sell at …55', '“55 offer in 30”'],
  ['“40–55, 20 by 30”', 'The picture: best bid and offer, then the amounts bid and offered', 'Broker to the market'],
  ['“Mine”', 'I buy at your offer (for the amount shown unless I say otherwise)', '“Mine 30 at 55” → done'],
  ['“Yours”', 'I sell at your bid', '“Yours 20 at 40” → done'],
  ['“Paid” / “taken”', 'Someone bought at the offer', '“55 paid!”'],
  ['“Given”', 'Someone sold at the bid', '“40 given!”'],
  ['“Off”', 'My order is cancelled. Must be acknowledged by the broker', '“My 40 bid is off” → “40 off”'],
  ['“Firm” / “live”', 'The price can be dealt on now', '“Is that firm?” “Firm.”'],
  ['“Indicative” / “subject”', 'Information only, not dealable without checking', '“Indic 45–60”'],
  ['“Choice”', 'Same bid and offer: you can buy or sell at that price', '“50 choice”'],
  ['“Your risk”', 'The broker warns the client the price may no longer be there', '“55 your risk”'],
  ['“Done”', 'Trade agreed; details and names to follow', '“Done 30 at 55, Bank B sells”'],
  ['“Nothing done”', 'No trade happened', '“Nothing done, 55 still there”'],
  ['“Change”', 'The price has changed; the old one is no longer valid', '“Change, now 45–60”'],
  ['“At best”', 'Deal at the best price available now', '“Buy 20 at best”'],
];

interface LogLine {
  text: string;
  done?: boolean;
}

export default function Voice() {
  const [book, setBook] = useState<Order[]>(startBook);
  const [log, setLog] = useState<LogLine[]>([{ text: 'Morning. Picture is 40–55, 20 by 30.' }]);
  const [time, setTime] = useState(5);
  const [bank, setBank] = useState(banks[4]);
  const [side, setSide] = useState<Side>('bid');
  const [price, setPrice] = useState(10.995);
  const [amount, setAmount] = useState(10);

  const pic = picture(book);
  const { bids, offers } = sortBook(book);
  const picText = pic.bid && pic.offer
    ? `${pips(pic.bid.price)}–${pips(pic.offer.price)}, ${pic.bid.amount} by ${pic.offer.amount}`
    : pic.bid
      ? `${pips(pic.bid.price)} bid in ${pic.bid.amount}, no offer`
      : pic.offer
        ? `${pips(pic.offer.price)} offered in ${pic.offer.amount}, no bid`
        : 'nothing shown';

  const show = () => {
    const incoming: Order = { id: time, bank, side, price, amount, time };
    const r = addOrder(book, incoming);
    const lines: LogLine[] = [{ text: `${short(bank)}: “${side === 'bid' ? `I bid ${pips(price)}` : `I offer ${pips(price)}`} in ${amount}”` }];
    for (const t of r.trades) {
      lines.push({
        text: `DONE ${t.amount}m at ${t.price.toFixed(4)}: ${short(t.buyer)} buys from ${short(t.seller)} (${t.aggressor === t.buyer ? `${pips(t.price)} paid` : `${pips(t.price)} given`}). Names given up, both sides to book and confirm.`,
        done: true,
      });
    }
    const after = picture(r.book);
    if (r.trades.length && after.bid && after.offer) lines.push({ text: `Broker: “Now ${pips(after.bid.price)}–${pips(after.offer.price)}, ${after.bid.amount} by ${after.offer.amount}.”` });
    setBook(r.book);
    setLog((l) => [...lines.reverse(), ...l]);
    setTime((t) => t + 1);
  };
  const cancel = (o: Order) => {
    setBook((b) => b.filter((x) => x.id !== o.id));
    setLog((l) => [{ text: `${short(o.bank)}: “My ${pips(o.price)} ${o.side === 'bid' ? 'bid' : 'offer'} is off.” Broker: “${pips(o.price)} off.”` }, ...l]);
  };
  const reset = () => {
    setBook(startBook);
    setLog([{ text: 'Morning. Picture is 40–55, 20 by 30.' }]);
    setTime(5);
  };

  const row = (o: Order, best: boolean) => (
    <tr key={o.id} className={best ? 'best' : ''}>
      <td>{short(o.bank)}</td>
      <td>{o.price.toFixed(4)}</td>
      <td>{o.amount}m</td>
      <td><button type="button" className="link-button" onClick={() => cancel(o)}>off</button></td>
    </tr>
  );

  return (
    <article>
      <LessonHeader id="voice" />

      <Section title="1. Building the picture">
        <InPlainWords>
          All morning banks call or message the broker: “I’ll bid 40 in 20 euro-sek”, “55 offer in 30”. The broker keeps a book
          of these interests and calls out the best bid and the best offer to everyone: the <Term name="Picture">picture</Term>.
          When a bank wants to deal on a shown price it says <Term name="Mine">“mine”</Term> (I buy at your offer) or{' '}
          <Term name="Yours">“yours”</Term> (I sell at your bid), and the trade is done. Best price has priority, and at the same
          price the order that came in first. The broker never takes the other side: they just bring the two banks together.
        </InPlainWords>
        <p className="muted">EUR/SEK spot, big figure 10.99. Amounts in millions of euros. Add orders as a bank, watch the picture, cross the spread to trade.</p>
        <div className="picture">
          <span>{picText}</span>
          <small>what the broker calls out</small>
        </div>
        <div className="playground">
          <div className="controls">
            <label className="toggle-wrap">
              <span className="toggle-label">Bank</span>
              <select className="search" style={{ minWidth: 0 }} value={bank} onChange={(e) => setBank(e.target.value)}>
                {banks.map((b) => <option key={b}>{b}</option>)}
              </select>
            </label>
            <Toggle value={side} onChange={setSide} options={[{ value: 'bid', label: 'Bid (buy EUR)' }, { value: 'offer', label: 'Offer (sell EUR)' }]} />
            <Slider label="Price" value={price} min={10.99} max={11.0} step={0.0005} onChange={setPrice} format={(v) => v.toFixed(4)} />
            <Slider label="Amount" value={amount} min={5} max={100} step={5} onChange={setAmount} format={(v) => `€${v}m`} />
            <button type="button" className="button" onClick={show}>Show it to the broker</button>
            <button type="button" className="link-button" onClick={reset}>Reset the book</button>
          </div>
          <div className="playground-main">
            <div className="book">
              <div>
                <h3>Bids (buyers of EUR)</h3>
                <table className="data"><tbody>{bids.length ? bids.map((o, i) => row(o, i === 0)) : <tr><td>no bids</td></tr>}</tbody></table>
              </div>
              <div>
                <h3>Offers (sellers of EUR)</h3>
                <table className="data"><tbody>{offers.length ? offers.map((o, i) => row(o, i === 0)) : <tr><td>no offers</td></tr>}</tbody></table>
              </div>
            </div>
            <h3>The line (newest first)</h3>
            <div className="log">
              {log.map((l, i) => <div key={log.length - i} className={l.done ? 'done' : ''}>{l.text}</div>)}
            </div>
          </div>
        </div>
        <TryThis
          items={[
            'As Bank E, bid 10.9945 in 10. You improve the bid: the picture becomes 45–55, 10 by 30. Your bid now has priority.',
            'As Bank E, bid 10.9955 in 50. You “pay” Bank D’s 55 offer: 30m trade at 10.9955 (the price that was shown), and your remaining 20m becomes the new best bid.',
            'As Bank A, offer at 10.9940 against your own bid. Nothing happens: a bank cannot trade with itself. Then click “off” on a resting order and see how the picture changes.',
          ]}
        />
        <CodeRef file="src/models/broking.ts">Price priority, then time priority; a crossing order trades at the resting order’s price.</CodeRef>
      </Section>

      <Section title="2. The language">
        <p>
          Desk language exists to be fast and unambiguous on a recorded line. A single word like “mine” creates a binding trade, so
          brokers use the standard words and always repeat the full details back.
        </p>
        <div className="table-wrap">
          <table className="data">
            <thead><tr><th>Said</th><th className="wrap">Means</th><th className="wrap">Example</th></tr></thead>
            <tbody>
              {phrases.map(([a, b, c]) => <tr key={a}><td>{a}</td><td className="wrap">{b}</td><td className="wrap">{c}</td></tr>)}
            </tbody>
          </table>
        </div>
        <Example title="A trade from start to finish">
          <strong>Bank D:</strong> “Euro-sek, 55 offer in 30.” <strong>Broker (to all):</strong> “40–55, 20 by 30.”{' '}
          <strong>Bank E:</strong> “Mine 30.” <strong>Broker:</strong> “Done. You buy 30 euro-sek at 10.9955, value spot,
          Monday 30th. Bank D sells.” <strong>Broker to D:</strong> “Your 55 is paid, you sell 30 at 10.9955 value 30th to Bank E.”{' '}
          Then the trainee books it, both sides get a confirmation, and the picture moves to “40 bid, 60 offered”.
        </Example>
        <Note title="Name give-up and credit">
          After a trade the broker <Term name="Name give-up">gives up the names</Term>. Each bank checks it has a{' '}
          <Term name="Credit line">credit line</Term> to the other. If one does not, the broker must find a solution fast (a
          different counterparty, or a smaller amount), all within the firm’s rules. Knowing which banks can deal with each other
          saves a lot of embarrassment.
        </Note>
      </Section>

      <Section title="3. When it goes wrong">
        <OnTheJob>
          Most disputes come from three things: a price that was “off” but not acknowledged, an amount that was not stated
          (“mine” on 30 when you wanted 50), and a value date assumed rather than said. The fix is boring and works: repeat every
          detail, say “off” back, and when in doubt, stop and ask a senior. Every line is recorded and can be replayed.
        </OnTheJob>
      </Section>

      <Takeaways
        items={[
          'The picture is the best bid and offer, with amounts: “40–55, 20 by 30”.',
          'Best price first; at equal prices, first in time. A crossing order trades at the resting price.',
          '“Mine” buys at the offer, “yours” sells at the bid. Both are binding on a firm price.',
          'Repeat the full details back: amount, pair, price, value date, counterparty.',
          'Names are given up after the trade; credit lines decide whether the two banks can deal.',
        ]}
      />
      <InterviewCorner id="voice" />
      <Quiz
        title="Desk drill: what happens?"
        questions={[
          {
            q: 'The picture is 40–55. Bank X says “yours 20”. What has happened?',
            options: ['X buys 20 at 55', 'X sells 20 at 40', 'X bids 20 at 40', 'Nothing until the broker confirms the price'],
            answer: 1,
            why: '“Yours” = I sell to you at your bid. X sells 20 at …40, to whoever was showing the 40 bid.',
          },
          {
            q: 'Bank A bids 45 at 09:01, Bank B bids 45 at 09:02. An offer at 45 comes in for 20. Who buys?',
            options: ['Bank B', 'Bank A', 'Split 10/10', 'The broker decides'],
            answer: 1,
            why: 'Same price, so time priority: Bank A was first.',
          },
          {
            q: 'A bank says “mine” but you are not sure if it meant 30 or 50. What do you do?',
            options: ['Book 30 since that was shown', 'Book 50 since that is bigger', 'Confirm the amount with the bank before calling done', 'Book 40'],
            answer: 2,
            why: 'Never guess. Clarify on the recorded line, then repeat the full details back.',
          },
          {
            q: 'A bank says “my 40 is off” but you are on another call and do not acknowledge it. Someone hits the 40. Is there a trade?',
            options: ['Yes, always', 'No, never', 'It depends on what the recording shows; the broker may have a problem', 'Only if the amount is small'],
            answer: 2,
            why: 'If the bank clearly pulled the price first, it is not bound, and the broker may be left with a mistake to resolve. This is why “off” must be acknowledged at once.',
          },
        ]}
      />
      <LessonFooter id="voice" />
    </article>
  );
}
