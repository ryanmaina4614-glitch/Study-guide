import { RecallCard } from './coaGuideData';
import { QuizQuestion } from './coaQuizBank';

export type UnitId =
  | 'coa'
  | 'comm-skills'
  | 'math-it'
  | 'computer-society'
  | 'prog-methodology'
  | 'foundations-it'
  | 'dev-studies';

export type AppPageId = 'timetable' | UnitId;

export interface UnitTheme {
  id: UnitId;
  themeName: string;
  pageBg: string;
  headerBg: string;
  surfaceTint: string;
  tableHeadBg: string;
  accentText: string;
  accentBorder: string;
  accentBg: string;
  accentBgHover: string;
  accentSoftBg: string;
  accentSoftText: string;
  accentSoftBorder: string;
  swatchColor: string;
  headingFontClass: string;
}

export interface TimetableUnitMeta {
  id: UnitId;
  shortTitle: string;
  title: string;
  day: string;
  time: string;
  venue: string;
  lecturer: string;
  tagline: string;
}

export interface UnitTableData {
  headers: string[];
  rows: string[][];
}

export interface UnitBullet {
  lead: string;
  text: string;
}

export interface UnitSectionContent {
  id: string;
  number: string;
  title: string;
  overview?: string;
  bullets?: UnitBullet[];
  table?: UnitTableData;
  codeBlock?: string;
}

export interface UnitSourceDocument {
  title: string;
  subtitle: string;
  href: string;
  pagesLabel: string;
}

export interface UnitGuideContent {
  unitId: Exclude<UnitId, 'coa'>;
  sourcesLabel: string;
  description: string;
  sourceDocuments?: UnitSourceDocument[];
  sections: UnitSectionContent[];
  examTraps: string[];
  recallCards: RecallCard[];
  quizQuestions: QuizQuestion[];
}

export const TIMETABLE_UNITS: TimetableUnitMeta[] = [
  {
    id: 'coa',
    shortTitle: 'COA',
    title: 'Computer Organization & Architecture',
    day: 'Monday',
    time: '7:00 – 10:00 AM',
    venue: 'ADB LAB',
    lecturer: 'Mr. Kiyage',
    tagline: 'Hardware-software interface, CPU datapath, pipelining, cache, virtual memory & I/O',
  },
  {
    id: 'comm-skills',
    shortTitle: 'Comm Skills',
    title: 'Communication Skills',
    day: 'Tuesday',
    time: '7:00 – 10:00 AM',
    venue: 'ADB 203 / 202',
    lecturer: 'Dr. Ombongi',
    tagline: 'Communication models, active listening, academic & technical report writing, presentations',
  },
  {
    id: 'math-it',
    shortTitle: 'Math / Found. IT',
    title: 'Mathematics / Foundation of IT',
    day: 'Wednesday',
    time: '10:00 AM – 1:00 PM',
    venue: 'PF2 L6',
    lecturer: 'Mrs. Mythea',
    tagline: 'Number bases, propositional logic, set theory, matrices, functions & discrete probability',
  },
  {
    id: 'computer-society',
    shortTitle: 'Computer Society',
    title: 'Computer Society',
    day: 'Wednesday',
    time: '1:00 – 4:00 PM',
    venue: 'LAB 2',
    lecturer: 'Mrs. Mythea',
    tagline: 'Computing ethics, intellectual property, data privacy, digital divide, cyber law & sustainability',
  },
  {
    id: 'prog-methodology',
    shortTitle: 'Prog. Methodology',
    title: 'Programming Methodology',
    day: 'Thursday',
    time: '7:00 – 10:00 AM',
    venue: 'PF2 L6',
    lecturer: 'Mr. Kimew',
    tagline: 'Algorithms, flowcharts, pseudocode, control flow, modular functions, arrays & debugging',
  },
  {
    id: 'foundations-it',
    shortTitle: 'Foundations of IT',
    title: 'Foundations of IT',
    day: 'Thursday',
    time: '4:00 – 7:00 PM',
    venue: 'Jitume LAB',
    lecturer: 'Mr. Kaibiru',
    tagline: 'Computer generations, OS fundamentals, networking basics, databases & cloud services',
  },
  {
    id: 'dev-studies',
    shortTitle: 'Dev. Studies',
    title: 'Development Studies',
    day: 'Friday',
    time: '10:00 AM – 1:00 PM',
    venue: 'ADB 202',
    lecturer: 'Mr. Erick',
    tagline: 'Development theories, HDI vs GDP, SDGs, governance, industrialization & ICT for development',
  },
];

export const UNIT_THEMES: Record<UnitId, UnitTheme> = {
  coa: {
    id: 'coa',
    themeName: 'Blueprint Slate & Cobalt',
    pageBg: 'bg-slate-50',
    headerBg: 'bg-white',
    surfaceTint: 'bg-slate-50/70',
    tableHeadBg: 'bg-slate-50',
    accentText: 'text-blue-900',
    accentBorder: 'border-blue-900',
    accentBg: 'bg-blue-900',
    accentBgHover: 'hover:bg-blue-800',
    accentSoftBg: 'bg-blue-50',
    accentSoftText: 'text-blue-900',
    accentSoftBorder: 'border-blue-200',
    swatchColor: '#1e3a8a',
    headingFontClass: 'font-serif',
  },
  'comm-skills': {
    id: 'comm-skills',
    themeName: 'Warm Parchment & Terracotta',
    pageBg: 'bg-orange-50/40',
    headerBg: 'bg-[#fffdf9]',
    surfaceTint: 'bg-orange-50/50',
    tableHeadBg: 'bg-orange-50/70',
    accentText: 'text-orange-900',
    accentBorder: 'border-orange-800',
    accentBg: 'bg-orange-800',
    accentBgHover: 'hover:bg-orange-900',
    accentSoftBg: 'bg-orange-50',
    accentSoftText: 'text-orange-900',
    accentSoftBorder: 'border-orange-200',
    swatchColor: '#9a3412',
    headingFontClass: 'font-serif',
  },
  'math-it': {
    id: 'math-it',
    themeName: 'Graph Sage & Emerald',
    pageBg: 'bg-emerald-50/40',
    headerBg: 'bg-white',
    surfaceTint: 'bg-emerald-50/50',
    tableHeadBg: 'bg-emerald-50/70',
    accentText: 'text-emerald-900',
    accentBorder: 'border-emerald-800',
    accentBg: 'bg-emerald-800',
    accentBgHover: 'hover:bg-emerald-900',
    accentSoftBg: 'bg-emerald-50',
    accentSoftText: 'text-emerald-900',
    accentSoftBorder: 'border-emerald-200',
    swatchColor: '#065f46',
    headingFontClass: 'font-sans',
  },
  'computer-society': {
    id: 'computer-society',
    themeName: 'Civic Indigo & Mist',
    pageBg: 'bg-indigo-50/40',
    headerBg: 'bg-white',
    surfaceTint: 'bg-indigo-50/50',
    tableHeadBg: 'bg-indigo-50/70',
    accentText: 'text-indigo-900',
    accentBorder: 'border-indigo-800',
    accentBg: 'bg-indigo-800',
    accentBgHover: 'hover:bg-indigo-900',
    accentSoftBg: 'bg-indigo-50',
    accentSoftText: 'text-indigo-900',
    accentSoftBorder: 'border-indigo-200',
    swatchColor: '#3730a3',
    headingFontClass: 'font-serif',
  },
  'prog-methodology': {
    id: 'prog-methodology',
    themeName: 'Developer Stone & Teal',
    pageBg: 'bg-teal-50/35',
    headerBg: 'bg-white',
    surfaceTint: 'bg-teal-50/45',
    tableHeadBg: 'bg-teal-50/70',
    accentText: 'text-teal-900',
    accentBorder: 'border-teal-800',
    accentBg: 'bg-teal-800',
    accentBgHover: 'hover:bg-teal-900',
    accentSoftBg: 'bg-teal-50',
    accentSoftText: 'text-teal-900',
    accentSoftBorder: 'border-teal-200',
    swatchColor: '#115e59',
    headingFontClass: 'font-sans',
  },
  'foundations-it': {
    id: 'foundations-it',
    themeName: 'Lab Steel & Amber Bronze',
    pageBg: 'bg-amber-50/40',
    headerBg: 'bg-[#fffefb]',
    surfaceTint: 'bg-amber-50/50',
    tableHeadBg: 'bg-amber-50/70',
    accentText: 'text-amber-900',
    accentBorder: 'border-amber-800',
    accentBg: 'bg-amber-800',
    accentBgHover: 'hover:bg-amber-900',
    accentSoftBg: 'bg-amber-50',
    accentSoftText: 'text-amber-900',
    accentSoftBorder: 'border-amber-200',
    swatchColor: '#92400e',
    headingFontClass: 'font-sans',
  },
  'dev-studies': {
    id: 'dev-studies',
    themeName: 'Earth Linen & Forest Olive',
    pageBg: 'bg-lime-50/40',
    headerBg: 'bg-[#fcfdf9]',
    surfaceTint: 'bg-lime-50/50',
    tableHeadBg: 'bg-lime-50/70',
    accentText: 'text-lime-900',
    accentBorder: 'border-lime-800',
    accentBg: 'bg-lime-800',
    accentBgHover: 'hover:bg-lime-900',
    accentSoftBg: 'bg-lime-50',
    accentSoftText: 'text-lime-900',
    accentSoftBorder: 'border-lime-200',
    swatchColor: '#3f6212',
    headingFontClass: 'font-serif',
  },
};

