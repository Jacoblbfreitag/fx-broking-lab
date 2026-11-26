# Scandi FX Broking Lab

An interactive course for anyone starting as a trainee broker on a Scandinavian FX desk at an interdealer broker.
It covers the products the desk trades (spot, forwards, FX swaps and options in SEK, NOK and DKK), how voice broking works
(the picture, desk language, matching), the work a trainee does first (booking, confirmations, brokerage, client data, Excel),
following the Scandi markets and news, and the regulation that governs it all. It ends with a module on getting the job,
including a timed mental-arithmetic drill of the kind broking numeracy tests use.
Every model is written from scratch in TypeScript, every idea comes with something you can push around, and every module
ends with the interview questions it prepares you for.

**▶ [Open the app](https://jacoblbfreitag.github.io/fx-broking-lab/)**

It is a sibling project of [rates-options-lab](https://github.com/Jacoblbfreitag/rates-options-lab),
[energy-commodities-lab](https://github.com/Jacoblbfreitag/energy-commodities-lab) and portfolio-management-lab, and uses
the same lesson format and building blocks.

## Modules

| # | Module | What you learn |
|---|--------|----------------|
| 0 | Start here: the broker’s seat | What an interdealer broker does, voice vs hybrid vs electronic, the products, how the desk earns, a day on the desk |
| 1 | FX quotes, pips & cross rates | Base/quote, bid/offer, pips and big figures, P&L, building NOK/SEK and USD/SEK, quick-fire drill |
| 2 | Value dates, forwards & points | T+2 with Scandi/US holiday calendars, modified following, end-end, covered interest parity, points to outrights |
| 3 | FX swaps & the money market | Swap legs and cash flows, O/N–T/N–S/N and rolling, implied yields, cross-currency basis, the turn of the year |
| 4 | Scandi currencies & central banks | Simulated DKK peg defence, oil–NOK regression, SEK/NOK in risk-off, central bank cheat sheet |
| 5 | FX options & volatility broking | Garman–Kohlhagen, delta and vega, ATM/25Δ RR/25Δ BF smile in delta and strike space, reading a vol run |
| 6 | Voice broking: the picture & the language | Interactive order book with price/time priority, desk phrases, a trade start to finish, desk drill |
| 7 | Booking, confirmations & data | Trade ticket with validation, brokerage on spot and swaps, end-of-day blotter summaries, CSV export, Excel cheat sheet |
| 8 | Monitoring markets & the news | The Scandi data calendar, surprise-driven reaction simulator, morning note builder |
| 9 | Regulation & conduct | MiFID II, MAR, FX Global Code, recorded lines, market abuse on a broking desk, escalation, scenario trainer |
| 10 | Getting the job | The job ad decoded, the process, 90-second numeracy drill, skills checklist, question bank with drill mode, 4-week plan |

Each lesson follows the same pattern: a plain-words explanation, a worked example, formulas with a symbol table,
interactive charts or tools, "Try this" exercises, an "On the job" box, key takeaways, an interview corner and a short quiz.
Hover any underlined term for its definition, or browse the searchable glossary of desk jargon.

## Running locally

Requires Node.js 18+.

```bash
npm install
npm run dev      # http://localhost:5173/fx-broking-lab/
npm test         # model, glossary, interview-bank and page-render tests
npm run build    # type-check + production build into dist/
```

## Project layout

```
src/
  models/        pure TypeScript, no UI; read these alongside the lessons
    quotes.ts        two-way prices, pips, inversion, cross rates, P&L, big figures
    dates.ts         simplified holiday calendars, spot date (incl. the USD T+1 rule), tenor dates, short dates
    forwards.ts      covered interest parity, points, outrights, implied yields, basis, FX swap legs
    options.ts       Garman–Kohlhagen, deltas, vega, strike from delta, ATM/RR/BF smile
    scandi.ts        DKK peg simulation, NOK–oil returns, data-release reaction paths
    broking.ts       order book matching, the picture, brokerage, ticket validation, blotter summaries, CSV
    drill.ts         generator for the mental-arithmetic drill
    math/            normal CDF/inverse, seeded RNG, bisection
  data/          illustrative market levels and rates, the glossary and the interview question bank
  components/    charts, sliders, formulas, lesson blocks, the mental drill
  pages/         one file per module
tests/           numerical checks, value-date rules, glossary links, interview bank coverage, page render smoke test
```

## Deploying

Pushing to `main` runs `.github/workflows/deploy.yml`, which tests, builds and publishes to GitHub Pages.
In the repo settings set **Pages → Source** to **GitHub Actions**. The `base` in `vite.config.ts` must match the repo name
(`/fx-broking-lab/`), and the "In the code" links in `src/components/Lesson.tsx` assume the same name.

## References

- Bank for International Settlements, *Triennial Central Bank Survey of Foreign Exchange and OTC Derivatives Markets*
- Global Foreign Exchange Committee, *FX Global Code* (2017, updated 2021 and 2024)
- Directive 2014/65/EU (MiFID II) and Regulation (EU) No 596/2014 (MAR)
- Danmarks Nationalbank, Sveriges Riksbank and Norges Bank: monetary policy reports and FX policy pages
- S. Y. Cross, *All About… the Foreign Exchange Market in the United States*, Federal Reserve Bank of New York (1998)
- I. J. Clark, *Foreign Exchange Option Pricing: A Practitioner’s Guide* (2011)
- M. B. Garman & S. W. Kohlhagen, "Foreign Currency Option Values", *Journal of International Money and Finance* (1983)
- C. Borio, R. McCauley, P. McGuire & V. Sushko, "Covered interest parity lost: understanding the cross-currency basis", *BIS Quarterly Review* (2016)

Prices, rates, fees and simulations in this app are illustrative, not live data. Holiday calendars are simplified. Nothing
here is investment, legal or compliance advice; follow your firm’s policies and the official rules.
