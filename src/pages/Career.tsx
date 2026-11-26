import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Toggle } from '../components/Controls';
import { MentalDrill } from '../components/MentalDrill';
import { Example, InterviewCard, LessonFooter, LessonHeader, Note, OnTheJob, Section, Takeaways, TryThis } from '../components/Lesson';
import { extraTopics, interviewQuestions } from '../data/interview';
import { lessons } from '../lessons';

const topicLabel = (id: string) => extraTopics[id] ?? lessons.find((l) => l.id === id)?.title ?? id;

const adLines: [string, string, string][] = [
  ['Assist brokers in the day-to-day tasks associated with executing trades', 'Keep the book of prices, listen on the lines, repeat details back, check names and credit', '/voice'],
  ['Inputting trades into the internal booking systems', 'Book every trade at once and correctly: dates, amounts, rates, names, brokerage', '/booking'],
  ['Sending information to clients and collating data', 'Runs, morning notes, end-of-day and monthly volume and brokerage summaries', '/news'],
  ['Liaise with clients via telephone and in person', 'Build relationships at Nordic and international banks; desk language; in Danish or Swedish', '/voice'],
  ['Monitor markets and follow financial news', 'Know levels, the calendar, and why SEK, NOK and DKK moved today', '/scandi'],
  ['Highest standards of integrity and regulatory awareness', 'Recorded lines, confidentiality, no fictitious prices, escalate concerns', '/conduct'],
  ['Strong analytical mindset and numerical skills; proficient with Excel', 'Mental arithmetic on pips and crosses; SUMIFS, pivots, value dates', '/quotes'],
  ['Strong interest in commodity markets, trading or broking', 'Have a view on oil and NOK; know the products a broker covers', '/scandi'],
];

const STORAGE_KEY = 'fxbl-checklist-v1';
const checklistItems = [
  'Can read a two-way quote, say who buys and sells at which price, and compute pip value in my head (Module 1)',
  'Can build NOK/SEK and USD/SEK with correct bid and offer (Module 1)',
  'Can find spot and 1M dates with a Swedish, Norwegian or Danish holiday in the way (Module 2)',
  'Can explain forward points from interest rates and say their sign for EUR/SEK, EUR/NOK, USD/SEK (Module 2)',
  'Can explain an FX swap, T/N and the turn in two minutes (Module 3)',
  'Can explain the DKK peg, the oil–NOK link and why SEK is a risk-on currency (Module 4)',
  'Know what ATM, 25Δ risk reversal and butterfly mean (Module 5)',
  'Know the desk words: mine, yours, given, paid, off, choice, done (Module 6)',
  'Can list the checks on a trade ticket and the classic booking errors (Module 7)',
  'Know today’s levels and this week’s calendar for SEK, NOK, DKK (Module 8)',
  'Can explain MiFID II recording, MAR and the FX Global Code, and how I would escalate (Module 9)',
  'Scored 10+ with no mistakes in the 90-second drill below, three days running',
  'Have three STAR stories: pressure, a mistake I owned, a relationship I built',
  'Can talk about prices and numbers fluently in Danish or Swedish',
];

function loadChecks(): boolean[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? (JSON.parse(raw) as boolean[]) : [];
    return checklistItems.map((_, i) => Boolean(parsed[i]));
  } catch {
    return checklistItems.map(() => false);
  }
}

