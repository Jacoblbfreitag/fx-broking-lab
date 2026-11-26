/**
 * Interview question bank. Each lesson shows its own questions in an
 * "Interview corner"; the Career page shows all of them with filters.
 *   topic: a lesson id from src/lessons.ts, or 'behavioural' / 'markets'
 *   level: 'core' = expect it in a first-round interview, 'stretch' = later rounds or a senior broker testing you
 *   a:     a model answer: what a good candidate would say, in about 30–60 seconds
 */
export interface InterviewQuestion {
  topic: string;
  level: 'core' | 'stretch';
  q: string;
  a: string;
}

export const extraTopics: Record<string, string> = {
  behavioural: 'Behavioural & fit',
  markets: 'Markets & your views',
};

export const interviewQuestions: InterviewQuestion[] = [
  // ── Basics ──
  {
    topic: 'basics',
    level: 'core',
    q: 'What does an interdealer broker do?',
    a: 'An interdealer broker is a middleman between banks and other professional dealers. It collects bids and offers from many banks, shows the best prices to the market, and matches a buyer with a seller. It does not take market risk itself; it earns brokerage on each trade. Banks use brokers for liquidity they cannot see on their own, for anonymity (the counterparties’ names are only revealed once a trade is done), and for market colour.',
  },
  {
    topic: 'basics',
    level: 'core',
    q: 'Why would a bank pay a broker instead of calling another bank directly?',
    a: 'Four reasons. Reach: the broker talks to every dealer at once, so it finds the other side faster. Anonymity: a bank can show a big interest without revealing to the market who it is. Price discovery: the broker sees the whole picture and can tell a client where the market really is. And efficiency: one call to the broker instead of ten to other banks, plus booking and confirmations handled. In less liquid products such as longer-dated Scandi swaps or options, the broker’s network is often the only way to find the other side.',
  },
  {
    topic: 'basics',
    level: 'stretch',
    q: 'Electronic platforms are taking over spot FX. Why do voice brokers still exist?',
    a: 'Electronic trading wins where the product is standard and liquid, such as spot EUR/USD in normal size. Voice still adds value where trades are large, bespoke, illiquid or need negotiation: forward-starting and broken-dated swaps, longer tenors, option structures, block trades, and in fast markets when screens go thin. Most desks are now hybrid: the broker uses screens for standard prices and the phone for the rest, and builds the relationship that brings flow to both.',
  },
  // ── Quotes ──
  {
    topic: 'quotes',
    level: 'core',
    q: 'EUR/SEK is 10.9980–11.0020. A client wants to sell €10m. What rate do they get and how many kronor do they receive?',
    a: 'Selling euros means hitting the bid: 10.9980. They receive 10,000,000 × 10.9980 = SEK 109,980,000. The spread is 40 pips; on €10m one pip is SEK 1,000, so the spread is worth SEK 40,000 to whoever made the price.',
  },
  {
    topic: 'quotes',
    level: 'core',
    q: 'How would you build a NOK/SEK price if you only had EUR/NOK and EUR/SEK?',
    a: 'NOK/SEK = EUR/SEK ÷ EUR/NOK. For the bid (where the market buys NOK and sells SEK) you take the worst side of each leg for the client: EUR/SEK bid ÷ EUR/NOK offer. For the offer: EUR/SEK offer ÷ EUR/NOK bid. With 11.00 and 11.70 the mid is about 0.9402. The cross spread comes out wider than either leg, which is why a direct NOK/SEK market can be valuable.',
  },
  {
    topic: 'quotes',
    level: 'stretch',
    q: 'You buy €25m EUR/SEK at 11.0015 and the market moves to 10.9940–10.9960. What is your P&L if you close now?',
    a: 'To close a long you sell at the bid, 10.9940. That is 75 pips lower than the entry. One pip on €25m is SEK 2,500, so the loss is 75 × 2,500 = SEK 187,500. Say the method out loud: side, closing price, pips, pip value, total.',
  },
  // ── Forwards ──
  {
    topic: 'forwards',
    level: 'core',
    q: 'What is the spot date, and how do holidays affect it?',
    a: 'Spot settles two good business days after the trade date. A good business day is a banking day in both currencies’ centres. If either centre is closed, you skip that day, so a Swedish holiday pushes EUR/SEK spot out by a day. For USD crosses there is a special rule: a US holiday on the first day does not count, but the spot date itself must be open in both. Getting value dates wrong is one of the most expensive booking errors, so trainees learn the holiday calendars early.',
  },
  {
    topic: 'forwards',
    level: 'core',
    q: 'EUR rates are 2% and SEK rates are 1.75%. Do EUR/SEK forward points trade positive or negative?',
    a: 'Negative. By covered interest parity the higher-yielding currency trades at a forward discount. EUR yields more, so it is worth fewer kronor forward than spot: points are negative. Roughly, 3-month points ≈ spot × rate difference × time = 11 × (1.75% − 2%) × 91/360 ≈ −0.0069, i.e. about −69 pips.',
  },
  {
    topic: 'forwards',
    level: 'stretch',
    q: 'Is the forward rate a forecast of where spot will be?',
    a: 'No. It is set by arbitrage, not by expectations: a forward is what you get by borrowing one currency, converting at spot and depositing the other. If the forward were anywhere else, banks would lock in a riskless profit. Historically, high-yielding currencies have on average not fallen as much as the forward implies; that failure of the forward as a forecast is what the carry trade exploits.',
  },
  // ── Swaps ──
  {
    topic: 'swaps',
    level: 'core',
    q: 'What is an FX swap and why do banks use them?',
    a: 'An FX swap is two trades in one: you buy a currency on a near date and sell it back on a far date at a rate fixed today. The FX risk cancels out, so what you are really trading is the interest-rate differential, expressed as swap points. Banks use swaps to fund themselves in a currency they do not have (a Swedish bank borrowing dollars against kronor), to roll spot positions forward, and to manage liquidity. FX swaps are the largest part of the FX market by turnover.',
  },
  {
    topic: 'swaps',
    level: 'core',
    q: 'What is tom-next and why does it trade every day?',
    a: 'Tom-next (T/N) is a swap from tomorrow to the next day, i.e. to spot. A bank holding a spot position that it wants to keep open would otherwise have to settle it. Every day it “rolls” it with a T/N swap: it settles nothing and pushes the value date out by one day. The T/N points reflect one day of interest differential, plus any funding pressure, so they are watched closely for signs of liquidity stress.',
  },
  {
    topic: 'swaps',
    level: 'stretch',
    q: 'What is the turn of the year, and how does it show up in swap prices?',
    a: 'Banks report their balance sheets at year-end, and regulatory measures such as leverage ratios are taken at that date. So many banks shrink lending over the turn, and funding over those days becomes scarce and expensive, especially in dollars. Any swap whose dates span the year-end picks up that extra cost, so its points look out of line with the neighbouring tenors. Brokers quote “the turn” separately, and quarter-ends show the same effect on a smaller scale.',
  },
  // ── Scandi ──
  {
    topic: 'scandi',
    level: 'core',
    q: 'How does Denmark keep its currency pegged to the euro?',
    a: 'Denmark is in ERM II with a central rate of 7.46038 DKK per euro and a formal ±2.25% band, but Danmarks Nationalbank keeps EUR/DKK much tighter than that. It has two tools: intervention (buying or selling kroner against its euro reserves) and its policy rate relative to the ECB. Small pressure is met with intervention; persistent pressure leads to a rate change. In early 2015, when the Swiss franc cap broke, money poured into DKK and the central bank cut rates deep into negative territory and intervened heavily, and the peg held.',
  },
  {
    topic: 'scandi',
    level: 'core',
    q: 'Why does the Norwegian krone usually weaken when oil falls?',
    a: 'Norway is a large oil and gas exporter, so oil revenue drives its trade balance, growth and Norges Bank’s rate outlook. Lower oil means weaker growth expectations and less foreign demand for kroner, so NOK tends to weaken. The link is not mechanical: the oil fund invests abroad, NOK is also hit by global risk-off and by thin liquidity, and the correlation changes over time. That is why you measure it rather than assume it.',
  },
  {
    topic: 'scandi',
    level: 'stretch',
    q: 'Why is SEK called a “risk-on” currency, and what moved it in recent years?',
    a: 'SEK is a small, open-economy currency that global investors reduce when they cut risk, so it tends to weaken in sell-offs and strengthen in recoveries. Domestically, the Riksbank’s policy rate path, Swedish inflation (CPIF) and the housing market matter. Years of negative rates and a weak krona made SEK a big talking point, and the Riksbank even hedged part of its FX reserves to support it. Have a view on the current Riksbank stance before the interview.',
  },
  // ── Options ──
  {
    topic: 'options',
    level: 'core',
    q: 'Why do FX option brokers quote volatility instead of a price?',
    a: 'Because the premium depends on spot, rates and time, which move all the time, while volatility is the one input that is really being negotiated. If both sides agree on the vol, the premium follows from Garman–Kohlhagen at the spot and rates when the trade is done. Quoting vol also makes options of different strikes and tenors comparable. Trades are usually done with a delta hedge (“delta exchanged”), so neither side takes the spot risk.',
  },
  {
    topic: 'options',
    level: 'core',
    q: 'What is a 25-delta risk reversal and what does a positive one tell you?',
    a: 'It is the vol of a 25-delta call minus the vol of a 25-delta put. If it is positive, calls on the base currency are more expensive than puts: the market pays more for protection against the base currency rising. For EUR/SEK a positive risk reversal means people pay up to protect against a weaker krona, which is typical because SEK tends to fall sharply in sell-offs.',
  },
  {
    topic: 'options',
    level: 'stretch',
    q: 'What is a butterfly in vol terms, and what does it measure?',
    a: 'The 25-delta butterfly is the average of the 25-delta call and put vols minus the at-the-money vol. It measures the curvature of the smile: how much more the market charges for out-of-the-money options, i.e. how fat it thinks the tails are. A rising butterfly means the market is pricing bigger moves in either direction relative to ATM.',
  },
  // ── Voice ──
  {
    topic: 'voice',
    level: 'core',
    q: 'Two banks are both bidding the same price and one offer comes in at that price. Who trades?',
    a: 'The bid that was there first, by time priority, provided both were firm. Best price always wins; at the same price the earliest order trades first. The broker must keep track of the order in which interests came in and be able to show it; the recorded lines are the evidence if there is a dispute.',
  },
  {
    topic: 'voice',
    level: 'core',
    q: 'What does it mean when a broker says “mine” or “yours”, and why is precision so important?',
    a: '“Mine” means I buy at the offer shown; “yours” means I sell at the bid shown. Said on a recorded line to a firm price, either word makes a binding trade. Because a misheard word can cost hundreds of thousands, brokers repeat back the full details: amount, pair, price, value date, buyer and seller. Ambiguity is treated as a risk to be removed, not a style issue.',
  },
  {
    topic: 'voice',
    level: 'stretch',
    q: 'A bank says “mine” but another bank has just said “off” on that offer. What do you do?',
    a: 'Whoever was first in time wins, so the facts decide: if the offer was pulled before the buyer said “mine”, there is no trade; if not, the trade stands and the seller is held to it. In practice you check the recording immediately, tell both sides clearly, and escalate to the senior broker if there is any doubt. You never quietly fix it by trading yourself or by moving the price. Disputes like this are why prices are clearly marked as firm or “indicative”, and why you repeat “off” back.',
  },
  // ── Booking ──
  {
    topic: 'booking',
    level: 'core',
    q: 'What checks would you run on a trade ticket before it goes out?',
    a: 'That the counterparties are right and not the same; that buyer and seller are the right way round; the amount and currency; the rate is in line with the market (fat-finger check); the counter-amount equals amount × rate; the value date is a good business day for both currencies and matches the product (spot, forward, or both swap legs); and the brokerage is right. Then match it against what both sides confirm. Most errors are caught in the first hour or become very expensive.',
  },
  {
    topic: 'booking',
    level: 'core',
    q: 'How would you use Excel on a broking desk?',
    a: 'For the blotter and client data: SUMIFS for volume by client or pair, XLOOKUP to pull rates or counterparty details, WORKDAY.INTL with holiday lists for value dates, pivot tables for monthly brokerage reports, and simple forward-points and cross-rate calculators. Speed and accuracy matter more than fancy models: shortcuts, clean layouts, and checks that add up to the confirmations.',
  },
  {
    topic: 'booking',
    level: 'stretch',
    q: 'A trade was booked with the wrong value date and has already been confirmed. What do you do?',
    a: 'Tell your senior broker straight away and do not try to hide or fix it on your own. Then contact both counterparties to agree the correction before settlement, re-book and re-confirm, and record what happened. If one side has already acted on the wrong date there may be a cost; that is the firm’s decision to resolve. Finally, ask what check would have caught it, and add it. Owning errors fast is a big part of being trusted on a desk.',
  },
  // ── News ──
  {
    topic: 'news',
    level: 'core',
    q: 'Swedish CPIF comes out higher than expected. What happens to EUR/SEK, and why?',
    a: 'Higher inflation makes Riksbank rate hikes more likely, or cuts less likely. Higher expected Swedish rates make SEK more attractive, so SEK strengthens and EUR/SEK falls. The size depends on how big the surprise is relative to the range of forecasts, and on positioning: if everyone was short SEK, the move can be sharp. Swap points move too, because they price the rate differential.',
  },
  {
    topic: 'news',
    level: 'core',
    q: 'Which events in the next month matter most for the Scandi currencies?',
    a: 'Prepare a real answer for the interview date: the next Riksbank and Norges Bank decisions, Swedish CPIF and Norwegian CPI-ATE, the ECB and Fed meetings, US inflation and payrolls, and oil. For DKK, watch the ECB and any Nationalbanken rate move. Then say what you expect and why. The point is to show you follow the calendar every day.',
  },
  {
    topic: 'news',
    level: 'stretch',
    q: 'Data came out exactly as expected, but the currency still moved sharply. How can that be?',
    a: 'Because markets trade on the full picture, not only the headline. The details may have surprised (core inflation, revisions to last month), a whisper number may have differed from the published consensus, positioning may have been heavy one way so “no surprise” triggered profit-taking, or another market moved at the same time. A good broker gives clients that colour, not just the number.',
  },
  // ── Conduct ──
  {
    topic: 'conduct',
    level: 'core',
    q: 'What is front-running, and why does it matter for a broker?',
    a: 'Front-running is trading, or tipping someone off, ahead of a client order you know about, to profit from the price move it will cause. A broker hears about large interests all day, so this is the most obvious conflict in the job. It is market abuse under MAR and a breach of the FX Global Code. Client information is confidential and only shared to the extent needed to execute the trade.',
  },
  {
    topic: 'conduct',
    level: 'core',
    q: 'Why are brokers’ phone lines recorded?',
    a: 'MiFID II requires firms to record telephone conversations and electronic communications that relate to client orders and transactions, and to keep the records for at least five years. Recordings settle disputes about who said what, deter misconduct, and let compliance and regulators reconstruct trades. Practical consequence: you only discuss business on recorded lines, never on a personal phone or private chat app.',
  },
  {
    topic: 'conduct',
    level: 'stretch',
    q: 'What did the FX benchmark scandal of 2013 change?',
    a: 'Traders at several large banks shared confidential client order information in chat rooms and coordinated trading around the WM/Reuters 4pm fix. Regulators fined banks billions, individuals were dismissed, and the industry wrote the FX Global Code (2017), which sets principles on ethics, information sharing, execution and risk. For a broker the lessons are direct: client information is confidential, chats are recorded and reviewed, and “everyone does it” is not a defence.',
  },
  // ── Career ──
  {
    topic: 'career',
    level: 'core',
    q: 'Why do you want to be a broker rather than a trader?',
    a: 'Be specific about what the job is: you enjoy fast markets and people, and you want to be at the centre of the information flow, building relationships with many banks, rather than running a single book. Brokers are rewarded for service, market knowledge and trust, which suits a personable and resilient person. Mention concrete evidence: client-facing work, a competitive sport, a role under time pressure, and your interest in markets.',
  },
  {
    topic: 'career',
    level: 'core',
    q: 'What do you think a trainee does in the first six months?',
    a: 'Mostly support: booking trades accurately, checking confirmations, keeping the run and the blotter up to date, preparing data for clients, learning the products and the holiday calendars, and listening to how the senior brokers talk to clients. Gradually you take your own calls and later your own clients. Saying this shows you are realistic and keen to earn trust by being reliable.',
  },
  {
    topic: 'career',
    level: 'stretch',
    q: 'What is 7% of 2.4 million, and what is 11.0025 minus 10.9960 in pips?',
    a: '168,000; 65 pips. Expect quick-fire mental arithmetic in broking interviews, often with a stopwatch. Practise the drill on this page: percentages, multiplying by prices, pip differences, cross rates. Say your working out loud if you need it; calm and accurate beats fast and wrong.',
  },
  // ── Behavioural ──
  {
    topic: 'behavioural',
    level: 'core',
    q: 'Tell me about a time you worked under pressure.',
    a: 'Use STAR: situation, task, action, result. Choose a story with real time pressure and several things going on at once (a busy shift, an exam period with a job, a deadline at work). Show what you prioritised, how you stayed accurate, and the measurable result. Broking is noisy and fast; the interviewer wants to know you stay calm and do not drop details.',
  },
  {
    topic: 'behavioural',
    level: 'core',
    q: 'How do you build a relationship with a client you have never met?',
    a: 'Be useful first: give them something they value (market colour, a price, data) quickly and reliably. Learn what they care about and how they like to communicate. Be honest when you do not know. Follow up when you said you would. Over time, meet in person. Relationships in broking rest on trust and service, within the firm’s rules on gifts and entertainment.',
  },
  {
    topic: 'behavioural',
    level: 'stretch',
    q: 'A senior colleague asks you to do something you think breaks the rules. What do you do?',
    a: 'Do not do it. Ask a clarifying question first, because you may have misunderstood. If it still looks wrong, say so politely and escalate to your manager or compliance. Firms have whistleblowing channels for exactly this, and regulators expect everyone, including trainees, to escalate concerns. Show that you understand integrity is not negotiable, even when it is uncomfortable.',
  },
  // ── Markets ──
  {
    topic: 'markets',
    level: 'core',
    q: 'Where is EUR/SEK today, and where do you think it goes next?',
    a: 'Know the actual levels of EUR/SEK, EUR/NOK, EUR/DKK and EUR/USD on the day, and the recent range. Then give a short view with reasons: the Riksbank versus ECB rate path, Swedish growth and inflation, global risk appetite. End with what would change your mind. They do not grade you on being right; they grade you on knowing the numbers and reasoning clearly.',
  },
  {
    topic: 'markets',
    level: 'core',
    q: 'The job ad mentions commodities. How are commodities and Scandi FX connected?',
    a: 'Oil is the clearest link: Norway’s economy and NOK move with oil and gas prices. Power and gas prices matter for the Nordic economies and inflation, and commodity producers and traders hedge their currency exposure in FX forwards and swaps. Many broking firms also run energy and commodity desks, so an interest in both markets broadens what you can cover.',
  },
  {
    topic: 'markets',
    level: 'stretch',
    q: 'What would happen to Scandi FX in a global sell-off?',
    a: 'SEK and NOK usually weaken as investors cut risk and move into dollars, francs or euros; liquidity in Scandi pairs gets thin and spreads widen. DKK stays close to its peg, and the Nationalbank may intervene if flows go one way. Dollar funding gets tight, so EUR/USD and USD/SEK basis swaps widen. A broker sees this as a surge in activity and wider prices, and a time when accurate, calm execution is worth most.',
  },
];