export const OTHER_UNITS_CONTENT: Record<Exclude<UnitId, 'coa'>, UnitGuideContent> = {
  'comm-skills': {
    unitId: 'comm-skills',
    sourcesLabel: 'Dr. Ombongi · Tuesday 7:00 – 10:00 AM · ADB 203 / 202',
    description:
      'High-yield revision guide covering communication models, the 7 Cs, active listening, academic & technical writing, formal correspondence, and oral presentations.',
    sections: [
      {
        id: 'cs-1',
        number: '01',
        title: 'Communication Process & Core Models',
        overview:
          'Communication is a two-way process of encoding, transmitting, decoding, and verifying shared meaning through feedback.',
        table: {
          headers: ['Model', 'Key Components', 'Exam Distinction'],
          rows: [
            [
              'Shannon–Weaver (1949)',
              'Sender -> Encoder -> Channel (+ Noise) -> Decoder -> Receiver',
              'Linear transmission model; highlights physical/semantic noise.',
            ],
            [
              'Berlo SMCR',
              'Source, Message, Channel (5 senses), Receiver',
              'Emphasizes attitudes, knowledge, social system, and encoding skills.',
            ],
            [
              'Transactional Model',
              'Simultaneous communicators + continuous feedback + shared field of experience',
              'Most realistic for face-to-face dialogue and classroom interaction.',
            ],
          ],
        },
        bullets: [
          {
            lead: 'Feedback Loop',
            text: 'Without feedback, communication remains one-way information transmission rather than verified understanding.',
          },
        ],
      },
      {
        id: 'cs-2',
        number: '02',
        title: 'The 7 Cs of Effective Communication',
        bullets: [
          { lead: 'Clarity', text: 'Use plain, unambiguous words and one core idea per sentence.' },
          { lead: 'Conciseness', text: 'Eliminate filler phrases and repetition without losing meaning.' },
          { lead: 'Concreteness', text: 'Back claims with specific facts, figures, dates, and examples.' },
          { lead: 'Correctness', text: 'Verify grammar, spelling, technical terminology, and factual accuracy.' },
          { lead: 'Coherence', text: 'Ensure logical flow from topic sentence to supporting evidence and conclusion.' },
          { lead: 'Completeness', text: 'Include all necessary who, what, when, where, why, and how details.' },
          { lead: 'Courtesy', text: 'Adopt a respectful, non-defensive, reader-centered tone.' },
        ],
      },
      {
        id: 'cs-3',
        number: '03',
        title: 'Active Listening & Barriers to Communication',
        table: {
          headers: ['Barrier Type', 'Examples', 'Practical Mitigation'],
          rows: [
            [
              'Physical / Channel',
              'Room noise, poor acoustics, weak microphone, illegible slides',
              'Check AV equipment, reduce background distraction, sit/speak clearly.',
            ],
            [
              'Semantic / Linguistic',
              'Undefined jargon, ambiguous acronyms, language mismatch',
              'Define technical terms on first use and match audience vocabulary.',
            ],
            [
              'Psychological / Emotional',
              'Prejudice, closed-mindedness, anxiety, premature judgment',
              'Practice empathy, suspend judgment, and paraphrase to confirm meaning.',
            ],
          ],
        },
        bullets: [
          {
            lead: 'Hearing vs. Listening',
            text: 'Hearing is passive physiological perception of sound; Active Listening requires focused attention, note-taking, non-verbal engagement, and reflective paraphrasing.',
          },
        ],
      },
      {
        id: 'cs-4',
        number: '04',
        title: 'Academic Writing, Referencing & Technical Reports',
        codeBlock: `Standard Technical Report Order:
Title Page -> Abstract/Executive Summary -> Table of Contents -> Introduction ->
Methodology -> Findings/Analysis -> Conclusions -> Recommendations -> References -> Appendices`,
        bullets: [
          {
            lead: 'Paraphrasing vs. Plagiarism',
            text: 'Always restate ideas in your own sentence structure AND cite the author/year (APA/IEEE) to avoid academic plagiarism.',
          },
          {
            lead: 'Skimming vs. Scanning',
            text: 'Skimming reads rapidly for the main gist/thesis; Scanning searches rapidly for a specific date, figure, or keyword.',
          },
        ],
      },
      {
        id: 'cs-5',
        number: '05',
        title: 'Business Correspondence & Oral Presentations',
        bullets: [
          {
            lead: 'Memo vs. Formal Letter',
            text: 'Memorandums are internal organizational messages (To, From, Date, Subject); formal letters address external recipients with full addresses and salutations.',
          },
          {
            lead: 'Meeting Minutes',
            text: 'Official record capturing attendees, apologies, agenda items, resolutions/decisions, action owners, and deadlines—written objectively in past tense.',
          },
          {
            lead: 'Oral Presentation Structure',
            text: 'Hook + Purpose Statement -> 3 Signposted Main Points -> Evidence/Visuals -> Concise Summary -> Q&A.',
          },
        ],
      },
    ],
    examTraps: [
      'Do not equate "hearing" with "active listening"—exams expect attention, interpretation, retention, and response.',
      'In report questions, remember that the Abstract/Executive Summary comes BEFORE the Introduction logically, even though it is written last.',
      'Memorandums never use "Dear Sir/Madam" or "Yours faithfully"—use the TO / FROM / DATE / SUBJECT header block.',
      'Always illustrate the 7 Cs with concrete examples rather than just listing the seven words.',
    ],
    recallCards: [
      {
        id: 'cs-rc-1',
        topic: 'Communication Models',
        prompt: 'What key element turns Shannon–Weaver from a one-way linear model into a two-way transactional exchange?',
        answer:
          'Feedback (alongside shared context/field of experience), which lets the original sender verify whether the receiver decoded the intended meaning.',
        marksHint: '4 marks · Model comparison',
      },
      {
        id: 'cs-rc-2',
        topic: 'The 7 Cs',
        prompt: 'List the 7 Cs of effective communication and explain "Concreteness" vs. "Conciseness".',
        answer:
          'Clarity, Conciseness, Concreteness, Correctness, Coherence, Completeness, Courtesy. Conciseness trims wordiness; Concreteness replaces vague claims with specific facts, numbers, and examples.',
        marksHint: '7 marks · Classic essay question',
      },
      {
        id: 'cs-rc-3',
        topic: 'Reading Techniques',
        prompt: 'Contrast Skimming, Scanning, and Intensive Reading.',
        answer:
          'Skimming surveys headings/topic sentences for the overall gist; Scanning jumps straight to a specific name, date, or statistic; Intensive Reading analyzes every sentence carefully for deep exam comprehension.',
        marksHint: '6 marks · Study skills',
      },
      {
        id: 'cs-rc-4',
        topic: 'Formal Documents',
        prompt: 'Distinguish between an Agenda and Meeting Minutes.',
        answer:
          'An Agenda is circulated BEFORE a meeting to list topics and order of business; Minutes are written AFTER the meeting in past tense to record attendance, decisions made, and action items.',
        marksHint: '4 marks · Business writing',
      },
    ],
    quizQuestions: [
      {
        id: 'cs-q1',
        category: 'Extended Units',
        question: 'Which reading technique is best when looking up a single lecturer room number on a printed timetable?',
        options: ['Scanning', 'Skimming', 'Reflective reading', 'Critical synthesis'],
        correctIndex: 0,
        explanation: 'Scanning searches rapidly for a specific piece of information without reading surrounding prose.',
      },
      {
        id: 'cs-q2',
        category: 'Extended Units',
        question: 'Which of the 7 Cs focuses specifically on eliminating unnecessary words and repetition?',
        options: ['Conciseness', 'Courtesy', 'Concreteness', 'Correctness'],
        correctIndex: 0,
        explanation: 'Conciseness communicates the full message in the fewest effective words.',
      },
      {
        id: 'cs-q3',
        category: 'Extended Units',
        question: 'A lecturer uses unexplained industry acronyms that confuse first-year students. Which barrier is this?',
        options: ['Semantic barrier', 'Physical barrier', 'Mechanical barrier', 'Physiological barrier'],
        correctIndex: 0,
        explanation: 'Semantic barriers arise from differences in language, jargon, or word meaning between sender and receiver.',
      },
      {
        id: 'cs-q4',
        category: 'Extended Units',
        question: 'Which component of a formal technical report summarizes the purpose, methods, key findings, and recommendations at the start?',
        options: ['Executive Summary / Abstract', 'Appendix', 'Bibliography', 'Glossary'],
        correctIndex: 0,
        explanation: 'The Executive Summary or Abstract provides a concise standalone overview right before the main body.',
      },
      {
        id: 'cs-q5',
        category: 'Extended Units',
        question: 'In formal organizational writing, which document is used primarily for internal communication and omits a salutation/sign-off?',
        options: ['Memorandum (Memo)', 'External cover letter', 'Press release', 'Contract addendum'],
        correctIndex: 0,
        explanation: 'Internal memos use a TO / FROM / DATE / SUBJECT header instead of external letter salutations.',
      },
      {
        id: 'cs-q6',
        category: 'Extended Units',
        question: 'During active listening, what is the primary purpose of paraphrasing the speaker’s point?',
        options: [
          'To confirm accurate understanding and provide constructive feedback',
          'To interrupt the speaker and change the topic',
          'To memorize exact wording verbatim without analysis',
          'To avoid taking written notes during a lecture',
        ],
        correctIndex: 0,
        explanation: 'Paraphrasing verifies decoded meaning and shows engagement in the feedback loop.',
      },
    ],
  },

  'math-it': {
    unitId: 'math-it',
    sourcesLabel: 'Mrs. Mythea · Wednesday 10:00 AM – 1:00 PM · PF2 L6',
    description:
      'Discrete mathematics & quantitative IT foundations: base conversions, propositional logic truth tables, set algebra, matrices, functions, and counting principles.',
    sections: [
      {
        id: 'mi-1',
        number: '01',
        title: 'Number Systems & Base Conversions',
        overview:
          'Every positional number system uses base r digits 0 to (r - 1), weighted by powers of r around the radix point.',
        codeBlock: `Binary (Base 2) <-> Hexadecimal (Base 16): Group 4 bits from the right!
  1101 1010_2  =  1101 (13 = D)  1010 (10 = A)  =  0xDA  =  218_10
Octal (Base 8): Group 3 bits from the right!
  11 011 010_2 =  011 (3)  011 (3)  010 (2)     =  332_8`,
        bullets: [
          {
            lead: 'Decimal to Base r',
            text: 'Repeatedly divide the integer part by r and read remainders bottom-to-top; repeatedly multiply the fractional part by r and read integer carries top-to-bottom.',
          },
        ],
      },
      {
        id: 'mi-2',
        number: '02',
        title: 'Propositional Logic & Truth Tables',
        table: {
          headers: ['Connective', 'Symbol', 'When Is It True / False?'],
          rows: [
            ['Negation', '¬p', 'Reverses truth value of p'],
            ['Conjunction (AND)', 'p ∧ q', 'True ONLY when both p and q are True'],
            ['Disjunction (OR)', 'p ∨ q', 'False ONLY when both p and q are False'],
            ['Implication (If-Then)', 'p → q', 'False ONLY when p is True and q is False (≡ ¬p ∨ q)'],
            ['Biconditional (IFF)', 'p ↔ q', 'True when p and q share the same truth value'],
          ],
        },
        bullets: [
          {
            lead: 'Tautology vs. Contradiction',
            text: 'A Tautology is ALWAYS true (e.g., p ∨ ¬p); a Contradiction is ALWAYS false (p ∧ ¬p); a Contingency depends on variable assignments.',
          },
          {
            lead: 'Contrapositive Equivalence',
            text: 'p → q is logically equivalent to its contrapositive (¬q → ¬p), NOT its converse (q → p).',
          },
        ],
      },
      {
        id: 'mi-3',
        number: '03',
        title: 'Set Theory, Laws & Cardinality',
        codeBlock: `Inclusion-Exclusion Principle:  |A ∪ B| = |A| + |B| - |A ∩ B|
De Morgan's Set Laws:           (A ∪ B)' = A' ∩ B'   |   (A ∩ B)' = A' ∪ B'
Power Set Size:                 If |A| = n, then |P(A)| = 2^n subsets`,
        bullets: [
          {
            lead: 'Cartesian Product',
            text: 'A × B is the set of all ordered pairs (a, b) with |A × B| = |A| · |B|.',
          },
        ],
      },
      {
        id: 'mi-4',
        number: '04',
        title: 'Matrices, Determinants & Linear Systems',
        codeBlock: `For 2×2 Matrix A = [[a, b], [c, d]]:
  det(A) = ad - bc
  If det(A) ≠ 0, Inverse A^(-1) = (1 / (ad - bc)) × [[d, -b], [-c, a]]`,
        bullets: [
          {
            lead: 'Matrix Multiplication Rule',
            text: 'Product AB is defined ONLY when columns of A equal rows of B: (m × n) · (n × p) -> (m × p). Note AB ≠ BA in general.',
          },
          {
            lead: "Cramer's Rule",
            text: 'Solves Ax = b when det(A) ≠ 0 via x_i = det(A_i) / det(A), where A_i replaces column i with vector b.',
          },
        ],
      },
      {
        id: 'mi-5',
        number: '05',
        title: 'Functions, Permutations, Combinations & Probability',
        table: {
          headers: ['Concept', 'Formula / Definition', 'When to Apply'],
          rows: [
            ['Permutation P(n, r)', 'n! / (n - r)!', 'Order MATTERS (passwords, rankings, pin codes)'],
            ['Combination C(n, r)', 'n! / (r! (n - r)!)', 'Order DOES NOT matter (committees, subsets)'],
            ['Injective (One-to-One)', 'f(a) = f(b) => a = b', 'Distinct inputs map to distinct outputs'],
            ['Surjective (Onto)', 'Range(f) = Codomain', 'Every element in codomain is hit at least once'],
          ],
        },
        bullets: [
          {
            lead: 'Bijection',
            text: 'A function that is both Injective and Surjective has an exact inverse f^(-1).',
          },
        ],
      },
    ],
    examTraps: [
      'Implication p -> q is TRUE whenever the hypothesis p is FALSE (vacuous truth)—never mark F -> T or F -> F as false!',
      'Always check matrix dimensions before multiplying: (2×3) × (2×3) is undefined!',
      'In Permutations vs. Combinations, ask: "Does swapping two chosen items create a new outcome?" Yes = P(n,r), No = C(n,r).',
      'When converting fractional binary (e.g., 0.625_10), multiply by 2 and read bits TOP-to-BOTTOM, unlike integer remainders.',
    ],
    recallCards: [
      {
        id: 'mi-rc-1',
        topic: 'Implication Truth Table',
        prompt: 'Under what single condition is the conditional proposition p -> q FALSE?',
        answer:
          'Only when the hypothesis p is TRUE and the conclusion q is FALSE. In all other three rows (including when p is False), p -> q evaluates to TRUE.',
        marksHint: '3 marks · Core logic rule',
      },
      {
        id: 'mi-rc-2',
        topic: 'Inclusion-Exclusion',
        prompt: 'In a class of 50 IT students, 32 take Python, 24 take Networking, and 10 take both. How many take neither?',
        answer:
          '|P ∪ N| = 32 + 24 - 10 = 46 students taking at least one. Therefore 50 - 46 = 4 students take neither.',
        marksHint: '4 marks · Venn calculation',
      },
      {
        id: 'mi-rc-3',
        topic: 'Matrix Inverse',
        prompt: 'When does a square 2×2 matrix A = [[a, b], [c, d]] fail to have an inverse?',
        answer:
          'When its determinant det(A) = ad - bc equals 0 (singular matrix), because you cannot divide by zero in A^(-1) = (1/det(A))[[d,-b],[-c,a]].',
        marksHint: '3 marks · Linear algebra',
      },
      {
        id: 'mi-rc-4',
        topic: 'Counting Principles',
        prompt: 'How many 3-letter codes (no repeats) vs. 3-member teams can be formed from 6 students?',
        answer:
          'Codes (order matters): P(6,3) = 6 × 5 × 4 = 120. Teams (order irrelevant): C(6,3) = (6 × 5 × 4) / (3 × 2 × 1) = 20.',
        marksHint: '4 marks · P(n,r) vs C(n,r)',
      },
    ],
    quizQuestions: [
      {
        id: 'mi-q1',
        category: 'Extended Units',
        question: 'What is the hexadecimal equivalent of the 8-bit binary number 1011 1100?',
        options: ['0xBC', '0xCB', '0xAC', '0x9C'],
        correctIndex: 0,
        explanation: '1011_2 = 11 = B in hex, and 1100_2 = 12 = C in hex, giving 0xBC.',
      },
      {
        id: 'mi-q2',
        category: 'Extended Units',
        question: 'Which statement is logically equivalent to the implication "If it rains (p), the lab floods (q)"?',
        options: [
          'If the lab does not flood, it did not rain (¬q -> ¬p)',
          'If the lab floods, it rained (q -> p)',
          'If it does not rain, the lab does not flood (¬p -> ¬q)',
          'It rains AND the lab does not flood (p ∧ ¬q)',
        ],
        correctIndex: 0,
        explanation: 'An implication p -> q is always logically equivalent to its contrapositive ¬q -> ¬p.',
      },
      {
        id: 'mi-q3',
        category: 'Extended Units',
        question: 'If Set A has 4 elements, how many elements are in the Power Set P(A)?',
        options: ['16', '8', '4', '24'],
        correctIndex: 0,
        explanation: 'The power set contains all subsets of A, including ∅ and A itself: |P(A)| = 2^4 = 16.',
      },
      {
        id: 'mi-q4',
        category: 'Extended Units',
        question: 'What is the determinant of matrix M = [[5, 2], [3, 4]]?',
        options: ['14', '26', '-14', '20'],
        correctIndex: 0,
        explanation: 'For [[a,b],[c,d]], det(M) = ad - bc = (5 × 4) - (2 × 3) = 20 - 6 = 14.',
      },
      {
        id: 'mi-q5',
        category: 'Extended Units',
        question: 'In how many ways can a committee of 2 students be chosen from a group of 5 students?',
        options: ['10', '20', '25', '5'],
        correctIndex: 0,
        explanation: 'Committee selection ignores order: C(5,2) = (5 × 4) / 2 = 10.',
      },
      {
        id: 'mi-q6',
        category: 'Extended Units',
        question: 'A function f: A -> B where distinct inputs always map to distinct outputs AND every element in B is mapped to is called:',
        options: ['Bijective', 'Constant', 'Many-to-one', 'Reflexive'],
        correctIndex: 0,
        explanation: 'Both injective (one-to-one) and surjective (onto) together define a bijection.',
      },
    ],
  },

  'computer-society': {
    unitId: 'computer-society',
    sourcesLabel: 'Mrs. Mythea · Wednesday 1:00 – 4:00 PM · LAB 2 · Uploaded Lecture PDFs Integrated',
    description:
      'Complete Computer Society revision notes combining Lesson 3 (Computer Ethics, Ten Commandments, E-mail/Internet Conduct, Ethics vs. Law) and the Computer Misuse and Cybercrimes Act (No. 5 of 2018), plus IP licensing, the digital divide, and green computing.',
    sourceDocuments: [
      {
        title: 'Lesson 3: Computer Ethics (Computer & Society)',
        subtitle:
          'Ten Commandments of Computer Ethics, Email/Internet Usage Guidelines, Ethics vs. Law, Respecting Ownership/Privacy/Property',
        href: '/assets/aistudio/Computer_ethics_64ef8276.pdf',
        pagesLabel: '5 pages · PDF',
      },
      {
        title: 'Computer Misuse and Cybercrimes Act, No. 5 of 2018 (Laws of Kenya)',
        subtitle:
          'Commencement 30 May 2018 · Part II Committee & CII, Part III Offences (Sec. 14–46), Part IV–VI Investigation, International Co-operation & Jurisdiction',
        href: '/assets/aistudio/Computer-Misuse-and-Cybercrimes-Act_c12ff22b.pdf',
        pagesLabel: '39 pages · PDF',
      },
    ],
    sections: [
      {
        id: 'soc-1',
        number: '01',
        title: 'Computer Ethics & The Ten Commandments (Lesson 3)',
        overview:
          'Computer ethics is a system of moral standards or values used as a guideline for computer users to curb technology misuse such as software piracy, unauthorized snooping, and data manipulation.',
        bullets: [
          {
            lead: 'Ethical vs. Unethical Conduct',
            text: 'Unethical conduct violates approved social/professional standards (e.g., modifying online info for inaccuracy, selling personal info without permission, using unauthorized data, software piracy, privacy invasion). Ethical conduct includes warning others of viruses, requesting permission before commercial ads, and authorized data use.',
          },
          {
            lead: 'Intellectual Property (Lesson 3 Definition)',
            text: 'Any product of human intellect that is unique and has marketplace value—including ideas, inventions, unique names, and computer program source code.',
          },
          {
            lead: 'E-Mail & Internet Usage Guidelines',
            text: 'Use an individual email only for individual opinion; keep identity/password secret; keep inbox active and within storage capacity; scan files regularly for viruses; avoid sending classified info that tarnishes people/country; avoid prohibited sites; print only relevant documents to save cost.',
          },
        ],
        codeBlock: `The Ten Commandments of Computer Ethics (U.S. Institute of Computer Ethics):
  1. Thou shalt not use a computer to harm other people.
  2. Thou shalt not interfere with other people's computer work.
  3. Thou shalt not snoop around in other people's computer files.
  4. Thou shalt not use a computer to steal.
  5. Thou shalt not use a computer to bear false witness.
  6. Thou shalt not copy or use proprietary software for which you have not paid.
  7. Thou shalt not use other people's computer resources without authorisation or proper compensation.
  8. Thou shalt not appropriate other people's intellectual output.
  9. Thou shalt think about the social consequences of the program you are writing or the system you are designing.
 10. Thou shalt always use a computer in ways that ensure consideration and respect for your fellow humans.`,
      },
      {
        id: 'soc-2',
        number: '02',
        title: 'Ethics vs. Law, Respecting Ownership & Unethical vs. Criminal Acts',
        overview:
          'Both ethics and law complement each other to guide users away from computer misuse, prevent crime, and build a healthy computer society—grounded in three core duties: Respecting Ownership (no unauthorized duplication), Respecting Privacy & Confidentiality (not reading others’ mail/files), and Respecting Property (data tampering equals digital vandalism).',
        table: {
          headers: ['Dimension', 'Computer Ethics', 'Computer Law'],
          rows: [
            ['Nature & Purpose', 'Guideline to computer users to produce ethical conduct', 'Formal rule controlled by political/state authority to control users'],
            ['Standard of Judgement', 'Judged by moral standards', 'Judged by judicial standards in courts'],
            ['Compliance', 'Free to follow or ignore (voluntary)', 'Mandatory — users must follow regulations and statutes'],
            ['Consequences', 'No formal legal punishments; breaching is immoral', 'Fines, imprisonment & forfeiture; breaching is a crime'],
            ['Jurisdiction', 'Universal — applicable anywhere worldwide', 'Depends on country/state where the offence is committed'],
          ],
        },
        bullets: [
          {
            lead: 'Unethical (Not Necessarily Prosecuted as Cybercrime)',
            text: 'Using an office computer for personal errands, reading a friend’s private email without consent, or plagiarizing web material for an assignment without crediting the original author.',
          },
          {
            lead: 'Law-Breaking (Criminal Conduct)',
            text: 'Distributing a computer virus via email, hacking into a school database to alter examination grades, or selling pirated software.',
          },
        ],
      },
      {
        id: 'soc-3',
        number: '03',
        title: 'Kenya Computer Misuse & Cybercrimes Act (No. 5 of 2018): Objects, Committee & CII',
        overview:
          'Assented on 16 May 2018 and commenced on 30 May 2018, Kenya’s Computer Misuse and Cybercrimes Act (CMCA) protects CIA of computer systems while safeguarding constitutional rights and enabling cybercrime enforcement.',
        bullets: [
          {
            lead: 'Objects of the Act (Section 3)',
            text: '(a) Protect Confidentiality, Integrity, and Availability (CIA) of computer systems, programs & data; (b) prevent unlawful computer use; (c) facilitate prevention, detection, investigation, prosecution & punishment; (d) protect constitutional rights to privacy, freedom of expression & access to information; (e) facilitate international cooperation.',
          },
          {
            lead: 'National Computer & Cybercrimes Co-ordination Committee (Part II, Sec. 4–8)',
            text: 'Chaired by the Principal Secretary for Internal Security, with reps from ICT, Attorney-General, KDF, National Police Service, NIS, Communications Authority (CA), DPP, Central Bank (CBK), and a non-voting Director (4-year single term). Reports quarterly to the National Security Council.',
          },
          {
            lead: 'Critical Information Infrastructure — CII (Sec. 9–13)',
            text: 'Systems whose disruption would interrupt life-sustaining services (water, health, energy), harm the economy/money market, cause massive casualties, or threaten national security. Requires annual compliance audits (Sec. 13) and strict non-disclosure of health status or unrelated PII in info-sharing agreements (Sec. 12).',
          },
          {
            lead: 'Mandatory Breach Reporting & Employee Duty (Sec. 40 & 41)',
            text: 'Under Sec. 40, computer system/network operators MUST report cyber attacks or intrusions to the Committee within 24 hours (with impact & affected count; non-compliance: KES 200K fine or 2 yrs). Under Sec. 41, terminated employees must relinquish all employer access codes immediately (KES 200K or 2 yrs).',
          },
        ],
      },
      {
        id: 'soc-4',
        number: '04',
        title: 'Statutory Cybercrime Offences & Penalties (CMCA Part III, Sec. 14–43)',
        overview:
          'Exam questions frequently test specific section offences, statutory maximum penalties, and key statutory exceptions under Part III of the Act.',
        table: {
          headers: ['Section & Offence', 'Key Elements', 'Max Statutory Penalty'],
          rows: [
            ['Sec. 14 Unauthorised Access', 'Infringing security measures with intent to access without entitlement/consent', 'KES 5M fine or 3 yrs (or both)'],
            ['Sec. 15 Intent to Commit Further Offence', 'Committing Sec. 14 access to commit/facilitate another offence', 'KES 10M or 10 yrs'],
            ['Sec. 16 Unauthorised Interference', 'Impairing CIA of system/program/data (aggravated: financial loss, security, injury/death)', 'KES 10M / 5 yrs (Aggravated: KES 20M / 10 yrs)'],
            ['Sec. 17 Unauthorised Interception', 'Non-public transmissions or system functions (aggravated: loss/injury/security)', 'KES 10M / 5 yrs (Aggravated: KES 20M / 10 yrs)'],
            ['Sec. 18 Illegal Devices & Access Codes', 'Making/selling tools/passwords for cybercrime (Exception: authorized training, testing or protection)', 'Supply: KES 20M / 10 yrs · Possession: KES 10M / 5 yrs'],
            ['Sec. 19 Unauthorised Password Disclosure', 'Disclosing password/access code without authority (wrongful gain/loss raises penalty)', 'KES 5M / 3 yrs (Aggravated: KES 10M / 5 yrs)'],
            ['Sec. 20 Protected Computer Systems', 'Sec. 14–17 offences targeting security, banking/financial, utilities, emergency, registration systems', 'KES 25M or 20 yrs'],
            ['Sec. 21 Cyber Espionage', 'Targeting CII/critical data to benefit a foreign state against Kenya', '20 yrs or KES 10M (Life if death results)'],
            ['Sec. 22 & 23 False Publications', 'Intentional misleading/fictitious data; Sec. 23 panic/chaos/discrediting reputation', 'Sec. 22: KES 5M / 2 yrs · Sec. 23: KES 5M / 10 yrs'],
            ['Sec. 24 Child Pornography', 'Producing, publishing, distributing, downloading, or possessing child sexual material', 'KES 20M or 25 yrs'],
            ['Sec. 25 & 26 Computer Forgery / Fraud', 'Inauthentic legal data (Sec. 25) or dishonest financial gain/loss via computer (Sec. 26)', 'Forgery: KES 10M / 5 yrs · Fraud: KES 20M / 10 yrs'],
            ['Sec. 27 Cyber Harassment', 'Wilful communication causing fear of violence, detrimental impact, or grossly offensive harm', 'KES 20M or 10 yrs (+ Court interim order within 14 days)'],
            ['Sec. 28, 29 & 30 Domain/ID/Phishing', 'Cybersquatting (Sec. 28), Identity Theft (Sec. 29), Phishing websites/messages (Sec. 30)', 'Sec. 28: KES 200K / 2 yrs · Sec. 29: 200K / 3 yrs · Sec. 30: 300K / 3 yrs'],
            ['Sec. 33 Cyber Terrorism & Sec. 37 Intimate Images', 'Terrorist act via computer (Sec. 33); non-consensual distribution of intimate/obscene images (Sec. 37)', 'Sec. 33: KES 5M / 10 yrs · Sec. 37: KES 200K / 2 yrs'],
            ['Sec. 42 & 43 Aiding / Corporate Offences', 'Aiding, abetting or attempting (Sec. 42); corporate entity & principal officers liability (Sec. 43)', 'Aiding: KES 7M / 4 yrs · Body Corporate: KES 50M fine'],
          ],
        },
      },
      {
        id: 'soc-5',
        number: '05',
        title: 'Investigation Powers, International Co-operation & Safe Harbour (Part IV–VI)',
        bullets: [
          {
            lead: 'Search, Seizure & Digital Evidence Admissibility (Sec. 47–49)',
            text: 'Evidence generated, transmitted, or seized electronically cannot be excluded solely for being digital (Sec. 47(2)). Search warrants (Sec. 48) require presenting a warrant copy and issuing an itemized seizure inventory with date/time (Sec. 49).',
          },
          {
            lead: 'Preservation & Surveillance Timelines (Sec. 50–53)',
            text: 'Production orders compel stored data/subscriber info (Sec. 50). Expedited traffic preservation lasts up to 30 days extendable by court (Sec. 51). Real-time traffic collection maxes at 6 months (Sec. 52), and real-time content interception maxes at 9 months (Sec. 53). Appeals go to High Court/Court of Appeal within 30 days (Sec. 55).',
          },
          {
            lead: 'Service Provider Safe Harbour (Sec. 56)',
            text: 'An ISP/service provider is NOT civilly or criminally liable merely for providing service or complying with lawful orders, unless actual notice, actual knowledge, or willful malicious intent is proved.',
          },
          {
            lead: 'International Co-operation & Prevailing Clause (Sec. 57–68)',
            text: 'Central Authority (Office of the AG) operates a 24/7 point of contact (Sec. 65); international preservation holds data >=120 days (Sec. 59); trans-border access is allowed for public data or with lawful voluntary consent (Sec. 62). Extraterritorial jurisdiction applies to Kenyan citizens/residents or acts targeting Kenyans/Gov property (Sec. 66). Under Sec. 68, CMCA prevails over conflicting cybercrime laws.',
          },
        ],
      },
      {
        id: 'soc-6',
        number: '06',
        title: 'Intellectual Property, Open-Source Licenses & Digital Divide',
        table: {
          headers: ['Protection / Concept', 'What It Covers', 'Key Distinction'],
          rows: [
            ['Copyright', 'Original expression (source code, docs, UI art)', 'Automatic upon creation; protects expression, not abstract ideas'],
            ['Patent', 'Novel, non-obvious technical inventions/processes', 'Exclusive monopoly (~20 yrs) requiring formal public filing'],
            ['Trademark', 'Brand names, logos, domain identifiers', 'Prevents market confusion (ties directly to Sec. 28 Cybersquatting)'],
            ['Open-Source Licenses', 'Permissive (MIT/Apache) vs. Copyleft (GPL)', 'GPL requires derivative distributions to stay GPL open-source; MIT permits proprietary reuse'],
            ['Digital Divide', 'Access Divide · Skills Divide · Quality-of-Service Divide', 'Physical hardware/internet vs. digital literacy & affordable broadband'],
          ],
        },
      },
      {
        id: 'soc-7',
        number: '07',
        title: 'Green Computing, E-Waste & Ergonomics',
        bullets: [
          {
            lead: 'Green Computing & E-Waste',
            text: 'E-waste contains toxic lead, mercury, and cadmium. Sustainable IT promotes server virtualization, energy-efficient processors, responsible printing (Lesson 3), hardware refurbishment, and certified recycling.',
          },
          {
            lead: 'Ergonomics & Workplace Health',
            text: 'Poor workstation posture causes Repetitive Strain Injury (RSI), Carpal Tunnel Syndrome, and eye strain—mitigated by adjustable seating, eye-level monitors, neutral wrist positioning, and regular breaks.',
          },
        ],
      },
    ],
    examTraps: [
      'Ethics vs. Law (Lesson 3): Breaking ethics has NO statutory court punishment (only social/moral disapproval) and is universal; breaking Law triggers fines/imprisonment and varies by jurisdiction.',
      'CMCA Sec. 18 (Illegal Devices) explicitly exempts authorized training, testing, or protection of a computer system—penetration testers working with permission do not commit an offence.',
      'Know the exact CMCA timelines: 24 hours to report cyber threats to the Committee (Sec. 40), 30 days domestic traffic preservation (Sec. 51), 6 months real-time traffic (Sec. 52), 9 months content interception (Sec. 53), 120+ days international preservation (Sec. 59).',
      'Body corporate liability under Sec. 43 can fine an organization up to KES 50 million AND hold principal officers personally liable (KES 5M / 3 yrs) unless they prove lack of consent plus due diligence.',
      'Distinguish Copyleft (GPL) from Permissive (MIT/BSD) licenses, and Copyright (automatic expression) from Patents (registered functional invention).',
    ],
    recallCards: [
      {
        id: 'soc-rc-1',
        topic: 'Lesson 3 · Ethics vs. Law',
        prompt: 'State 4 key differences between Computer Ethics and Computer Law.',
        answer:
          '1) Ethics is a voluntary guideline judged by moral standards; Law is mandatory rules judged by judicial standards. 2) Ethics carries no legal punishment (breaching is immoral); Law carries fines/imprisonment (breaching is a crime). 3) Ethics is universal worldwide; Law varies by country/state. 4) Example: reading a friend’s email is unethical; sending a virus or hacking exam grades breaks the law.',
        marksHint: '8 marks · Lesson 3',
      },
      {
        id: 'soc-rc-2',
        topic: 'Lesson 3 · Ten Commandments',
        prompt: 'Recall any 5 of the Ten Commandments of Computer Ethics.',
        answer:
          '1) Do not use a computer to harm others; 2) Do not interfere with others’ computer work; 3) Do not snoop in others’ files; 4) Do not steal; 5) Do not bear false witness; 6) Do not copy unpaid proprietary software; 7) Do not use others’ resources without authorization; 8) Do not appropriate others’ intellectual output; 9) Consider social consequences of software; 10) Always show respect for fellow humans.',
        marksHint: '5 marks · Lesson 3',
      },
      {
        id: 'soc-rc-3',
        topic: 'CMCA 2018 · Sec. 14 vs 20',
        prompt: 'What is the penalty jump between basic Unauthorised Access (Sec. 14) and attacking a Protected Computer System (Sec. 20)?',
        answer:
          'Basic Unauthorised Access (Sec. 14) carries up to KES 5 million fine or 3 years imprisonment. If committed on a Protected Computer System (banking, national security, emergency services, utilities, registration — Sec. 20), the penalty escalates to up to KES 25 million fine or 20 years imprisonment.',
        marksHint: '6 marks · CMCA Part III',
      },
      {
        id: 'soc-rc-4',
        topic: 'CMCA 2018 · Duty & Timelines',
        prompt: 'What are an operator’s duty under Sec. 40 and a terminated employee’s duty under Sec. 41?',
        answer:
          'Under Sec. 40, system/network operators must report cyber attacks or intrusions to the National Computer & Cybercrimes Co-ordination Committee within 24 hours. Under Sec. 41, an employee must relinquish all access codes and rights immediately upon termination (both carry up to KES 200K / 2 yrs penalty).',
        marksHint: '4 marks · CMCA Compliance',
      },
      {
        id: 'soc-rc-5',
        topic: 'CMCA 2018 · Part IV & Safe Harbour',
        prompt: 'How long can real-time traffic vs. content data collection be ordered, and when is an ISP protected under Sec. 56?',
        answer:
          'Traffic data preservation is 30 days (Sec. 51), real-time traffic collection up to 6 months (Sec. 52), and real-time content interception up to 9 months (Sec. 53). Under Sec. 56, service providers have safe harbour unless actual notice, actual knowledge, or willful malicious intent is proven.',
        marksHint: '6 marks · Procedure',
      },
      {
        id: 'soc-rc-6',
        topic: 'IP & Open Source',
        prompt: 'Contrast Copyright, Patent, and GPL vs. MIT open-source licenses.',
        answer:
          'Copyright automatically protects written code expression; Patents grant ~20-year exclusivity for novel processes upon public filing. MIT permits closed-source derivative reuse with attribution, whereas GPL (copyleft) requires distributed derivatives to stay open-source under GPL.',
        marksHint: '6 marks · IP law',
      },
    ],
    quizQuestions: [
      {
        id: 'soc-q1',
        category: 'Extended Units',
        question: 'According to Lesson 3, which is an example of LAW-BREAKING conduct rather than merely unethical conduct?',
        options: [
          'Hacking into a school database to alter examination results',
          'Using an office computer for personal errands during lunch',
          'Plagiarising internet paragraphs without citing the author',
          'Reading a friend’s open email without permission',
        ],
        correctIndex: 0,
        explanation: 'Altering database records via unauthorized access (and distributing viruses or selling pirated software) breaks statutory law; the others are listed in Lesson 3 as unethical conduct.',
      },
      {
        id: 'soc-q2',
        category: 'Extended Units',
        question: 'Under Section 40 of Kenya’s Computer Misuse and Cybercrimes Act (2018), within what timeframe must a system operator report a cyber attack to the Committee?',
        options: ['Within 24 hours', 'Within 7 days', 'Within 14 days', 'Within 30 days'],
        correctIndex: 0,
        explanation: 'Section 40(1) mandates informing the National Computer and Cybercrimes Co-ordination Committee within 24 hours of any attack, intrusion, or disruption.',
      },
      {
        id: 'soc-q3',
        category: 'Extended Units',
        question: 'Which exception prevents authorized cybersecurity penetration testing from violating Section 18 (Illegal devices and access codes)?',
        options: [
          'Acts intended for the authorised training, testing, or protection of a computer system',
          'Any testing performed outside office working hours',
          'Possession of fewer than three password-cracking scripts',
          'Verbal permission from a co-worker without system entitlement',
        ],
        correctIndex: 0,
        explanation: 'Section 18(3)(a) explicitly excludes acts intended for authorised training, testing, or protection of a computer system (plus compliance with a judicial order).',
      },
      {
        id: 'soc-q4',
        category: 'Extended Units',
        question: 'What is the maximum statutory penalty under Section 20 for committing unauthorised access or interference on a "protected computer system" (such as banking or emergency services)?',
        options: [
          'Fine up to KES 25 million or imprisonment up to 20 years (or both)',
          'Fine up to KES 200,000 or 2 years imprisonment',
          'Fine up to KES 5 million or 3 years imprisonment',
          'Fine up to KES 500,000 or 6 months imprisonment',
        ],
        correctIndex: 0,
        explanation: 'Section 20 enhances penalties for protected computer systems up to KES 25 million or 20 years imprisonment (compared with KES 5M / 3 yrs under basic Sec. 14).',
      },
      {
        id: 'soc-q5',
        category: 'Extended Units',
        question: 'Which statement accurately contrasts Ethics and Law in computing?',
        options: [
          'Ethics are universal moral guidelines with no formal court penalty, whereas Law is jurisdiction-specific and enforced by judicial penalties',
          'Ethics apply only to software engineers, whereas Law applies only to hardware',
          'Ethics carry harsher prison terms than Law',
          'Law is completely identical across every country worldwide',
        ],
        correctIndex: 0,
        explanation: 'Lesson 3 emphasizes that ethics are universal voluntary moral guidelines (breach = immoral), while law is state-enforced (breach = crime with fines/imprisonment).',
      },
      {
        id: 'soc-q6',
        category: 'Extended Units',
        question: 'Under Section 41 of the CMCA (2018), what must an employee do upon termination of employment?',
        options: [
          'Relinquish all employer computer network codes and access rights immediately',
          'Retain backup passwords for 30 days for handover',
          'Archive all company subscriber logs on a personal drive',
          'Notify the Central Bank of Kenya in writing',
        ],
        correctIndex: 0,
        explanation: 'Section 41 requires immediate relinquishment of all access codes/rights upon termination; non-compliance carries up to KES 200,000 fine or 2 years imprisonment.',
      },
      {
        id: 'soc-q7',
        category: 'Extended Units',
        question: 'Under Section 53 of the CMCA (2018), a court order for real-time collection or recording of CONTENT data cannot initially exceed:',
        options: ['9 months', '30 days', '6 months', '120 days'],
        correctIndex: 0,
        explanation: 'Expedited traffic preservation is 30 days (Sec. 51), real-time traffic collection is up to 6 months (Sec. 52), and real-time content interception is up to 9 months (Sec. 53).',
      },
      {
        id: 'soc-q8',
        category: 'Extended Units',
        question: 'Which CMCA Section criminalises bad-faith registration or use of another person’s trademark or domain name on the internet?',
        options: [
          'Section 28 — Cybersquatting',
          'Section 30 — Phishing',
          'Section 37 — Intimate images',
          'Section 56 — Service provider liability',
        ],
        correctIndex: 0,
        explanation: 'Section 28 defines Cybersquatting as intentionally acquiring or using another’s trademark, business name, or domain name without authority or right.',
      },
      {
        id: 'soc-q9',
        category: 'Extended Units',
        question: 'Which open-source license enforces Copyleft so modified distributed software must keep its source code open under the same license?',
        options: ['GNU General Public License (GPL)', 'MIT License', 'BSD 2-Clause License', 'Apache 2.0'],
        correctIndex: 0,
        explanation: 'GPL is a copyleft license requiring share-alike open distribution; MIT, BSD, and Apache are permissive.',
      },
      {
        id: 'soc-q10',
        category: 'Extended Units',
        question: 'According to Commandment 9 of the Ten Commandments of Computer Ethics, a software engineer must:',
        options: [
          'Think about the social consequences of the program or system being designed',
          'Encrypt every email attachment regardless of recipient',
          'Avoid using open-source libraries in commercial code',
          'Report system crashes only after 14 days',
        ],
        correctIndex: 0,
        explanation: 'Commandment 9 specifically requires developers to consider the broader social consequences of the software and systems they design.',
      },
    ],
  },

  'prog-methodology': {
    unitId: 'prog-methodology',
    sourcesLabel: 'Mr. Kimew · Thursday 7:00 – 10:00 AM · PF2 L6',
    description:
      'Structured problem-solving, algorithm design, flowcharts & pseudocode, control structures, modular functions, arrays, basic searching/sorting, and debugging.',
    sections: [
      {
        id: 'pm-1',
        number: '01',
        title: 'Program Development Lifecycle (PDLC)',
        bullets: [
          { lead: '1. Problem Definition', text: 'Specify exact Inputs, Processing rules, and expected Outputs (IPO).' },
          { lead: '2. Algorithm Design', text: 'Draft a finite, unambiguous step-by-step solution using Pseudocode or Flowcharts.' },
          { lead: '3. Desk Checking (Dry Run)', text: 'Trace variables manually with a trace table BEFORE writing code.' },
          { lead: '4. Coding & Compilation', text: 'Translate logic into source code and resolve syntax/type errors.' },
          { lead: '5. Testing & Maintenance', text: 'Verify normal, boundary, and invalid inputs; refactor and patch over lifecycle.' },
        ],
      },
      {
        id: 'pm-2',
        number: '02',
        title: 'Flowchart Symbols & Pseudocode Conventions',
        table: {
          headers: ['Flowchart Shape', 'Name', 'Standard Meaning'],
          rows: [
            ['Oval / Stadium', 'Terminator', 'Marks Start or Stop of the algorithm'],
            ['Parallelogram', 'Input / Output', 'READ, INPUT, PRINT, DISPLAY operations'],
            ['Rectangle', 'Process', 'Calculations, assignments (sum <- sum + x)'],
            ['Diamond', 'Decision', 'Boolean condition branching True / False'],
            ['Arrows', 'Flowlines', 'Exact execution order connecting steps'],
          ],
        },
        codeBlock: `Pseudocode Example (Find Max in Array A[0..n-1]):
  SET maxVal <- A[0]
  FOR i <- 1 TO n - 1 DO
    IF A[i] > maxVal THEN
      maxVal <- A[i]
    ENDIF
  ENDFOR
  PRINT maxVal`,
      },
      {
        id: 'pm-3',
        number: '03',
        title: 'Control Structures: Sequence, Selection & Iteration',
        bullets: [
          {
            lead: 'Selection (Branching)',
            text: 'Single-way IF, two-way IF-ELSE, nested IF, and multi-way SWITCH/CASE for discrete values.',
          },
          {
            lead: 'Pre-Test Loops (FOR / WHILE)',
            text: 'Condition is checked BEFORE entering the loop body—if initially false, the body runs 0 times.',
          },
          {
            lead: 'Post-Test Loop (DO-WHILE / REPEAT-UNTIL)',
            text: 'Body executes AT LEAST ONCE before checking the loop condition (ideal for input validation menus).',
          },
        ],
      },
      {
        id: 'pm-4',
        number: '04',
        title: 'Modular Programming, Scope & Parameter Passing',
        bullets: [
          {
            lead: 'Why Modularize',
            text: 'Top-down decomposition improves readability, enables team parallelism, isolates bugs, and promotes code reuse.',
          },
          {
            lead: 'Pass-by-Value vs. Pass-by-Reference',
            text: 'Pass-by-Value sends a copy (caller variable stays safe); Pass-by-Reference sends the memory address (changes inside the function mutate the caller’s variable).',
          },
          {
            lead: 'Recursion Essentials',
            text: 'Every recursive function needs a Base Case (to stop) and a Recursive Step moving toward that base case—otherwise it causes Stack Overflow.',
          },
        ],
      },
      {
        id: 'pm-5',
        number: '05',
        title: 'Arrays, Searching, Sorting & Error Types',
        table: {
          headers: ['Error Class', 'When Detected', 'Example'],
          rows: [
            ['Syntax Error', 'Compile / Parse time', 'Missing semicolon, misspelled keyword "whlie"'],
            ['Runtime Error', 'During execution', 'Division by zero, array index out of bounds, null dereference'],
            ['Logic Error', 'Testing / Trace table', 'Program runs cleanly but prints wrong sum (using + instead of *)'],
          ],
        },
        bullets: [
          {
            lead: 'Linear vs. Binary Search',
            text: 'Linear Search checks sequentially O(n) on any list; Binary Search halves the interval O(log n) but REQUIRES a sorted array.',
          },
        ],
      },
    ],
    examTraps: [
      'Trace-table questions: check whether a WHILE loop runs 0 times or DO-WHILE runs 1 time when the initial condition is false!',
      'Off-by-one errors: a 0-indexed array of size n has valid indices 0 to n - 1, NOT 1 to n.',
      'Binary search CANNOT be used on an unsorted array without sorting it first.',
      'Logic errors compile and run without crashing—only dry-run trace tables or test cases catch them.',
    ],
    recallCards: [
      {
        id: 'pm-rc-1',
        topic: 'Loop Variants',
        prompt: 'What is the key difference between a WHILE loop and a DO-WHILE loop?',
        answer:
          'WHILE is a pre-test loop (condition checked first -> executes 0 or more times). DO-WHILE is a post-test loop (body executes first -> guaranteed to run at least 1 time).',
        marksHint: '4 marks · Control flow',
      },
      {
        id: 'pm-rc-2',
        topic: 'Parameter Passing',
        prompt: 'Contrast Pass-by-Value and Pass-by-Reference when modifying a parameter inside a function.',
        answer:
          'Pass-by-Value copies the argument into a local parameter, leaving the caller’s original variable unchanged. Pass-by-Reference passes a reference/address to the caller’s variable, so changes inside the function update the original.',
        marksHint: '4 marks · Functions',
      },
      {
        id: 'pm-rc-3',
        topic: 'Search Complexity',
        prompt: 'What precondition does Binary Search require, and how many comparisons at most for 1,024 sorted items?',
        answer:
          'Binary Search requires the array to be sorted. With 1,024 = 2^10 items, it halves the range each step, taking at most ~10–11 comparisons (O(log2 n)) versus up to 1,024 for Linear Search.',
        marksHint: '4 marks · Algorithms',
      },
      {
        id: 'pm-rc-4',
        topic: 'Error Classification',
        prompt: 'Distinguish between Syntax, Runtime, and Logic errors with one example each.',
        answer:
          'Syntax violates language grammar (caught by compiler, e.g., missing bracket). Runtime crashes during execution (e.g., divide by zero). Logic runs without crashing but yields wrong output (e.g., off-by-one loop bound).',
        marksHint: '6 marks · Debugging',
      },
    ],
    quizQuestions: [
      {
        id: 'pm-q1',
        category: 'Extended Units',
        question: 'Which flowchart symbol represents a conditional Yes/No decision branch?',
        options: ['Diamond', 'Parallelogram', 'Rectangle', 'Oval'],
        correctIndex: 0,
        explanation: 'A Diamond represents a boolean decision point with branching flowlines.',
      },
      {
        id: 'pm-q2',
        category: 'Extended Units',
        question: 'If x = 10 initially, how many times does the body of "DO { print(x); } WHILE (x < 5)" execute?',
        options: ['1 time', '0 times', '5 times', 'Infinite times'],
        correctIndex: 0,
        explanation: 'DO-WHILE checks the condition after the first iteration, so the body executes once even though 10 < 5 is false.',
      },
      {
        id: 'pm-q3',
        category: 'Extended Units',
        question: 'A program compiles and finishes with no crash, but calculates average = sum / 2 instead of sum / count. What type of error is this?',
        options: ['Logic error', 'Syntax error', 'Linker error', 'Overflow trap'],
        correctIndex: 0,
        explanation: 'The syntax is valid and no runtime exception occurs, but the mathematical formula produces an incorrect result.',
      },
      {
        id: 'pm-q4',
        category: 'Extended Units',
        question: 'What happens when a recursive function omits a reachable Base Case?',
        options: [
          'Infinite recursion until a Stack Overflow occurs',
          'The compiler converts it into a switch statement',
          'It returns 0 automatically on the second call',
          'Pass-by-value converts into pass-by-reference',
        ],
        correctIndex: 0,
        explanation: 'Each recursive call pushes a frame onto the call stack; without a base case, stack memory exhausts.',
      },
      {
        id: 'pm-q5',
        category: 'Extended Units',
        question: 'Which prerequisite MUST hold before applying Binary Search on an array?',
        options: [
          'The array elements must be sorted',
          'The array length must be prime',
          'All elements must be negative integers',
          'The array must be stored on magnetic tape',
        ],
        correctIndex: 0,
        explanation: 'Binary Search compares the midpoint to discard half of the search space, which is valid only on sorted data.',
      },
      {
        id: 'pm-q6',
        category: 'Extended Units',
        question: 'Which parameter passing mechanism protects the caller’s original variable from accidental modification inside a function?',
        options: ['Pass-by-Value', 'Pass-by-Reference', 'Global shared mutation', 'Pointer aliasing'],
        correctIndex: 0,
        explanation: 'Pass-by-Value passes an isolated copy of the value to the function.',
      },
    ],
  },

  'foundations-it': {
    unitId: 'foundations-it',
    sourcesLabel: 'Mr. Kaibiru · Thursday 4:00 – 7:00 PM · Jitume LAB · 7 Lecture PDFs Integrated',
    description:
      'Complete Foundations of IT revision notes synthesizing Weeks 1–7 lectures: Introduction to computers & IPO cycle, history & generations, computer hardware & CPU architecture, memory & storage hierarchies, data representation & number systems, algorithms & flowcharts, and software & operating systems.',
    sourceDocuments: [
      {
        title: 'Week 1: Introduction to Computers',
        subtitle: 'Definition, IPO cycle, basic operations, characteristics, and computer classification (NIST & IBM references)',
        href: '/assets/aistudio/Week_1_Lecture_and_Notes_27abafe0.pdf',
        pagesLabel: '9 pages · PDF',
      },
      {
        title: 'Week 2: History and Classification of Computers',
        subtitle: 'Abacus, Babbage, electromechanical & electronic computers, 5 generations, and portability classification',
        href: '/assets/aistudio/Week_2_Lecture_and_Notes_ad8f0630.pdf',
        pagesLabel: '7 pages · PDF',
      },
      {
        title: 'Week 3: Computer Hardware and CPU',
        subtitle: 'System unit, motherboard components, CPU datapath, ALU, Control Unit, registers, cache, and ports',
        href: '/assets/aistudio/Week_3_Lecture_and_Notes_3188dd67.pdf',
        pagesLabel: '5 pages · PDF',
      },
      {
        title: 'Week 4: Computer Memory and Storage',
        subtitle: 'Primary vs Secondary memory, RAM/ROM/Cache/Virtual memory, HDDs, SSDs, optical media, and file disk organization',
        href: '/assets/aistudio/Week_4_Lecture_and_Notes_f2e5dd38.pdf',
        pagesLabel: '6 pages · PDF',
      },
      {
        title: 'Week 5: Data Representation and Number Systems',
        subtitle: 'ASCII & Unicode (18.0.0), decimal, binary, octal, hexadecimal conversions, and arithmetic representation',
        href: '/assets/aistudio/Week_5_Lecture_and_Notes_7c0b0d9f.pdf',
        pagesLabel: '4 pages · PDF',
      },
      {
        title: 'Week 6: Algorithm and Flowchart',
        subtitle: 'Algorithm properties, flowchart symbols, pseudocode structures, sequence, selection (IF/CASE), and repetition loops',
        href: '/assets/aistudio/Week_6_Lecture_Notes_b22f9070.pdf',
        pagesLabel: '12 pages · PDF',
      },
      {
        title: 'Week 7: Computer Software and Operating Systems',
        subtitle: 'System vs Application software, OS functions, file management, user accounts, and OS installation stages',
        href: '/assets/aistudio/Week_7_Lecture_and_Notes_290a541f.pdf',
        pagesLabel: '5 pages · PDF',
      },
    ],
    sections: [
      {
        id: 'fit-1',
        number: '01',
        title: 'Introduction to Computers & The IPO Cycle (Week 1)',
        overview:
          'Computers are programmable devices that accept data (raw facts), process it according to programmed instructions, produce meaningful output (information), and store results. A computer-based system integrates hardware, software, data, people (peopleware), and procedures.',
        bullets: [
          {
            lead: 'Data vs. Information (GIGO)',
            text: 'Data + Processing = Information. Garbage In, Garbage Out (GIGO) means incorrect input or instructions invariably produce incorrect output.',
          },
          {
            lead: 'Four Basic Operations & IPO',
            text: 'Input (keyboard/barcode) → Processing (CPU arithmetic/logic) → Output (monitor/printer) → Storage (retention for future use).',
          },
          {
            lead: 'Computer Characteristics',
            text: 'Speed (millions of ops/sec), Accuracy (consistent given correct input), Storage Capacity, Automation (running programmed tasks without human intervention), Diligence (never tires), and Versatility.',
          },
        ],
      },
      {
        id: 'fit-2',
        number: '02',
        title: 'History & Computer Generations (Week 2)',
        overview:
          'Computing evolved from mechanical calculators (Abacus, Pascaline, Leibniz) and Babbage’s programmable Analytical Engine to electronic eras distinguished by core logic component technology.',
        table: {
          headers: ['Generation', 'Period', 'Core Technology', 'Key Characteristics & Examples'],
          rows: [
            ['First', '1940s–1950s', 'Vacuum Tubes', 'Massive size, high heat/power, machine language (ENIAC, UNIVAC I, EDSAC)'],
            ['Second', '1950s–1960s', 'Transistors', 'Smaller, faster, reliable, FORTRAN & COBOL (Business/Scientific use)'],
            ['Third', '1960s–early 1970s', 'Integrated Circuits (ICs)', 'Silicon semiconductor chips, keyboards, monitors, IBM System/360'],
            ['Fourth', '1970s–Onward', 'Microprocessors (VLSI)', 'CPU on a single chip (Intel 4004), personal computers & workstations'],
            ['Fifth', 'Contemporary', 'AI & Advanced Computing', 'Artificial intelligence, machine learning, robotics, and distributed systems'],
          ],
        },
      },
      {
        id: 'fit-3',
        number: '03',
        title: 'Computer Hardware & CPU Datapath (Week 3)',
        overview:
          'The system unit houses internal components connected by the motherboard. The CPU executes instructions continuously through the Fetch–Decode–Execute cycle.',
        table: {
          headers: ['CPU / Motherboard Component', 'Primary Function', 'Key Details'],
          rows: [
            ['Arithmetic Logic Unit (ALU)', 'Performs arithmetic (+,-,*,/) and logical comparisons (<, >, AND, OR)', 'Core execution engine'],
            ['Control Unit (CU)', 'Coordinates instruction fetch, decode, and data movement pathways', 'Directs system traffic'],
            ['Registers', 'Ultra-fast temporary storage locations inside the CPU', 'Program Counter, IR, accumulators'],
            ['Motherboard & Sockets', 'Main circuit board connecting CPU socket, DIMM RAM slots, and PCIe expansion slots', 'Provides power and buses'],
            ['Ports & Connectors', 'External entry/exit points (USB, HDMI, Ethernet) and cable plugs', 'Peripherals interfacing'],
          ],
        },
      },
      {
        id: 'fit-4',
        number: '04',
        title: 'Memory & Storage Hierarchy (Week 4)',
        overview:
          'Primary memory (RAM, ROM, Cache) supports active processing volatiles, while secondary storage (HDDs, SSDs, Flash, Optical) provides non-volatile long-term retention.',
        bullets: [
          {
            lead: 'RAM vs. ROM & Cache',
            text: 'RAM is volatile working memory (GB/TB scale). ROM / UEFI firmware is non-volatile boot memory. Cache (L1–L3) is ultra-fast SRAM keeping active data close to the processor.',
          },
          {
            lead: 'Virtual Memory & Storage Capacity',
            text: 'Virtual memory uses secondary storage (swap/page file) to extend physical RAM when occupied. Units range from Bits & Bytes to decimal KB/MB/GB/TB and binary KiB/MiB/GiB.',
          },
          {
            lead: 'Disk Organization & Access Methods',
            text: 'Traditional HDDs use platters organized into Tracks and Sectors (managed by file-system Clusters). Sequential access traverses items in order (magnetic tape), whereas Random access (RAM) accesses locations directly without prior traversal.',
          },
        ],
      },
      {
        id: 'fit-5',
        number: '05',
        title: 'Data Representation & Number Systems (Week 5)',
        overview:
          'Computers represent all text, numbers, images, and audio using binary digits (bits: 0 or 1; bytes: 8 bits). Character standards include 7-bit ASCII (128 characters) and universal Unicode 18.0.0 (supporting 172,000+ characters via UTF-8/16/32).',
        table: {
          headers: ['Number System', 'Radix (Base)', 'Valid Symbols / Digits', 'Positional Weight Example'],
          rows: [
            ['Decimal', 'Base-10', '0 – 9', '583 = 5(10²) + 8(10¹) + 3(10⁰)'],
            ['Binary', 'Base-2', '0 and 1', '1011₂ = 8 + 0 + 2 + 1 = 11₁₀'],
            ['Octal', 'Base-8', '0 – 7 (8 & 9 invalid)', '347₈ = 3(8²) + 4(8¹) + 7(8⁰) = 231₁₀'],
            ['Hexadecimal', 'Base-16', '0–9, A(10)–F(15)', '2F₁₆ = 2(16¹) + 15(16⁰) = 47₁₀ (Compact binary representation)'],
          ],
        },
      },
      {
        id: 'fit-6',
        number: '06',
        title: 'Algorithms & Flowcharts (Week 6)',
        overview:
          'An algorithm is a finite sequence of unambiguous instructions producing an output. Algorithms can be represented via Flowcharts (geometric diagrams) and Pseudocode (structured natural language).',
        bullets: [
          {
            lead: 'Algorithm Properties',
            text: 'Finiteness (terminates), Definiteness (unambiguous steps), Zero or more Inputs, at least one Output, and Effectiveness (realizable in finite time).',
          },
          {
            lead: 'Three Control Structures',
            text: '1) Sequence (linear execution); 2) Selection (IF-THEN-ELSE and CASE-ENDCASE branching); 3) Repetition / Looping (WHILE-ENDWHILE and REPEAT-UNTIL).',
          },
          {
            lead: 'Standard Flowchart Symbols',
            text: 'Terminal (Oval: Start/Stop), Input/Output (Parallelogram: Read/Print), Process (Rectangle: calculations), Decision (Diamond: conditional True/False branch), and Flowlines.',
          },
        ],
      },
      {
        id: 'fit-7',
        number: '07',
        title: 'Software & Operating Systems (Week 7)',
        overview:
          'Computer software comprises system software (OS kernel, drivers, firmware) and application software (word processors, browsers). The Operating System acts as the critical bridge between user applications and bare hardware.',
        table: {
          headers: ['OS Core Function', 'What It Manages', 'Key Details'],
          rows: [
            ['Process Management', 'CPU time slicing and execution threads', 'Multitasking scheduling'],
            ['Memory Management', 'Primary RAM allocation and virtual memory', 'Preventing process memory collisions'],
            ['File Management', 'Hierarchical directories, files, folders, and extensions (.docx, .pdf)', 'File Explorer / Finder operations'],
            ['Device Management', 'Hardware device drivers (printers, USBs, keyboards)', 'Interrupt handling'],
            ['Security & Access Control', 'User accounts (Standard vs Administrator permissions)', 'Password and privilege management'],
          ],
        },
        bullets: [
          {
            lead: 'OS Installation Stages',
            text: 'Preparation -> Backup data -> Create bootable USB media -> Boot installer -> Select options & storage partitioning -> File copy & Initial configuration -> Update drivers & test system.',
          },
          {
            lead: 'Clean Install vs Upgrade',
            text: 'A clean installation replaces the existing OS and removes target partition data (requiring backup), whereas an upgrade may preserve user settings and applications.',
          },
        ],
      },
    ],
    examTraps: [
      'Do not confuse Decimal to Binary repeated division by 2 with Decimal to Hexadecimal division by 16 or Decimal to Octal division by 8.',
      'In Flowcharts, a Diamond represents a Decision (True/False branch), whereas a Rectangle represents a Process/Assignment.',
      'A Primary Key in a database or table must be unique and non-null, whereas a Foreign Key can have duplicate or null references.',
      'Standard ASCII uses 7 bits (128 characters), whereas Unicode supports international writing systems across 172,000+ characters.',
      'A Clean OS Installation completely wipes personal files and settings from the target drive—always back up first!',
    ],
    recallCards: [
      {
        id: 'fit-rc-1',
        topic: 'Week 1 · IPO & GIGO',
        prompt: 'What does the IPO cycle stand for, and what does GIGO mean in computing?',
        answer:
          'IPO stands for Input → Processing → Output (supported by Storage). GIGO stands for "Garbage In, Garbage Out"—meaning invalid input data or flawed instructions will always produce incorrect output results.',
        marksHint: '4 marks · Basics',
      },
      {
        id: 'fit-rc-2',
        topic: 'Week 2 · Computer Generations',
        prompt: 'State the primary logic technology and one example for each of the 5 computer generations.',
        answer:
          '1st: Vacuum Tubes (ENIAC); 2nd: Transistors (IBM 1401); 3rd: Integrated Circuits / ICs (IBM System/360); 4th: Microprocessors / VLSI (IBM PC); 5th: Artificial Intelligence & ULSI (Modern AI systems).',
        marksHint: '6 marks · History',
      },
      {
        id: 'fit-rc-3',
        topic: 'Week 3 · CPU Datapath',
        prompt: 'Distinguish between the Arithmetic Logic Unit (ALU) and the Control Unit (CU) within the CPU.',
        answer:
          'The ALU performs mathematical calculations (+, -, *, /) and logical comparisons (<, >, AND, OR). The Control Unit coordinates and directs the fetch-decode-execute cycle and data movement across CPU components.',
        marksHint: '4 marks · CPU Architecture',
      },
      {
        id: 'fit-rc-4',
        topic: 'Week 4 · Memory Hierarchy',
        prompt: 'Compare RAM, Cache, and Secondary Storage in terms of volatility, speed, and capacity.',
        answer:
          'Cache is extremely fast, small, and volatile (SRAM). RAM is fast, moderate capacity, volatile working memory (DRAM). Secondary storage (HDD/SSD) is non-volatile, large capacity, but slower to access.',
        marksHint: '6 marks · Memory',
      },
      {
        id: 'fit-rc-5',
        topic: 'Week 5 · Number Conversions',
        prompt: 'Convert decimal 25 to binary and hexadecimal 2F to decimal.',
        answer:
          '25₁₀ in binary: 25÷2=12R1, 12÷2=6R0, 6÷2=3R0, 3÷2=1R1, 1÷2=0R1 → bottom-up read gives 11001₂. Hexadecimal 2F₁₆ in decimal: 2(16¹) + 15(16⁰) = 32 + 15 = 47₁₀.',
        marksHint: '6 marks · Number Systems',
      },
      {
        id: 'fit-rc-6',
        topic: 'Week 6 · Algorithm Control',
        prompt: 'What are the 3 fundamental algorithm control structures, and what flowchart symbol represents selection?',
        answer:
          'The 3 fundamental control structures are Sequence, Selection (branching), and Repetition (looping). Selection is represented in flowcharts by a Diamond shape containing a conditional test.',
        marksHint: '4 marks · Algorithms',
      },
      {
        id: 'fit-rc-7',
        topic: 'Week 7 · Operating Systems',
        prompt: 'List 4 key functions of an Operating System and explain why a backup is essential before a clean install.',
        answer:
          'OS Functions: Process management, Memory management, File management, and Device management. A backup is essential because a clean installation replaces the OS and formats or removes existing files and application settings from the target partition.',
        marksHint: '6 marks · Operating Systems',
      },
    ],
    quizQuestions: [
      {
        id: 'fit-q1',
        category: 'Extended Units',
        question: 'According to Week 1 lecture notes, what does GIGO stand for in computer systems?',
        options: [
          'Garbage In, Garbage Out',
          'Global Information Gateway Operation',
          'Graphical Interface Generation Object',
          'Generalized Input / Generated Output',
        ],
        correctIndex: 0,
        explanation: 'GIGO expresses the principle that flawed input data or instructions produce incorrect output results.',
      },
      {
        id: 'fit-q2',
        category: 'Extended Units',
        question: 'Which electronic technology distinguished Second-Generation computers in the 1950s and 1960s?',
        options: ['Transistors', 'Vacuum tubes', 'Integrated circuits', 'VLSI microprocessors'],
        correctIndex: 0,
        explanation: 'Transistors replaced vacuum tubes in the second generation, offering greater reliability and lower power consumption.',
      },
      {
        id: 'fit-q3',
        category: 'Extended Units',
        question: 'Which component of the CPU is responsible for executing arithmetic calculations and logical comparisons?',
        options: ['Arithmetic Logic Unit (ALU)', 'Control Unit (CU)', 'CMOS battery', 'Power Supply Unit'],
        correctIndex: 0,
        explanation: 'The ALU performs all arithmetic operations and logical evaluations.',
      },
      {
        id: 'fit-q4',
        category: 'Extended Units',
        question: 'In the computer memory hierarchy, which memory level offers the fastest access speed to the processor?',
        options: ['CPU Registers and Cache', 'Main RAM', 'Solid-State Drive (SSD)', 'Hard Disk Drive (HDD)'],
        correctIndex: 0,
        explanation: 'Registers and SRAM cache sit closest to the processor datapath, providing nanosecond-level access speeds.',
      },
      {
        id: 'fit-q5',
        category: 'Extended Units',
        question: 'What is the decimal equivalent of the hexadecimal value 2F₁₆?',
        options: ['47', '32', '55', '254'],
        correctIndex: 0,
        explanation: '2F₁₆ = 2 × 16 + 15 × 1 = 32 + 15 = 47₁₀.',
      },
      {
        id: 'fit-q6',
        category: 'Extended Units',
        question: 'In a program flowchart, which geometric symbol is used to represent a conditional Yes/No decision branch?',
        options: ['Diamond', 'Rectangle', 'Parallelogram', 'Oval'],
        correctIndex: 0,
        explanation: 'A diamond shape is standard for branching decisions with True/False or Yes/No flowlines.',
      },
      {
        id: 'fit-q7',
        category: 'Extended Units',
        question: 'Which software acts as the primary intermediary between user applications and the physical computer hardware?',
        options: ['Operating System (OS)', 'Web browser', 'Spreadsheet application', 'Compiler'],
        correctIndex: 0,
        explanation: 'The Operating System manages hardware resources and provides common services for application programs.',
      },
      {
        id: 'fit-q8',
        category: 'Extended Units',
        question: 'Why does Microsoft or Ubuntu explicitly recommend backing up data before performing a clean operating-system installation?',
        options: [
          'Because a clean installation removes existing files, applications, and settings from the target drive',
          'Because it formats the Wi-Fi router firmware',
          'Because CPU clock speed drops by half without a backup',
          'Because BIOS batteries discharge during installation',
        ],
        correctIndex: 0,
        explanation: 'A clean installation overwrites the selected partition, wiping existing personal files and application settings.',
      },
      {
        id: 'fit-q9',
        category: 'Extended Units',
        question: 'How many bits are contained in a standard byte?',
        options: ['8 bits', '4 bits', '16 bits', '32 bits'],
        correctIndex: 0,
        explanation: 'A byte is defined as a sequence of eight bits.',
      },
      {
        id: 'fit-q10',
        category: 'Extended Units',
        question: 'Which access method is characteristic of magnetic tape, where items must be passed sequentially in order to reach a target record?',
        options: ['Sequential access', 'Random access', 'Direct addressing', 'Virtual paging'],
        correctIndex: 0,
        explanation: 'Sequential access requires traversing preceding records in order, unlike random-access RAM.',
      },
    ],
  },

  'dev-studies': {
    unitId: 'dev-studies',
    sourcesLabel: 'Mr. Erick · Friday 10:00 AM – 1:00 PM · ADB 202',
    description:
      'Foundations of socioeconomic development: growth vs. human development (GDP vs. HDI), modernization & dependency theories, SDGs, governance, and ICT4D.',
    sections: [
      {
        id: 'ds-1',
        number: '01',
        title: 'Economic Growth vs. Human Development',
        table: {
          headers: ['Metric / Concept', 'What It Measures', 'Limitation / Exam Note'],
          rows: [
            ['GDP / GNI per Capita', 'Total monetary output divided by population', 'Hides income inequality, unpaid labor, and environmental cost'],
            ['HDI (Human Dev. Index)', 'Composite of Life Expectancy, Education, & GNI per capita', 'Captures broader human wellbeing beyond income alone'],
            ['Gini Coefficient', 'Income inequality from 0 (perfect equality) to 1 (extreme)', 'Two countries with identical GDP can have vastly different Gini scores'],
            ['Multidimensional Poverty', 'Deprivations across health, schooling, and living standards', 'Shows lived poverty even when cash income rises slightly'],
          ],
        },
      },
      {
        id: 'ds-2',
        number: '02',
        title: 'Major Theories of Development',
        bullets: [
          {
            lead: 'Modernization Theory (Rostow)',
            text: 'Views underdevelopment as an internal stage problem; societies progress linearly through 5 stages (Traditional -> Preconditions -> Take-off -> Maturity -> High Mass Consumption) via technology and capital accumulation.',
          },
          {
            lead: 'Dependency & World-Systems Theory (Frank / Wallerstein)',
            text: 'Argues underdevelopment is produced by unequal global trade where wealthy "Core" nations extract raw commodities from "Periphery" nations and export high-value manufactured goods back.',
          },
          {
            lead: 'Capabilities Approach (Amartya Sen)',
            text: 'Defines development as expanding real human freedoms—health, education, political voice, and economic opportunity.',
          },
        ],
      },
      {
        id: 'ds-3',
        number: '03',
        title: 'Sustainable Development & UN SDGs',
        overview:
          'Sustainable development meets present needs without compromising the ability of future generations to meet theirs (Brundtland Report, 1987).',
        bullets: [
          {
            lead: 'Three Interlocking Pillars',
            text: 'Economic Viability (jobs, infrastructure), Social Equity (education, healthcare, gender inclusion), and Environmental Stewardship (climate resilience, clean water/energy).',
          },
          {
            lead: 'UN 2030 Agenda (17 SDGs)',
            text: 'Targets poverty eradication (SDG 1), quality education (SDG 4), decent work & growth (SDG 8), resilient infrastructure/innovation (SDG 9), and climate action (SDG 13).',
          },
        ],
      },
      {
        id: 'ds-4',
        number: '04',
        title: 'Governance, Institutions & Public Policy',
        bullets: [
          {
            lead: 'Traits of Good Governance',
            text: 'Rule of Law, Transparency, Accountability, Citizen Participation, Equity/Inclusiveness, and Anti-Corruption enforcement.',
          },
          {
            lead: 'Decentralization & Devolution',
            text: 'Shifting fiscal and administrative authority closer to local communities improves service responsiveness when paired with oversight.',
          },
        ],
      },
      {
        id: 'ds-5',
        number: '05',
        title: 'Industrialization, Urbanization & ICT for Development (ICT4D)',
        bullets: [
          {
            lead: 'Value Addition vs. Primary Exports',
            text: 'Moving from raw agricultural/mineral exports toward agro-processing, manufacturing, and digital services stabilizes foreign exchange and raises wages.',
          },
          {
            lead: 'ICT4D Impact',
            text: 'Mobile money financial inclusion, e-agriculture weather/market alerts, telemedicine, and open e-procurement reduce transaction costs and corruption.',
          },
        ],
      },
    ],
    examTraps: [
      'NEVER treat "Economic Growth" (rising GDP) and "Development" as synonyms—growth can occur alongside rising inequality and falling health outcomes.',
      'Know the key contrast: Modernization blames internal traditional barriers; Dependency blames unequal historical global core–periphery trade.',
      'When asked about Sustainable Development, always discuss all THREE pillars (Economic, Social, Environmental), not ecology alone.',
      'Relate ICT/Computer Science topics directly to development outcomes (e.g., mobile payments, e-governance transparency) for top essay marks.',
    ],
    recallCards: [
      {
        id: 'ds-rc-1',
        topic: 'Growth vs. Development',
        prompt: 'Why is HDI considered a richer measure of national progress than GDP per capita alone?',
        answer:
          'GDP per capita measures only average monetary output and ignores inequality or social services. HDI combines Health (life expectancy), Education (mean/expected schooling), and Standard of Living (GNI per capita).',
        marksHint: '6 marks · Core concept',
      },
      {
        id: 'ds-rc-2',
        topic: 'Development Theories',
        prompt: 'Contrast Rostow’s Modernization Theory with Dependency Theory in one clear comparison.',
        answer:
          'Modernization views development as an internal linear path (5 stages) driven by investment and industrialization. Dependency argues global trade structurally enriches Core nations while keeping Periphery nations reliant on low-margin raw exports.',
        marksHint: '6 marks · Theory essay',
      },
      {
        id: 'ds-rc-3',
        topic: 'Sustainable Development',
        prompt: 'State the Brundtland definition of Sustainable Development and its three pillars.',
        answer:
          'Meeting present needs without compromising future generations’ ability to meet theirs, balanced across three pillars: Economic growth, Social inclusion, and Environmental protection.',
        marksHint: '4 marks · SDGs',
      },
      {
        id: 'ds-rc-4',
        topic: 'ICT4D',
        prompt: 'Give 3 concrete ways ICT accelerates national socioeconomic development.',
        answer:
          '1) Mobile financial services banking unbanked citizens; 2) E-governance & digital procurement reducing administrative delays/corruption; 3) E-learning and telemedicine extending specialist reach to rural areas.',
        marksHint: '6 marks · Applied IT',
      },
    ],
    quizQuestions: [
      {
        id: 'ds-q1',
        category: 'Extended Units',
        question: 'Which three dimensions are combined to calculate the Human Development Index (HDI)?',
        options: [
          'Health (life expectancy), Education (schooling), and Standard of Living (GNI per capita)',
          'Military budget, stock market capitalization, and gold reserves',
          'CPU clock speed, broadband density, and smartphone sales',
          'Export tariffs, inflation rate, and agricultural acreage',
        ],
        correctIndex: 0,
        explanation: 'HDI integrates longevity, knowledge/education, and decent standard of living.',
      },
      {
        id: 'ds-q2',
        category: 'Extended Units',
        question: 'Which index measures income inequality across a population on a scale from 0 (perfect equality) to 1?',
        options: ['Gini Coefficient', 'Consumer Price Index', 'Rostow Stage Index', 'Baud Rate'],
        correctIndex: 0,
        explanation: 'The Gini Coefficient quantifies income or wealth distribution inequality.',
      },
      {
        id: 'ds-q3',
        category: 'Extended Units',
        question: 'Which theory argues that wealthy "Core" nations perpetuate underdevelopment in "Periphery" nations through unequal trade?',
        options: [
          'Dependency / World-Systems Theory',
          'Rostow’s Linear Stages Model',
          'Hardware Abstraction Theory',
          'Malthusian Automation Model',
        ],
        correctIndex: 0,
        explanation: 'Dependency and World-Systems theories emphasize structural core–periphery extraction.',
      },
      {
        id: 'ds-q4',
        category: 'Extended Units',
        question: 'Which three pillars form the foundation of Sustainable Development?',
        options: [
          'Economic, Social, and Environmental',
          'Political, Military, and Monetary',
          'Hardware, Software, and Firmware',
          'Mining, Refining, and Exporting',
        ],
        correctIndex: 0,
        explanation: 'Sustainable development balances economic viability, social equity, and environmental stewardship.',
      },
      {
        id: 'ds-q5',
        category: 'Extended Units',
        question: 'In Rostow’s Stages of Growth, which stage marks the decisive shift to self-sustaining industrial investment?',
        options: ['Take-off', 'Traditional Society', 'Age of High Mass Consumption', 'Post-Industrial'],
        correctIndex: 0,
        explanation: 'Rostow’s Take-off stage is characterized by rapid industrial investment and institutional change.',
      },
      {
        id: 'ds-q6',
        category: 'Extended Units',
        question: 'Why does moving from raw commodity exports toward local agro-processing and tech services strengthen an economy?',
        options: [
          'Value addition captures higher profit margins, skilled jobs, and steadier export earnings',
          'It eliminates the need for education and infrastructure',
          'It reduces local employment deliberately',
          'It ensures imports always exceed exports',
        ],
        correctIndex: 0,
        explanation: 'Value-added manufacturing and services resist raw commodity price swings and create higher-wage jobs.',
      },
    ],
  },
};
