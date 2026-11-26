/* ─────────────────────────────────────────────────────────────
   THE FOUR SYSTEMS — single source of truth.

   Lives here rather than inside a page because three consumers need
   it and they must not drift:
     • engine/[module].astro   — renders signals, proof, pricing
     • engine/visibility.astro — the bespoke fork (system 01)
     • both of the above       — the system strip and the "next
                                 system" footer link, which need
                                 ALL FOUR records regardless of
                                 which page is rendering.

   2026-07 REPOSITION: industry-agnostic AEO (Profound-style
   taxonomy — insights, demand, trust, analytics). No vertical is
   named anywhere; the systems serve any company buyers ask AI
   about. Systems language throughout: install, run, own — never
   "offer".
   ───────────────────────────────────────────────────────────── */

export type Step = { t: string; d: string };
export type Stat = { n: string; l: string };

export type Module = {
  num: string; name: string; accent: string; accentDark: string; accentText: string;
  pos: string; sub: string;
  /* SERP <title>, kept at 50-60 chars with the category keyword in it. */
  seoTitle: string;
  /* SERP meta description, 150-160 chars. */
  seoDescription: string;
  /* 40–60 words, rendered directly under the page's top H2 and written
     to survive being lifted out of the page alone. Answer engines extract
     passages, not pages — this is the passage. Every claim in it must
     already appear elsewhere on the same page. */
  answer: string;
  /* Rendered visibly AND serialized to FAQPage JSON-LD from this one
     array, so the marked-up Q&A can never drift from what a visitor
     reads. Answers are drawn from existing page copy only. */
  faq: { q: string; a: string }[];
  status: { label: string; tone: 'live' | 'limited' | 'partner' | 'build' };
  metric: { label: string; from: number; to: number; fmt: string; def: string };
  problem: { headline: string; stat: string; statLine: string; body: string; support: Stat[] };
  steps: Step[];
  keeps: string[];
  deliver: string[];
  cta: { h: string; s: string; btn: string; note: string };
};

/* Render order. Drives the system strip and the wrap-around "next system"
   link (analytics → visibility), so it keeps all four even though
   [module].astro no longer generates visibility. */
export const ORDER = ['visibility', 'demand', 'trust', 'analytics'] as const;
export type ModuleSlug = (typeof ORDER)[number];

