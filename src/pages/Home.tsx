import { Link } from 'react-router-dom';
import { lessons } from '../lessons';

export function Home() {
  return (
    <div className="home">
      <header className="hero">
        <h1>Scandi FX Broking Lab</h1>
        <p>
          An interactive course for anyone starting as a trainee broker on a Scandinavian FX desk at an interdealer broker. It
          covers what the desk trades (spot, forwards, FX swaps and options in SEK, NOK and DKK), how a voice broker works
          (prices, the picture, the words that make a trade), the back-office work a trainee does first (booking, confirmations,
          client data), and the regulation that governs it all. Every model is built from scratch in this app’s code, every
          idea comes with something you can push around, and every module ends with the interview questions it prepares you for.
        </p>
      </header>

      <section className="section">
        <h2>How to use this</h2>
        <ol className="how">
          <li>
            <strong>New to broking? Start with <Link to="/basics">Module 0</Link>.</strong> It explains what an interdealer broker
            is, who the clients are, and what a trainee does all day.
          </li>
          <li>
            <strong>Go in order.</strong> Modules 1–5 are the products: quotes and crosses, value dates and forwards, FX swaps,
            the Scandi currencies and FX options. Modules 6–9 are the job: voice broking, booking and data, following the news,
            and conduct. Module 10 turns it into an interview.
          </li>
          <li>
            <strong>Do the arithmetic yourself.</strong> Brokers do pips, cross rates and brokerage in their heads. Use the drills
            in <Link to="/quotes">Module 1</Link> and <Link to="/career">Module 10</Link> every day for a week before the interview.
          </li>
          <li>
            <strong>Use the Interview corner.</strong> Answer out loud before you reveal the model answer. All questions are
            collected on the <Link to="/career">career page</Link>.
          </li>
          <li>
            <strong>Read the code.</strong> The "In the code" boxes link to the model files in <code>src/models/</code>: value-date
            rules, forward pricing, the smile, the order book and the ticket checks.
          </li>
          <li>
            <strong>Forgot a term?</strong> Desk jargon is in the <Link to="/glossary">glossary</Link>; hover any underlined word.
          </li>
        </ol>
      </section>

      <section className="section">
        <h2>Modules</h2>
        <div className="cards">
          {lessons.map((l) => (
            <Link key={l.id} to={l.path} className="card">
              <div className="card-num">Module {l.number}</div>
              <div className="card-title">{l.title}</div>
              <div className="card-summary">{l.summary}</div>
            </Link>
          ))}
        </div>
      </section>

      <section className="section">
        <h2>Map of the course</h2>
        <div className="roadmap">
          <div><strong>The seat</strong><span>Interdealer brokers · voice and hybrid · the products · a day on the desk</span></div>
          <div><strong>The products</strong><span>Quotes · pips · crosses · value dates · forwards · FX swaps · options and vol</span></div>
          <div><strong>The markets</strong><span>The DKK peg · Riksbank and SEK · Norges Bank, oil and NOK · the data calendar</span></div>
          <div><strong>The job</strong><span>The picture · desk language · tickets · confirmations · brokerage · client data · Excel</span></div>
          <div><strong>The rules</strong><span>MiFID II · MAR · FX Global Code · recorded lines · escalation</span></div>
          <div><strong>Getting the job</strong><span>The role decoded · numeracy tests · mental-maths drill · 35+ interview questions</span></div>
        </div>
        <p className="muted">
          Recommended companion reading: the BIS Triennial Survey of FX turnover (for the size and shape of the market); the FX
          Global Code (free from the Global Foreign Exchange Committee); Danmarks Nationalbank’s, the Riksbank’s and Norges Bank’s
          monetary policy reports; Sam Y. Cross, <em>All About… the Foreign Exchange Market in the United States</em> (Federal
          Reserve Bank of New York, free); Iain Clark, <em>Foreign Exchange Option Pricing</em>, for the options module.
        </p>
      </section>
    </div>
  );
}