export default function Career() {
  const [checks, setChecks] = useState<boolean[]>(() => checklistItems.map(() => false));
  useEffect(() => setChecks(loadChecks()), []);
  const toggleCheck = (i: number) =>
    setChecks((c) => {
      const next = c.map((v, j) => (j === i ? !v : v));
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        /* storage unavailable: the checklist still works for this visit */
      }
      return next;
    });

  const [topic, setTopic] = useState('all');
  const [level, setLevel] = useState<'all' | 'core' | 'stretch'>('all');
  const [query, setQuery] = useState('');
  const shown = useMemo(
    () => interviewQuestions.filter((q) => (topic === 'all' || q.topic === topic) && (level === 'all' || q.level === level) && (!query || (q.q + ' ' + q.a).toLowerCase().includes(query.toLowerCase()))),
    [topic, level, query],
  );
  const [drill, setDrill] = useState<number | null>(null);
  const nextDrill = () =>
    setDrill((d) => {
      if (shown.length <= 1) return 0;
      let k = Math.floor(Math.random() * shown.length);
      if (k === d) k = (k + 1) % shown.length;
      return k;
    });
  const topics = [...lessons.map((l) => l.id), ...Object.keys(extraTopics)].filter((t) => interviewQuestions.some((q) => q.topic === t));

  return (
    <article>
      <LessonHeader id="career" />

      <Section title="1. The role, decoded">
        <p>
          A trainee broker job ad reads like a list of soft skills, but every line is a concrete task. Here is what each one means
          on a Scandi FX desk and where this course covers it.
        </p>
        <div className="table-wrap">
          <table className="data">
            <thead><tr><th className="wrap">The ad says</th><th className="wrap">On the desk it means</th><th>Study</th></tr></thead>
            <tbody>
              {adLines.map(([a, b, path]) => (
                <tr key={a}>
                  <td className="wrap">{a}</td>
                  <td className="wrap">{b}</td>
                  <td><Link to={path}>Module {lessons.find((l) => l.path === path)?.number}</Link></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Note title="Danish or Swedish">
          Product words stay in English (“mine”, “T/N”, “25 risky”), but many Nordic clients prefer to talk in their own language,
          and relationships are built in it. Practise saying prices and amounts out loud in Danish or Swedish until it is automatic:
          Danish numbers (halvtreds, halvfjerds) are a classic source of mishearing on a fast line. Norwegian clients will usually
          be happy in Danish or Swedish.
        </Note>
      </Section>

      <Section title="2. What the process looks like">
        <div className="table-wrap">
          <table className="data">
            <thead><tr><th>Stage</th><th className="wrap">What they test</th><th className="wrap">How to prepare</th></tr></thead>
            <tbody>
              <tr><td>CV &amp; application</td><td className="wrap">Interest in markets, client-facing experience, languages, attention to detail</td><td className="wrap">One page; anything competitive, front-facing or under pressure; your thesis; any trading or markets projects</td></tr>
              <tr><td>Numeracy test</td><td className="wrap">Speed and accuracy with mental arithmetic, percentages, rates</td><td className="wrap">The drill below, daily. Accuracy first, then speed</td></tr>
              <tr><td>First interview</td><td className="wrap">Motivation, personality, resilience, “why broking?”</td><td className="wrap">The behavioural and career questions below; a clear story</td></tr>
              <tr><td>Desk interviews</td><td className="wrap">Several brokers in turn: markets knowledge, quick sums, would they want you next to them for 10 hours a day</td><td className="wrap">Modules 1–4 and 8; today’s levels; energy and listening</td></tr>
              <tr><td>Time on the desk</td><td className="wrap">Some firms invite candidates to sit with the desk for a day</td><td className="wrap">Listen, take notes, ask good questions, be helpful, never interrupt a trade</td></tr>
              <tr><td>Final / HR / compliance</td><td className="wrap">Fit, integrity, background and regulatory checks</td><td className="wrap">Module 9; be straightforward about everything</td></tr>
            </tbody>
          </table>
        </div>
        <OnTheJob>
          Broking interviews are as much about personality as knowledge. Brokers hire people they trust on a recorded line and
          enjoy sitting next to: confident but not arrogant, quick but careful, competitive but a team player. Bring evidence of
          each, with stories.
        </OnTheJob>
      </Section>

      <Section title="3. The numeracy drill">
        <p>
          A 90-second round across all question types. Type answers and press Enter; 25k and 1.5m work. Do one round every day for
          a week before the interview.
        </p>
        <MentalDrill seconds={90} />
        <TryThis
          items={[
            'Say the working out loud while you answer, as you would on the desk: “pip on 25 is 2,500, times 40, 100k”.',
            'Turn off everything except cross rates and forward points if those are your weak spots.',
          ]}
        />
      </Section>

      <Section title="4. Skills checklist">
        <p className="muted">Ticks are saved in this browser only.</p>
        <ul className="checklist">
          {checklistItems.map((item, i) => (
            <li key={item}>
              <input type="checkbox" id={`chk-${i}`} checked={checks[i]} onChange={() => toggleCheck(i)} />
              <label htmlFor={`chk-${i}`}>{item}</label>
            </li>
          ))}
        </ul>
        <p>
          <strong>{checks.filter(Boolean).length} / {checklistItems.length}</strong> done.
        </p>
      </Section>

      <Section title="5. Interview question bank">
        <p>
          All {interviewQuestions.length} questions from the course. Answer out loud, in under a minute, before revealing the model
          answer. Use the drill to get them in random order.
        </p>
        <div className="career-filters">
          <select value={topic} onChange={(e) => { setTopic(e.target.value); setDrill(null); }} aria-label="Filter by topic" className="search" style={{ flex: '0 1 280px', minWidth: 0 }}>
            <option value="all">All topics</option>
            {topics.map((t) => <option key={t} value={t}>{topicLabel(t)}</option>)}
          </select>
          <Toggle value={level} onChange={(v) => { setLevel(v); setDrill(null); }} options={[{ value: 'all', label: 'All' }, { value: 'core', label: 'First round' }, { value: 'stretch', label: 'Stretch' }]} />
          <input className="search" type="search" placeholder="Search questions…" value={query} onChange={(e) => { setQuery(e.target.value); setDrill(null); }} />
          <button type="button" className="button" onClick={nextDrill} disabled={shown.length === 0}>
            {drill === null ? 'Start a drill' : 'Next random question'}
          </button>
          {drill !== null && <button type="button" className="link-button" onClick={() => setDrill(null)}>Show all</button>}
        </div>
        {shown.length === 0 && <p className="muted">No questions match.</p>}
        {drill !== null && shown[drill] ? (
          <InterviewCard key={shown[drill].q} q={shown[drill].q} a={shown[drill].a} level={shown[drill].level} topicLabel={topicLabel(shown[drill].topic)} />
        ) : (
          shown.map((x) => <InterviewCard key={x.q} q={x.q} a={x.a} level={x.level} topicLabel={topicLabel(x.topic)} />)
        )}
      </Section>

      <Section title="6. A four-week plan">
        <div className="table-wrap">
          <table className="data">
            <thead><tr><th>Week</th><th className="wrap">Learn</th><th className="wrap">Do</th></tr></thead>
            <tbody>
              <tr><td>1</td><td className="wrap"><Link to="/basics">Modules 0</Link>–<Link to="/forwards">2</Link></td><td className="wrap">Daily drill; start a one-page levels log (EUR/SEK, EUR/NOK, EUR/DKK, EUR/USD, Brent) every morning; write your “why broking” story</td></tr>
              <tr><td>2</td><td className="wrap"><Link to="/swaps">Modules 3</Link>–<Link to="/options">5</Link></td><td className="wrap">Read the latest Riksbank and Norges Bank decisions; practise explaining an FX swap to a friend in two minutes</td></tr>
              <tr><td>3</td><td className="wrap"><Link to="/voice">Modules 6</Link>–<Link to="/news">8</Link></td><td className="wrap">Rebuild the blotter summary in Excel; write three morning notes; practise prices aloud in Danish/Swedish</td></tr>
              <tr><td>4</td><td className="wrap"><Link to="/conduct">Module 9</Link> and the question bank</td><td className="wrap">Mock interviews using the drill above; prepare questions to ask; research the firm and its desks</td></tr>
            </tbody>
          </table>
        </div>
        <Example title="Good questions to ask them">
          <ul style={{ margin: '4px 0 0', paddingLeft: 20 }}>
            <li>What does a trainee’s first three months look like, and when do they take their first calls?</li>
            <li>Which products are growing on the desk: swaps, options, electronic?</li>
            <li>How is the desk’s voice and electronic business split, and how is that changing?</li>
            <li>What separates the trainees who succeed here from the ones who do not?</li>
          </ul>
        </Example>
        <Note title="Use your own work">
          A quantitative thesis, a markets project, or this course’s code is a good talking point. Be ready to explain one thing you
          built and one thing it taught you about markets, in plain words, in under a minute.
        </Note>
      </Section>

      <Takeaways
        items={[
          'Every line of the ad is a concrete task: booking, data, client contact, market monitoring, conduct.',
          'Expect numeracy tests and several brokers interviewing you in turn; practise mental maths daily.',
          'Know today’s levels and this week’s calendar, and have a short view with reasons.',
          'Show integrity, resilience and teamwork with specific stories.',
          'Fluency with numbers in Danish or Swedish is part of the job.',
        ]}
      />
      <LessonFooter id="career" />
    </article>
  );
}