export const MODULES: Record<string, Module> = {
  visibility: {
    num: '01', name: 'Visibility', accent: '#8a5320', accentDark: '#c49a5e', accentText: '#8a5320',
    pos: 'Get discovered.',
    seoTitle: 'AI Search Visibility & Answer Engine Optimization | Mathyra',
    seoDescription:
      'Buyers ask AI before they search your name. Mathyra Visibility maps your category’s buying questions, engineers the answers, and tracks Share of Answer monthly.',
    sub: 'Buyers now ask AI before they ever search your name. Visibility is the system that puts you inside the answer — and keeps you there.',
    answer:
      'Mathyra Visibility is an answer engine optimization system for any company buyers research with AI. It maps the 100+ real buying questions asked in your category, scores how four AI engines answer each one today, then engineers the content, entity and citation layers that get you cited. Progress is tracked monthly as Share of Answer against three competitors.',
    faq: [
      {
        q: 'What is answer engine optimization (AEO)?',
        a: 'SEO helps you rank in search. AEO helps you become the answer. Buyers now ask ChatGPT, Gemini, Claude and AI-powered search engines for recommendations, comparisons and solutions — AEO is the work of being present, and cited, inside those answers rather than ranked below them.',
      },
      {
        q: 'What is Share of Answer?',
        a: 'Of the real buying questions asked in your category, Share of Answer is the percentage of AI answers that cite or recommend you. One number, tracked monthly, benchmarked against your three closest competitors. It is the single metric the Visibility system is accountable to.',
      },
      {
        q: 'Why aren’t AI engines recommending us?',
        a: 'Usually one of four causes: not enough authoritative mentions connecting your brand to the category; competitors appearing more often across the sources AI systems rely on; positioning that does not make clear when or why to recommend you; or missing coverage of the questions buyers ask before deciding.',
      },
      {
        q: 'Does AEO work for every kind of company?',
        a: 'The method is category-agnostic. Whether buyers are choosing software, a clinic, a property, a bank or a pair of running shoes, the mechanics are identical: engines assemble answers from readable, corroborated sources. What changes per category is the question set and the sources engines trust — which is exactly what the mapping step establishes.',
      },
      {
        q: 'How does Visibility actually work?',
        a: 'Four steps. Map the 100+ buying questions in your category and score how AI answers them today. Engineer the answers through content, entity optimization and structured data. Build the third-party citation surface AI engines verify against. Then re-score every question monthly and reprioritize.',
      },
      {
        q: 'What do we keep if the engagement ends?',
        a: 'The question map and every answer asset built on it, the structured-data and entity layer installed on your domain, the citation network of reviews, research and references, and the Share of Answer dashboard with its full history. All of it stays yours and keeps running.',
      },
    ],
    status: { label: 'Live', tone: 'live' },
    metric: {
      label: 'Share of Answer', from: 38, to: 71, fmt: '%',
      def: 'Of the real buying questions asked in your category, the percentage of AI answers that cite or recommend you. One number. Tracked monthly. Benchmarked against your three closest competitors.',
    },
    problem: {
      headline: 'The search result is no longer the destination.',
      stat: '100M+',
      statLine: 'people search with AI every day — and most of those sessions end without a single click.',
      body: 'When an AI Overview appears, organic click-through roughly halves. Most searches now end without a click at all. And there is no ad unit inside a ChatGPT answer — presence there is earned or it is absent. The buyers researching your category are getting an answer. The only question is whether you are in it.',
      support: [
        { n: '8% vs 15%', l: 'organic CTR with vs without an AI Overview' },
        { n: '~60%', l: 'of Google searches end with no click' },
        { n: '2–3', l: 'names in a typical AI recommendation — there is no page two' },
      ],
    },
    steps: [
      { t: 'Map the questions', d: 'We identify the 100+ real buying questions asked in your category — problem, comparison, alternative, and pricing intent — and score how four AI engines answer every one of them today.' },
      { t: 'Engineer the answers', d: 'Content restructured around decisions, not keywords. Entity optimization, comparison pages, structured data — the machine-readable layer AI systems need to cite you with confidence.' },
      { t: 'Build the citations', d: 'AI engines trust what other sources verify: review platforms, original research, cited experts. We build the third-party surface that makes recommending you the statistically safe answer.' },
      { t: 'Track Share of Answer', d: 'Monthly re-scoring across every mapped question. What moved, what slipped, which competitor gained — and where next month’s work goes. The loop never closes.' },
    ],
    keeps: [
      'The question map and every answer asset built on it',
      'The structured-data and entity layer on your domain',
      'The citation network — reviews, research, references',
      'The Share of Answer dashboard and its history',
    ],
    deliver: [
      '100+ question category map, scored quarterly',
      'Share of Answer dashboard vs 3 competitors',
      'Entity + schema layer installed on your site',
      'Decision-stage content system (comparison, alternatives, pricing)',
      'Citation and review-surface program',
      'Monthly trend report with next-month priorities',
    ],
    cta: {
      h: 'Every engagement starts with the Audit.',
      s: 'Fixed scope. 10 business days. You see exactly what buyers see across four AI engines — and exactly what to fix first. If you score well, we’ll tell you the truth.',
      btn: 'Start with the AI Visibility Audit',
      note: 'Fixed scope · 10 business days · no retainer required',
    },
  },

  demand: {
    num: '02', name: 'Demand Intelligence', accent: '#c98b32', accentDark: '#d9a45c', accentText: '#9a6417',
    pos: 'Read the demand.',
    seoTitle: 'AI Conversation Demand & Prompt Intelligence | Mathyra',
    seoDescription:
      'Your buyers ask AI thousands of questions a month. Mathyra Demand Intelligence tracks what they ask, how phrasings shift, and which questions you can win next.',
    sub: 'Search volume told you what people typed. Demand Intelligence is the system that tells you what your buyers actually ask AI — and which questions are yours to win.',
    answer:
      'Mathyra Demand Intelligence is a conversation-demand system for any company buyers research with AI. Buyers ask assistants longer, more decisive questions than they ever typed into search — about risk, timing and comparisons — and no keyword tool records them. Demand Intelligence maps that question space, tracks how phrasings rise and fall monthly, and flags the questions where a specific, well-sourced answer can win.',
    faq: [
      {
        q: 'Why isn’t search volume enough anymore?',
        a: 'Keyword tools record what people typed into a search box, compressed to two or four words. Conversational questions are longer, more specific, and frequently about deciding rather than finding — risk, timing, trust, what-if. The highest-intent questions in most categories now register zero search volume, so the instrument that guided your content is blind exactly where the decision happens.',
      },
      {
        q: 'Where does the question data come from?',
        a: 'Three places, triangulated: your own enquiry and support text, which records how your buyers phrase things unprompted; systematic monthly sampling of the major engines across your category’s question space; and the phrasing patterns that appear inside AI answers themselves, which reflect what engines are being asked.',
      },
      {
        q: 'What does a rising phrasing tell us?',
        a: 'That the market is changing how it decides. When "best X" declines and "is X worth it right now" rises, buyers have moved from comparing options to questioning timing — and the brands answering the old question keep winning less of the conversation each month. Catching the shift early is the entire advantage.',
      },
      {
        q: 'What is an unclaimed question?',
        a: 'A question buyers ask where no brand has published a specific, citable answer — so engines assemble a reply from thin, generic material. Unclaimed questions are the cheapest visibility available in your category: the first specific, well-sourced answer tends to hold the citation for a long time.',
      },
      {
        q: 'How is this different from the Visibility system?',
        a: 'Visibility is accountable for being inside today’s answers. Demand Intelligence watches how the questions themselves move — volume, phrasing, intent — so next quarter’s content answers next quarter’s questions. One system wins the present; the other keeps you from optimizing for a conversation that is ending.',
      },
      {
        q: 'What do we keep if the engagement ends?',
        a: 'The category question map with its full monthly history, the trend dashboards, the unclaimed-question register, and every brief written from them. The instrument is yours — the readings continue to be comparable even if you run them yourself.',
      },
    ],
    status: { label: 'Limited seats', tone: 'limited' },
    metric: {
      label: 'Winnable questions identified', from: 0, to: 24, fmt: '',
      def: 'Questions your buyers ask AI where the current answer is thin, generic or wrong — and where a specific, well-sourced answer can take the citation. Flagged monthly, ranked by intent.',
    },
    problem: {
      headline: 'Your buyers changed the question. Nobody told your content plan.',
      stat: '0',
      statLine: 'search volume registered for most of the questions that actually decide a purchase in your category.',
      body: 'People ask assistants things they never typed into a search box — whether now is the right time, what could go wrong, which option fits their exact situation. Those conversations form the shortlist, and they are invisible to every keyword tool. The result: content calendars aimed at last year’s queries while the real demand moves somewhere nobody is measuring.',
      support: [
        { n: '100M+', l: 'people search with AI every day' },
        { n: '4–6×', l: 'longer than search queries — the phrasing carries the intent' },
        { n: '~5', l: 'question shapes decide most categories: compare, best-for, risk, mechanics, timing' },
      ],
    },
    steps: [
      { t: 'Map the question space', d: 'From your enquiry text, support threads and systematic engine sampling, we build the definitive map of what buyers ask AI in your category — sorted by shape and intent, not by keyword.' },
      { t: 'Track the movement', d: 'Monthly re-sampling across the map. Which questions grew, which phrasings replaced which, where intent sharpened — a demand trendline for conversations instead of queries.' },
      { t: 'Flag the winnable', d: 'Every question where the current answer is thin, generic or wrong gets flagged and ranked: how much intent it carries, who holds the citation today, and what a winning answer needs to contain.' },
      { t: 'Brief the response', d: 'Each month closes with a prioritized brief — the questions to answer next, the evidence each answer needs, and the sources worth pursuing. Your content plan, pointed at live demand.' },
    ],
    keeps: [
      'The category question map and its monthly history',
      'The phrasing and intent trend dashboards',
      'The unclaimed-question register, ranked by intent',
      'Every monthly brief written from the data',
    ],
    deliver: [
      'Category question map across the five intent shapes',
      'Monthly demand trend report',
      'Unclaimed-question register with win requirements',
      'Phrasing-shift alerts when the market moves',
      'Quarterly question-space review with leadership',
      'Content brief per winnable question',
    ],
    cta: {
      h: 'Capped, because reading demand takes attention.',
      s: 'Demand Intelligence runs deep monthly sampling per category, and quality degrades if we spread it thin. Seats are limited; the waitlist gets the category scan first so you can see the question space before committing.',
      btn: 'Request the category scan',
      note: 'Limited seats · category scan before commitment',
    },
  },

  trust: {
    num: '03', name: 'Trust & Citations', accent: '#3e8e5a', accentDark: '#6fbb90', accentText: '#2f7d4c',
    pos: 'Be worth citing.',
    seoTitle: 'AI Answer Accuracy, Citations & Brand Trust | Mathyra',
    seoDescription:
      'AI describes your brand every day — sometimes wrongly. Mathyra Trust monitors answer accuracy, corrects the record, and builds the citations engines rely on.',
    sub: 'AI systems describe your brand to buyers every day, whether you look or not. Trust is the system that keeps that description accurate — and worth repeating.',
    answer:
      'Mathyra Trust & Citations is an answer-accuracy and corroboration system for any company AI talks about. Engines repeat what independent sources let them verify: when your facts are stale, contradictory or absent, answers hedge or recommend someone else. Trust monitors what every major engine says about you, traces each error to its source, corrects the record, and builds the third-party citation surface that makes engines confident naming you.',
    faq: [
      {
        q: 'AI is saying something wrong about us. Can it be fixed?',
        a: 'Usually, yes — but not by complaining to the engine. Wrong answers almost always trace to a source: a stale listing, an outdated article, conflicting facts across your own surfaces. Fix the source, corroborate the correction somewhere independent, and the answers follow. Trust exists to run that loop continuously instead of once.',
      },
      {
        q: 'Why do engines hedge instead of recommending us?',
        a: 'Because a specific claim carries risk for the model, and the bar for stating one is corroboration. A fact that appears only on your own site is a marketing claim; the same fact reflected in a registry, a review platform, press coverage or a market report becomes safe to repeat. Most under-recommended brands are not under-published — they are under-corroborated.',
      },
      {
        q: 'What counts as a citation surface?',
        a: 'The set of independent sources engines lean on when answering questions in your category: review platforms, industry press, registries and official bodies, market reports, expert commentary. It differs by category — which is why the first step is reading which sources your category’s answers actually cite, not guessing.',
      },
      {
        q: 'Is this PR?',
        a: 'It overlaps where PR produces checkable facts. A feature story builds awareness; a story containing your verifiable numbers builds answers. Trust prioritizes coverage engines can quote — specifics, data, named outcomes — over volume of mentions, and it measures success in citations, not clippings.',
      },
      {
        q: 'How fast do corrections show up?',
        a: 'Source fixes propagate on the engines’ own refresh cycles — typically weeks, not days. Accuracy corrections tend to land faster than new citations, because removing a contradiction is easier than establishing new trust. The dashboard tracks both separately so you always know which lever is moving.',
      },
      {
        q: 'What do we keep if the engagement ends?',
        a: 'The accuracy monitor and its full history, the canonical fact sheet every surface was reconciled against, the citation map of who says what about you where, and the correction playbook. The record stays clean because the system that keeps it clean stays installed.',
      },
    ],
    status: { label: 'Design Partner — 3 seats', tone: 'partner' },
    metric: {
      label: 'Answer accuracy', from: 71, to: 96, fmt: '%',
      def: 'Across the questions where engines describe your brand, the percentage of answers that are factually right about you — prices, claims, capabilities, availability. Monitored continuously, corrected at the source.',
    },
    problem: {
      headline: 'The answer about you is being written from sources you never audited.',
      stat: '74%',
      statLine: 'of buyers consult independent reviews and third-party sources — and so do the engines answering them.',
      body: 'Engines assemble your brand from whatever they can verify: old listings, third-party profiles, forum threads, press from three years ago. When those sources disagree with you — or with each other — the answer hedges, goes stale, or names a competitor whose record is cleaner. The least-trusted source about you is the one you wrote yourself; everything else is currently unmanaged.',
      support: [
        { n: 'Dead last', l: 'where a brand’s own collateral ranks among sources buyers trust' },
        { n: '2–3', l: 'independent sources a typical answer leans on per claim' },
        { n: 'Weeks', l: 'how long a wrong fact keeps repeating once it enters the answer layer' },
      ],
    },
    steps: [
      { t: 'Monitor the answers', d: 'Continuous reads of what every major engine says about your brand across the questions that matter — claims, facts, sentiment, and which sources each answer cites. Every error logged with its evidence.' },
      { t: 'Trace and correct', d: 'Each inaccuracy is traced to the source feeding it — a stale listing, a conflicting page, an old article — and corrected there. Fix the source and the answers follow; the dashboard proves when they do.' },
      { t: 'Reconcile the record', d: 'One canonical fact sheet — names, numbers, claims, dates — reconciled across every surface you control and every major surface you don’t. Divergence reads as uncertainty, and uncertainty gets you omitted.' },
      { t: 'Build the citations', d: 'The independent surface engines verify against, built deliberately: reviews cultivated where your category’s answers actually look, press with checkable facts in it, data other publications want to cite.' },
    ],
    keeps: [
      'The answer-accuracy monitor and its history',
      'The canonical fact sheet, reconciled everywhere',
      'The citation map — who says what about you, where',
      'The correction playbook, tuned by outcome',
    ],
    deliver: [
      'Continuous accuracy monitoring across four engines',
      'Error log with source-level trace and fix status',
      'Cross-surface fact reconciliation',
      'Citation-surface program — reviews, press, data',
      'Quarterly sentiment and accuracy report',
      'Correction sprints when the record breaks',
    ],
    cta: {
      h: 'It starts with the Accuracy Read.',
      s: 'We pull what every major engine currently says about your brand, mark every claim right or wrong with the citation behind it, and hand you the log. Most brands have never seen their own record — it is usually a persuasive document.',
      btn: 'Get the Accuracy Read',
      note: 'Design partner program · 3 seats · read credits toward month one',
    },
  },

  analytics: {
    num: '04', name: 'AEO Analytics', accent: '#2b7f86', accentDark: '#64b4bb', accentText: '#1f6b72',
    pos: 'Prove the revenue.',
    seoTitle: 'AI Traffic Attribution & AEO Analytics | Mathyra',
    seoDescription:
      'AI-referred visitors already convert on your site — mostly unattributed. Mathyra Analytics instruments the AI channel and reports it like the channel it is.',
    sub: 'Buyers arrive pre-convinced by an answer you never see, and your dashboard files them under “direct.” Analytics is the system that makes the AI channel measurable.',
    answer:
      'Mathyra AEO Analytics is an attribution and reporting system for the AI channel. Buyers who reach you through an AI recommendation arrive later, better-informed and closer to a decision — and standard analytics files most of them under direct or organic. Analytics instruments AI-referred sessions and agent traffic, ties them to enquiries and revenue, and reports Share of Answer alongside the pipeline it produced.',
    faq: [
      {
        q: 'Why does AI traffic show up as “direct”?',
        a: 'Because many assistant sessions pass no referrer: a buyer reads a recommendation inside a conversation, then types your name or clicks a bare link. The visit lands in direct or branded organic, the decision that caused it stays invisible, and the channel that produced your best leads gets credited to nothing.',
      },
      {
        q: 'What can actually be measured?',
        a: 'More than the referrer suggests: engine-attributable referral traffic where it exists, branded-search and direct lift correlated with answer-layer movement, AI agents crawling and citing your pages, landing-page paths characteristic of answer clicks, and self-reported attribution captured properly at the enquiry. None alone is complete; together they bound the channel honestly.',
      },
      {
        q: 'What is agent traffic and why should we care?',
        a: 'A growing share of visits to your site are AI systems reading on a buyer’s behalf — fetching your pricing, checking your claims, assembling a comparison. Those sessions never convert, but they decide conversions that happen elsewhere. Analytics separates and reports them, because a site increasingly serves two audiences and only one of them clicks buttons.',
      },
      {
        q: 'How honest is the attribution, really?',
        a: 'As honest as the label on it. Every figure is marked as observed, correlated or modelled, and the method sits next to the number. Where measurement is genuinely impossible we say so, bound it, and never blend a modelled figure into an observed one. A smaller number you can defend beats a bigger one you cannot.',
      },
      {
        q: 'What does the monthly report actually show?',
        a: 'Share of Answer movement, AI-referred and agent traffic, the enquiries and revenue tied to them, which answers drove which conversions where that is traceable, and what changed since last month with the likely cause. Written for the leadership meeting, one page, numbers labelled.',
      },
      {
        q: 'What do we keep if the engagement ends?',
        a: 'The instrumentation installed on your site and forms, the attribution model with its assumptions documented, every monthly report, and the full data history. The channel stays measurable — the system keeps running without us.',
      },
    ],
    status: { label: 'In build — waitlist open', tone: 'build' },
    metric: {
      label: 'AI-attributed pipeline', from: 0, to: 31, fmt: '%',
      def: 'The share of new enquiries traceable — by referral, self-reported attribution or labelled correlation — to AI answers and AI-referred sessions. The number that turns AEO from a belief into a budget line.',
    },
    problem: {
      headline: 'The channel is producing revenue. The dashboard says it doesn’t exist.',
      stat: '“Direct”',
      statLine: 'where analytics files a buyer who was recommended by an AI assistant and typed your name.',
      body: 'The decision happened in a conversation that passes no referrer, so the visit is credited to nothing — or worse, to whatever the buyer touched last. Meanwhile budgets keep flowing to channels whose numbers are merely easier to read. Brands report AI-referred visitors converting several times better than search traffic; most cannot prove it, because nothing in their stack was built to look.',
      support: [
        { n: 'No referrer', l: 'passed by most assistant conversations — the decision stays invisible' },
        { n: 'Several ×', l: 'higher conversion reported for AI-referred visitors vs search' },
        { n: '2 audiences', l: 'your site now serves: people, and the agents reading it for them' },
      ],
    },
    steps: [
      { t: 'Instrument the channel', d: 'Referral capture where engines pass one, agent detection where they don’t, self-reported attribution wired into your forms, and landing-path analysis for answer-shaped visits. Installed on your stack, not ours.' },
      { t: 'Separate the audiences', d: 'Human sessions and agent sessions split, each reported on its own terms — one converts, the other decides conversions that happen later. Both now visible.' },
      { t: 'Tie to revenue', d: 'Enquiries, bookings and closed revenue joined to the AI channel with the honesty labels attached: observed where we can, correlated where we must, modelled only when we say so.' },
      { t: 'Report like a channel', d: 'One monthly page for leadership: Share of Answer, AI-referred sessions, attributed pipeline, and what moved. The AI channel, finally in the same meeting as every other channel.' },
    ],
    keeps: [
      'The instrumentation on your site and forms',
      'The attribution model, assumptions documented',
      'Every monthly report and the full data history',
      'The agent-traffic monitor',
    ],
    deliver: [
      'AI referral + agent traffic instrumentation',
      'Self-reported attribution capture on enquiry',
      'Monthly AI-channel report with labelled figures',
      'Share of Answer × pipeline correlation view',
      'Agent-audience report — who reads you, what they fetch',
      'Quarterly channel review with leadership',
    ],
    cta: {
      h: 'In build. Deliberately.',
      s: 'Analytics ships to existing Engine clients first — it needs their live answer data to be honest, and we don’t sell what we can’t yet prove. The waitlist gets it next, with the case study attached.',
      btn: 'Join the Analytics waitlist',
      note: 'Next quarter · Engine clients first · no vaporware sold here',
    },
  },
};
