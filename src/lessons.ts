/** The course outline. Add a lesson here and it appears in the sidebar and overview. */
export interface LessonInfo {
  id: string;
  number: number;
  path: string;
  title: string;
  summary: string;
  goals: string[];
}

export const lessons: LessonInfo[] = [
  {
    id: 'basics',
    number: 0,
    path: '/basics',
    title: 'Start here: the broker’s seat',
    summary: 'What an interdealer broker does, who the clients are, how voice and electronic broking fit together, and a day on a Scandi FX desk.',
    goals: [
      'Explain what an interdealer broker is and how it earns money',
      'Tell apart a broker, a market maker and a trading platform',
      'Describe the products a Scandi FX desk covers',
      'Walk through a trainee’s day from the morning run to the end-of-day checks',
    ],
  },
  {
    id: 'quotes',
    number: 1,
    path: '/quotes',
    title: 'FX quotes, pips & cross rates',
    summary: 'Base and quote currency, bid and offer, pips and big figures, P&L, and building NOK/SEK or USD/SEK from other pairs.',
    goals: [
      'Read a two-way FX quote and say who buys what at which price',
      'Convert price moves into pips and pips into money',
      'Build a cross rate with the correct bid and offer',
      'Do these sums in your head, fast',
    ],
  },
  {
    id: 'forwards',
    number: 2,
    path: '/forwards',
    title: 'Value dates, forwards & points',
    summary: 'T+2 spot, holiday calendars, tenor dates, covered interest parity and forward points.',
    goals: [
      'Find the spot date and tenor dates, including holiday and month-end rules',
      'Price a forward from spot and two interest rates',
      'Explain why the higher-yielding currency trades at a forward discount',
      'Turn forward points into an outright rate and back',
    ],
  },
  {
    id: 'swaps',
    number: 3,
    path: '/swaps',
    title: 'FX swaps & the money market',
    summary: 'The product most Scandi interbank broking is really about: short dates, swap points, implied yields, basis and the turn of the year.',
    goals: [
      'Describe the two legs and cash flows of an FX swap',
      'Explain O/N, T/N and S/N and why banks roll positions',
      'Read an implied yield off swap points and spot a basis',
      'Explain why swaps over the year-end trade differently',
    ],
  },
  {
    id: 'scandi',
    number: 4,
    path: '/scandi',
    title: 'Scandi currencies & central banks',
    summary: 'The Danish peg, the Riksbank and SEK, Norges Bank, oil and NOK, and what moves each currency.',
    goals: [
      'Explain how Danmarks Nationalbank defends the EUR/DKK peg',
      'Explain why SEK and NOK weaken when global markets panic',
      'Measure the link between oil and NOK',
      'Name the events that move each Scandi currency',
    ],
  },
  {
    id: 'options',
    number: 5,
    path: '/options',
    title: 'FX options & volatility broking',
    summary: 'Calls and puts on currencies, Garman–Kohlhagen, delta, and how brokers quote vol: ATM, risk reversals and butterflies.',
    goals: [
      'Price an FX option and explain what moves the premium',
      'Explain why options are quoted in volatility and by delta',
      'Build a smile from ATM, 25-delta risk reversal and butterfly',
      'Read a vol broker’s run',
    ],
  },
  {
    id: 'voice',
    number: 6,
    path: '/voice',
    title: 'Voice broking: the picture & the language',
    summary: 'Collecting prices, showing the picture, matching a buyer and a seller, and the words that make a trade binding.',
    goals: [
      'Build and call out the picture from bank orders',
      'Explain price and time priority and what “choice” means',
      'Use desk language (mine, yours, given, paid, off, done) without ambiguity',
      'Handle the common things that go wrong on a voice trade',
    ],
  },
  {
    id: 'booking',
    number: 7,
    path: '/booking',
    title: 'Booking, confirmations & data',
    summary: 'The trade ticket, checks before confirmation, brokerage, the end-of-day blotter and the Excel you will use every day.',
    goals: [
      'Fill in a trade ticket and spot the classic booking errors',
      'Compute brokerage on spot and swap trades',
      'Summarise a day’s trades for a client: volume, VWAP, high/low',
      'Use the Excel functions a broking desk relies on',
    ],
  },
  {
    id: 'news',
    number: 8,
    path: '/news',
    title: 'Monitoring markets & the news',
    summary: 'The data calendar, how a surprise moves a currency, reading the market’s reaction, and writing the morning note.',
    goals: [
      'Name the releases and meetings that matter for SEK, NOK and DKK',
      'Measure a data surprise and predict the direction of the move',
      'Explain why positioning can make a move bigger or reverse it',
      'Write a short market update clients will read',
    ],
  },
  {
    id: 'conduct',
    number: 9,
    path: '/conduct',
    title: 'Regulation & conduct',
    summary: 'MiFID II, market abuse rules, the FX Global Code, recorded lines, confidentiality and what to escalate.',
    goals: [
      'Explain what MiFID II and MAR require of a broker',
      'Recognise front-running, spoofing, wash trades and information leaks',
      'Apply the FX Global Code to everyday situations',
      'Know when and how to escalate a concern',
    ],
  },
  {
    id: 'career',
    number: 10,
    path: '/career',
    title: 'Getting the job',
    summary: 'What the trainee role really involves, the interview and numeracy tests, a mental-maths drill and the full question bank.',
    goals: [
      'Explain the trainee broker role and why you fit it',
      'Pass a broking numeracy test under time pressure',
      'Answer the technical, markets and behavioural questions you will be asked',
      'Build a preparation plan for the weeks before the interview',
    ],
  },
];
