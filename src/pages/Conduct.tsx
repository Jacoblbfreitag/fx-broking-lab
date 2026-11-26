import { Example, InPlainWords, InterviewCorner, LessonFooter, LessonHeader, Note, OnTheJob, Quiz, Section, Takeaways, Term } from '../components/Lesson';

const rules: [string, string, string][] = [
  ['MiFID II / MiFIR (EU)', 'The main rulebook for investment firms: organisation, conflicts of interest, client categorisation, best execution, transparency and transaction reporting', 'Every recorded line, every client classification (banks are usually eligible counterparties), every report the firm files'],
  ['MAR: Market Abuse Regulation (EU)', 'Bans insider dealing, unlawful disclosure of inside information and market manipulation; firms must monitor and report suspicious orders (STORs)', 'What you may say, to whom, and what you must report'],
  ['FX Global Code', 'Industry principles for the wholesale FX market: ethics, governance, execution, information sharing, risk management, confirmation and settlement', 'Covers spot as well; most firms sign a statement of commitment'],
  ['The national regulator', 'In Denmark, Finanstilsynet supervises firms operating here (alongside the home regulator of a foreign firm)', 'Inspections, permissions, fitness and propriety'],
  ['AML / KYC', 'Anti-money-laundering rules: know who your clients are and report suspicions', 'Onboarding new counterparties, unusual activity'],
  ['Firm policies', 'Personal account dealing, gifts and entertainment, approved communication channels, escalation', 'Your daily behaviour, the rules you sign on day one'],
];

const abuse: [string, string, string][] = [
  ['Front-running', 'Trading, or tipping someone off, ahead of a client order you know about', 'You hear a bank needs €500m and tell a friend at another bank'],
  ['Spoofing / layering', 'Showing orders you do not intend to deal on, to move the price', 'A client asks you to show a big bid “just to see what happens”'],
  ['Fictitious prices', 'A broker showing a price no client has given, to make the market look busier or tighter', '“Put a 45 bid up, nobody will check”'],
  ['Wash trades', 'Trades that change nothing (same parties, back and forth) to fake volume', 'Two banks trade the same amount back and forth at the same price'],
  ['Collusion / information sharing', 'Sharing client or order information with competitors, coordinating prices', 'The 2013 FX benchmark chat rooms'],
  ['Misuse of inside information', 'Acting on or passing on non-public, price-sensitive information', 'A rumour of a central bank decision before it is published'],
];

