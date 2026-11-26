/**
 * Glossary of terms used in the course, desk jargon included.
 * To add a term, add an entry here — the Glossary page sorts and indexes it automatically.
 *   module:  lesson id from src/lessons.ts where the term is taught
 *   formula: optional LaTeX (rendered with KaTeX)
 *   related: other glossary terms (exact `term` names) to link to
 */
export interface GlossaryEntry {
  term: string;
  aka?: string[];
  definition: string;
  formula?: string;
  module?: string;
  related?: string[];
}

export const glossary: GlossaryEntry[] = [
  // ── Basics ──
  { term: 'Interdealer broker', aka: ['IDB'], definition: 'A firm that matches professional dealers (mostly banks) with each other, showing their prices anonymously and earning brokerage on each trade, without taking market risk itself.', module: 'basics', related: ['Brokerage', 'Name give-up', 'Matched principal'] },
  { term: 'Brokerage', aka: ['commission'], definition: 'The fee a broker charges each side of a trade, usually per million of notional; for FX swaps often scaled by tenor with a minimum.', module: 'basics', related: ['Interdealer broker', 'Blotter'] },
  { term: 'Matched principal', definition: 'A broker model where the broker steps in between the two sides as counterparty to both, with exactly offsetting trades, so it carries settlement but not market risk. The alternative is agency (name give-up).', module: 'basics', related: ['Name give-up', 'Interdealer broker'] },
  { term: 'Name give-up', definition: 'Revealing each counterparty’s name to the other once a trade is agreed, so they can check credit and settle directly. Before that, prices are anonymous.', module: 'voice', related: ['Credit line', 'Matched principal'] },
  { term: 'Hybrid broking', definition: 'Combining voice (phone, chat) with electronic screens: brokers show and trade standard prices on screens and handle size, illiquid products and negotiation by voice.', module: 'basics', related: ['Interdealer broker'] },
  { term: 'Run', definition: 'A list of current prices a desk sends or reads to clients, by product and tenor, e.g. the morning run of EUR/SEK swap points from 1W to 1Y.', module: 'basics', related: ['Picture', 'Swap points'] },
  { term: 'Fix', aka: ['WM 4pm fix', 'benchmark'], definition: 'A benchmark exchange rate set at a fixed time from market trades, most famously the WM/4pm London fix. Many funds trade at the fix, which makes the window around it sensitive for conduct.', module: 'conduct', related: ['FX Global Code'] },

  // ── Quotes ──
  { term: 'Base currency', definition: 'The first currency in a pair: the one being bought or sold. In EUR/SEK it is the euro.', module: 'quotes', related: ['Quote currency', 'Bid'] },
  { term: 'Quote currency', aka: ['terms currency', 'counter currency'], definition: 'The second currency in a pair: the price is expressed in it, and so is the P&L. In EUR/SEK it is the krona.', module: 'quotes', related: ['Base currency', 'Pip'] },
  { term: 'Bid', definition: 'The price at which the market maker (or the best bidder) buys the base currency. A client who sells the base currency “hits the bid”.', module: 'quotes', related: ['Offer', 'Spread', 'Yours'] },
  { term: 'Offer', aka: ['ask'], definition: 'The price at which the base currency is sold. A client who buys the base currency “pays” or “lifts” the offer.', module: 'quotes', related: ['Bid', 'Spread', 'Mine'] },
  { term: 'Spread', definition: 'The gap between bid and offer, usually measured in pips. Wider in less liquid pairs, bigger sizes and fast markets.', module: 'quotes', related: ['Bid', 'Offer', 'Pip'] },
  { term: 'Pip', definition: 'The smallest standard price increment: 0.0001 for EUR/SEK, EUR/NOK, EUR/DKK, USD/SEK and EUR/USD. One pip on 1 million of base is 100 units of the quote currency.', formula: String.raw`\text{pip value} = N \times 0.0001`, module: 'quotes', related: ['Big figure', 'Spread'] },
  { term: 'Big figure', aka: ['handle'], definition: 'The leading digits of a price that are usually not spoken: in 10.9985 the big figure is 10.99 and the broker says “85”.', module: 'quotes', related: ['Pip'] },
  { term: 'Cross rate', definition: 'An exchange rate built from two other pairs, e.g. NOK/SEK = EUR/SEK ÷ EUR/NOK. Each leg is dealt on its worse side, so the cross spread is wider.', formula: String.raw`\text{NOK/SEK} = \frac{\text{EUR/SEK}}{\text{EUR/NOK}}`, module: 'quotes', related: ['Bid', 'Offer'] },

  // ── Forwards ──
  { term: 'Value date', aka: ['settlement date'], definition: 'The date the currencies actually change hands. Must be a good business day in both currencies’ centres.', module: 'forwards', related: ['Spot', 'T+2', 'Modified following'] },
  { term: 'Spot', definition: 'A trade for settlement on the spot date, normally two good business days after the trade date.', module: 'forwards', related: ['T+2', 'Value date'] },
  { term: 'T+2', definition: 'Trade date plus two good business days: the standard spot settlement. A holiday in either currency skips the day; a US holiday on T+1 does not count for USD crosses.', module: 'forwards', related: ['Spot', 'Value date'] },
  { term: 'Modified following', definition: 'Date rule: if a date is not a good business day, move to the next good day, unless that crosses into the next month, in which case move back to the previous good day.', module: 'forwards', related: ['End-end rule', 'Value date'] },
  { term: 'End-end rule', definition: 'If spot is the last good business day of its month, monthly forward dates are the last good business day of their months.', module: 'forwards', related: ['Modified following'] },
  { term: 'Outright forward', aka: ['forward'], definition: 'An exchange of currencies on a date after spot at a rate fixed today: spot plus forward points.', module: 'forwards', related: ['Forward points', 'Covered interest parity'] },
  { term: 'Covered interest parity', aka: ['CIP'], definition: 'The no-arbitrage rule linking spot, forward and the two interest rates. A forward is what you get by borrowing one currency, converting at spot and depositing the other.', formula: String.raw`F = S\,\frac{1 + r_q d/360}{1 + r_b d/360}`, module: 'forwards', related: ['Forward points', 'Cross-currency basis'] },
  { term: 'Forward points', aka: ['swap points'], definition: 'Forward minus spot, in pips. Negative when the base currency has the higher interest rate. In voice quotes the sign is often dropped: if the left number is bigger, subtract.', formula: String.raw`\text{points} = (F - S)/0.0001`, module: 'forwards', related: ['Swap points', 'Forward discount'] },
  { term: 'Forward discount', definition: 'A currency trades at a forward discount when it is worth less forward than spot, which happens to the higher-yielding currency. The opposite is a forward premium.', module: 'forwards', related: ['Covered interest parity', 'Carry trade'] },
  { term: 'Carry trade', definition: 'Borrowing in a low-yield currency to invest in a high-yield one, betting the high-yielder will not fall as much as the forward discount implies.', module: 'forwards', related: ['Forward discount'] },

  // ── Swaps ──
  { term: 'FX swap', definition: 'A near-date exchange and an opposite far-date exchange of the same amount, agreed together. The FX risk cancels; what is traded is the interest differential (the swap points). The largest FX product by turnover.', module: 'swaps', related: ['Swap points', 'Tom-next', 'Implied yield'] },
  { term: 'Swap points', definition: 'The difference between the far and near rates of an FX swap, in pips. Swap points × notional is the interest differential paid through the exchange rates.', module: 'swaps', related: ['Forward points', 'FX swap'] },
  { term: 'Overnight', aka: ['O/N'], definition: 'A swap from today to the next good business day.', module: 'swaps', related: ['Tom-next', 'Spot-next'] },
  { term: 'Tom-next', aka: ['T/N'], definition: 'A swap from tomorrow to spot. Used daily to roll spot positions forward; over a weekend it covers three days of interest.', module: 'swaps', related: ['Overnight', 'Spot-next', 'FX swap'] },
  { term: 'Spot-next', aka: ['S/N'], definition: 'A swap from spot to the next good business day.', module: 'swaps', related: ['Tom-next'] },
  { term: 'Short-date curve', aka: ['short dates'], definition: 'Swap prices for O/N, T/N, S/N and the weeks out to a month or so: the core of interbank money-market FX broking.', module: 'swaps', related: ['Tom-next', 'Swap points'] },
  { term: 'Broken date', definition: 'A value date that is not a standard tenor, e.g. a swap to 17 March. Brokers price it by interpolating between standard dates.', module: 'swaps', related: ['Swap points'] },
  { term: 'Implied yield', definition: 'The interest rate in one currency implied by FX swap points and the other currency’s rate. Dealers use it to compare FX-swap funding with cash borrowing.', formula: String.raw`r_q = \left(\tfrac{F}{S}(1 + r_b\tfrac{d}{360}) - 1\right)\tfrac{360}{d}`, module: 'swaps', related: ['Cross-currency basis', 'Covered interest parity'] },
  { term: 'Cross-currency basis', aka: ['basis'], definition: 'The gap between the interest rate implied by FX swaps and the actual cash rate. Usually negative for EUR, SEK, NOK versus USD: borrowing dollars through swaps costs extra.', module: 'swaps', related: ['Implied yield', 'Covered interest parity'] },
  { term: 'Turn', aka: ['turn of the year'], definition: 'The overnight period across a reporting date, especially 31 December. Funding over it is expensive because banks shrink balance sheets, so swaps that span it carry a premium.', module: 'swaps', related: ['Short-date curve'] },

  // ── Scandi ──
  { term: 'ERM II', definition: 'The EU’s Exchange Rate Mechanism II. Denmark is in it with a central rate of 7.46038 DKK per euro and a ±2.25% band, but keeps EUR/DKK far tighter in practice.', module: 'scandi', related: ['Danmarks Nationalbank', 'FX intervention'] },
  { term: 'Danmarks Nationalbank', aka: ['Nationalbanken'], definition: 'Denmark’s central bank. Its monetary policy target is the fixed exchange rate to the euro, defended with intervention and its policy rate relative to the ECB.', module: 'scandi', related: ['ERM II', 'FX intervention'] },
  { term: 'FX intervention', definition: 'A central bank buying or selling its own currency against foreign currency to influence the exchange rate.', module: 'scandi', related: ['Danmarks Nationalbank'] },
  { term: 'Riksbank', definition: 'Sweden’s central bank (Sveriges Riksbank), targeting 2% inflation measured by CPIF.', module: 'scandi', related: ['CPIF', 'Norges Bank'] },
  { term: 'Norges Bank', definition: 'Norway’s central bank, targeting 2% inflation. It also manages the oil fund and buys or sells NOK on the government’s behalf.', module: 'scandi', related: ['Riksbank', 'CPI-ATE'] },
  { term: 'CPIF', definition: 'Swedish consumer prices with a fixed interest rate (mortgage costs held constant): the Riksbank’s target measure.', module: 'news', related: ['Riksbank'] },
  { term: 'CPI-ATE', definition: 'Norwegian consumer prices adjusted for tax changes and excluding energy: the core inflation measure Norges Bank watches.', module: 'news', related: ['Norges Bank'] },
  { term: 'Beta', definition: 'The sensitivity of one return to another, from a regression: e.g. the % move in EUR/NOK per 1% move in oil.', formula: String.raw`\beta = \frac{\text{cov}(x, y)}{\text{var}(x)}`, module: 'scandi' },
  { term: 'Risk-off', definition: 'A market mood in which investors sell risky assets and small currencies (SEK, NOK) and buy safe havens (USD, CHF, government bonds).', module: 'scandi', related: ['Beta'] },

  // ── Options ──
  { term: 'Strike', definition: 'The exchange rate at which an option holder may buy (call) or sell (put) the base currency.', module: 'options', related: ['Premium', 'Delta'] },
  { term: 'Premium', definition: 'The price of an option, quoted in pips of the quote currency or % of the base notional. In the interbank market it follows from the agreed volatility.', module: 'options', related: ['Implied volatility', 'Garman–Kohlhagen'] },
  { term: 'Garman–Kohlhagen', definition: 'The standard FX option model: Black–Scholes with a domestic and a foreign interest rate.', formula: String.raw`C = e^{-r_dT}[F N(d_1) - K N(d_2)]`, module: 'options', related: ['Implied volatility', 'Delta'] },
  { term: 'Implied volatility', aka: ['vol'], definition: 'The volatility that, put into the option model, gives the market premium. FX options are quoted and negotiated in it.', module: 'options', related: ['Volatility smile', 'Garman–Kohlhagen'] },
  { term: 'Delta', definition: 'How much an option’s value moves with spot; also used to name strikes (a 25-delta call). Options are usually traded with the delta hedge exchanged.', module: 'options', related: ['Delta exchanged', 'Strike'] },
  { term: 'Delta exchanged', definition: 'Trading an option together with its delta hedge in forwards at an agreed reference rate, so neither side takes on spot risk from the trade.', module: 'options', related: ['Delta'] },
  { term: 'ATM', aka: ['at-the-money'], definition: 'In FX usually the delta-neutral straddle strike: the strike where call and put deltas cancel. ATM vol is the anchor of each tenor’s smile.', module: 'options', related: ['Volatility smile', 'Risk reversal', 'Butterfly'] },
  { term: 'Risk reversal', aka: ['RR', 'risky'], definition: 'The vol of a 25-delta call minus the vol of a 25-delta put. Positive means base-currency calls are dearer.', formula: String.raw`RR = \sigma_{25C} - \sigma_{25P}`, module: 'options', related: ['Butterfly', 'Volatility smile'] },
  { term: 'Butterfly', aka: ['fly', 'BF'], definition: 'The average of the 25-delta call and put vols minus ATM vol: the curvature of the smile, i.e. how much the market charges for big moves.', formula: String.raw`BF = \tfrac12(\sigma_{25C} + \sigma_{25P}) - \text{ATM}`, module: 'options', related: ['Risk reversal', 'ATM'] },
  { term: 'Volatility smile', aka: ['smile'], definition: 'Implied volatility as a function of strike or delta. In Scandi pairs it is usually tilted towards EUR calls (a weaker krona).', module: 'options', related: ['Risk reversal', 'Butterfly'] },

  // ── Voice ──
  { term: 'Picture', definition: 'The best bid and best offer a broker shows the market, with amounts: “40–55, 20 by 30”.', module: 'voice', related: ['Bid', 'Offer', 'Choice'] },
  { term: 'Mine', definition: 'Desk word: I buy at the offer you are showing. Binding on a firm price.', module: 'voice', related: ['Yours', 'Paid'] },
  { term: 'Yours', definition: 'Desk word: I sell at the bid you are showing. Binding on a firm price.', module: 'voice', related: ['Mine', 'Given'] },
  { term: 'Paid', aka: ['taken', 'lifted'], definition: 'The offer has been bought: “55 paid”.', module: 'voice', related: ['Mine', 'Given'] },
  { term: 'Given', aka: ['hit'], definition: 'The bid has been sold to: “40 given”.', module: 'voice', related: ['Yours', 'Paid'] },
  { term: 'Off', definition: 'An order is cancelled. The broker must acknowledge it at once; until then there may be a dispute about whether it could still be dealt.', module: 'voice', related: ['Firm'] },
  { term: 'Firm', aka: ['live'], definition: 'A price that can be dealt on now. The opposite is indicative or “subject”.', module: 'voice', related: ['Indicative', 'Off'] },
  { term: 'Indicative', aka: ['indic', 'subject'], definition: 'A price shown for information only; it must be checked before anyone can deal on it.', module: 'voice', related: ['Firm'] },
  { term: 'Choice', definition: 'When the bid and offer are the same price: you may buy or sell there.', module: 'voice', related: ['Picture'] },
  { term: 'Credit line', definition: 'The limit a bank sets on how much it will trade with a given counterparty. After name give-up, both sides check they have a line to each other.', module: 'voice', related: ['Name give-up'] },

  // ── Booking ──
  { term: 'Booking', definition: 'Entering a done trade into the firm’s system with every detail, so it can be confirmed, invoiced and settled.', module: 'booking', related: ['Confirmation', 'Blotter', 'Fat finger'] },
  { term: 'Confirmation', definition: 'The written record of a trade’s terms sent to each counterparty, which they match against their own booking.', module: 'booking', related: ['Booking'] },
  { term: 'Blotter', definition: 'The list of the day’s trades: the source for confirmations, client summaries and brokerage invoices.', module: 'booking', related: ['Booking', 'VWAP'] },
  { term: 'VWAP', aka: ['volume-weighted average price'], definition: 'The average price of a set of trades, weighted by size.', formula: String.raw`\text{VWAP} = \frac{\sum p_i q_i}{\sum q_i}`, module: 'booking', related: ['Blotter'] },
  { term: 'Fat finger', definition: 'A typing error in a price or amount, e.g. 1.0996 for 10.996. Tolerance checks catch big ones; confirmation matching catches the rest.', module: 'booking', related: ['Booking'] },
  { term: 'CLS', definition: 'Continuous Linked Settlement: the system that settles both legs of most interbank FX trades at the same time, removing the risk that one side pays and the other does not.', module: 'booking', related: ['Value date'] },

  // ── News ──
  { term: 'Consensus', definition: 'The median forecast of economists for a data release or decision, as collected by the news services.', module: 'news', related: ['Data surprise'] },
  { term: 'Data surprise', definition: 'The actual figure minus consensus, often scaled by the spread of forecasts. Markets move on surprises, not on levels.', formula: String.raw`z = \frac{\text{actual} - \text{consensus}}{\sigma_{\text{forecasts}}}`, module: 'news', related: ['Consensus'] },

  // ── Conduct ──
  { term: 'MiFID II', definition: 'The EU directive (with the MiFIR regulation) governing investment firms: conduct, conflicts, best execution, transparency, reporting and the recording of communications.', module: 'conduct', related: ['MAR', 'Call recording'] },
  { term: 'MAR', aka: ['Market Abuse Regulation'], definition: 'The EU regulation banning insider dealing, unlawful disclosure of inside information and market manipulation, and requiring firms to report suspicious orders.', module: 'conduct', related: ['STOR', 'MiFID II', 'Front-running'] },
  { term: 'FX Global Code', definition: 'Principles of good practice for the wholesale FX market (2017), covering ethics, governance, execution, information sharing, risk management, and confirmation and settlement. Applies to spot as well.', module: 'conduct', related: ['MAR', 'Confidential information'] },
  { term: 'Call recording', definition: 'MiFID II requires firms to record telephone and electronic communications relating to client orders and trades, and keep them at least five years.', module: 'conduct', related: ['MiFID II'] },
  { term: 'Confidential information', definition: 'Anything a client tells you about its orders, positions or intentions. Share only what is needed to execute; never the name before the trade.', module: 'conduct', related: ['Front-running', 'FX Global Code'] },
  { term: 'Front-running', definition: 'Trading, or tipping someone off, ahead of a known client order to profit from its price impact.', module: 'conduct', related: ['MAR', 'Confidential information'] },
  { term: 'Spoofing', aka: ['layering'], definition: 'Placing orders you do not intend to execute in order to move the price or create a false impression of interest.', module: 'conduct', related: ['MAR', 'Wash trade'] },
  { term: 'Wash trade', definition: 'A trade with no change in ownership (or that is immediately reversed), done to fake activity. A form of market manipulation.', module: 'conduct', related: ['Spoofing', 'STOR'] },
  { term: 'STOR', aka: ['suspicious transaction and order report'], definition: 'The report a firm files with its regulator under MAR when it suspects market abuse. The suspect must not be told (no tipping off).', module: 'conduct', related: ['MAR'] },
  { term: 'Eligible counterparty', definition: 'The MiFID II client category for banks, investment firms and similar professionals, with fewer conduct protections than retail or professional clients. Most of an interdealer broker’s clients.', module: 'conduct', related: ['MiFID II'] },
];