export default function Conduct() {
  return (
    <article>
      <LessonHeader id="conduct" />

      <Section title="1. Why conduct is part of the job description">
        <InPlainWords>
          A broker spends the day hearing who wants to buy and sell what, in what size, before the rest of the market. That
          information is valuable, and misusing it is easy and tempting. So brokers work under strict rules: what you may share and
          with whom, which channels you may use, how prices may be shown, and what you must report. The rules are not paperwork
          around the job; they <em>are</em> the job. A broker whose clients cannot trust them with information has no clients.
        </InPlainWords>
        <div className="table-wrap">
          <table className="data">
            <thead><tr><th>Rulebook</th><th className="wrap">What it does</th><th className="wrap">Where you meet it</th></tr></thead>
            <tbody>
              {rules.map(([a, b, c]) => <tr key={a}><td>{a}</td><td className="wrap">{b}</td><td className="wrap">{c}</td></tr>)}
            </tbody>
          </table>
        </div>
        <Note title="A scope detail that interviewers like">
          In the EU, spot FX is not a MiFID “financial instrument”, so MiFID II and MAR mainly bite on FX forwards, swaps and
          options (with exceptions, e.g. some forwards used for payments). That is exactly why the{' '}
          <Term name="FX Global Code">FX Global Code</Term> matters: it covers spot too, and firms apply the same standards across
          every product. Saying “we behave the same whether or not the product is in scope” is the right attitude.
        </Note>
      </Section>

      <Section title="2. Recorded lines and confidentiality">
        <p>
          Under MiFID II, firms must <Term name="Call recording">record</Term> telephone conversations and electronic
          communications relating to client orders and transactions, and keep the records for at least five years. In practice
          every desk phone, turret line and approved chat is recorded and monitored. Two rules follow:
        </p>
        <ul>
          <li><strong>Business only on recorded, approved channels.</strong> Never on a personal phone, WhatsApp or a private email, even if the client asks.</li>
          <li><strong>Client information is <Term name="Confidential information">confidential</Term>.</strong> Share an order only to the extent needed to execute it, and never the client’s name before the trade (anonymity is part of the service).</li>
        </ul>
        <Example title="Colour versus leaking">
          Allowed: “There’s decent two-way interest in 3-month EUR/SEK this morning.” Not allowed: “Bank C needs to sell €500m by
          lunch.” The first is market colour, the second is a client’s confidential order. When unsure, leave it out.
        </Example>
      </Section>

      <Section title="3. What market abuse looks like on a broking desk">
        <div className="table-wrap">
          <table className="data">
            <thead><tr><th>Behaviour</th><th className="wrap">What it is</th><th className="wrap">How it might come up</th></tr></thead>
            <tbody>
              {abuse.map(([a, b, c]) => <tr key={a}><td>{a}</td><td className="wrap">{b}</td><td className="wrap">{c}</td></tr>)}
            </tbody>
          </table>
        </div>
        <Note title="The 2013 FX benchmark scandal">
          Traders at several large banks shared client order information in chat rooms and coordinated trading around the 4pm
          London <Term name="Fix">fix</Term>. Regulators in the UK, US and Switzerland fined the banks billions in 2014–15, people
          lost their jobs, and the industry wrote the FX Global Code (2017). The chat logs were the evidence: everything written on
          a work channel can end up in front of a regulator.
        </Note>
      </Section>

      <Section title="4. When something looks wrong: escalate">
        <ul className="timeline">
          <li><time>1</time><strong>Stop.</strong> Do not execute, show or send anything you are unsure about.</li>
          <li><time>2</time><strong>Ask.</strong> A clarifying question may resolve it (“is that price firm?”, “which entity is this for?”).</li>
          <li><time>3</time><strong>Escalate.</strong> Tell your senior broker or desk head; if it concerns them, go to compliance directly.</li>
          <li><time>4</time><strong>Record.</strong> Note what happened and when. Compliance decides whether a suspicious order report (<Term name="STOR">STOR</Term>) is needed.</li>
          <li><time>5</time><strong>Do not tip off.</strong> Never tell the person you are concerned about that you have escalated.</li>
        </ul>
        <OnTheJob>
          The job ad asks for someone who will be “escalating potential concerns or issues regarding market or personal conduct”.
          That is a real expectation of trainees, not boilerplate. In an interview, show that you would rather ask a silly question
          than stay quiet about a serious one.
        </OnTheJob>
        <Note title="EFPA and CISI">
          The ad mentions these as an advantage. <strong>EFPA</strong> (the European Financial Planning Association) certifications
          are widely used in Danish banks, with levels from investment assistant up to financial adviser.{' '}
          <strong>CISI</strong> (the UK Chartered Institute for Securities &amp; Investment) offers exams such as the International
          Introduction to Securities &amp; Investment and the Investment Operations Certificate, which cover markets, regulation and
          operations. Either shows commitment; neither is required to start.
        </Note>
      </Section>

      <Takeaways
        items={[
          'MiFID II: recorded lines, conflicts, best execution, reporting. MAR: no insider dealing, no unlawful disclosure, no manipulation.',
          'Spot FX sits outside MiFID/MAR in the EU, but the FX Global Code and firm policy cover it: same standards everywhere.',
          'Business only on recorded channels; client information is confidential.',
          'Never show a price nobody gave you, never fake volume, never trade or tip ahead of a client.',
          'Stop, ask, escalate, record, and do not tip off.',
        ]}
      />
      <InterviewCorner id="conduct" />
      <Quiz
        title="What would you do?"
        questions={[
          {
            q: 'A friend at another bank calls your desk line: “Anything big going on in NOK today?” You know a client has a large order.',
            options: ['Hint that something big is coming', 'Give general colour only, nothing that identifies an order', 'Tell them the size but not the name', 'Hang up and report them'],
            answer: 1,
            why: 'Market colour is fine; anything that reveals a specific client interest is confidential.',
          },
          {
            q: 'A client wants to discuss a trade on WhatsApp on your personal phone because the desk line is busy.',
            options: ['Fine if you write it down later', 'Move the conversation to a recorded, approved channel', 'Fine for small trades', 'Use email instead'],
            answer: 1,
            why: 'Business must be on recorded, approved channels. Personal messaging apps are a common cause of regulatory fines.',
          },
          {
            q: 'A senior broker tells you to call out a 45 bid “to get things going”, though no bank has bid 45.',
            options: ['Do it: they are senior', 'Do it but mark it indicative', 'Refuse politely and raise it with the desk head or compliance', 'Do it once'],
            answer: 2,
            why: 'Showing a fictitious price misleads the market. Seniority does not change the rules; escalate.',
          },
          {
            q: 'You notice two banks trading the same amount back and forth at the same price several times a day, ending flat.',
            options: ['Good for brokerage, ignore it', 'Ask them to stop', 'Escalate to compliance without telling the banks', 'Cancel the trades'],
            answer: 2,
            why: 'It looks like wash trading. Compliance decides whether to file a STOR; tipping off the banks is not allowed.',
          },
          {
            q: 'A bank offers you two expensive concert tickets after a good month.',
            options: ['Accept: it is relationship building', 'Check the gifts and entertainment policy and declare it before accepting', 'Accept and keep quiet', 'Sell them'],
            answer: 1,
            why: 'Firms have limits and registers for gifts and entertainment, to manage conflicts of interest. Check and declare first.',
          },
        ]}
      />
      <LessonFooter id="conduct" />
    </article>
  );
}
