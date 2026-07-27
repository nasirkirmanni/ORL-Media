#!/usr/bin/env node
/* ─────────────────────────────────────────────────────────────
   AEO AUDIT PIPELINE — standalone proof of the mechanism.

   Usage:
     node scripts/aeo-audit.mjs <domain> [--questions 20] [--mock] [--out dir]

   Keys (env or .env.local): ANTHROPIC_API_KEY (required),
   PERPLEXITY_API_KEY and/or OPENAI_API_KEY (>=1 engine required).
   --mock runs canned data end-to-end with zero network calls.

   Stages: homepage → intel → questions → engines → extraction →
   scores. Every number in the final report is a ratio over the
   extracted rows; the engines' answers are the only raw data.
   ───────────────────────────────────────────────────────────── */
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');

/* ---------- env: load .env.local without overriding real env ---------- */
const envPath = join(ROOT, '.env.local');
if (existsSync(envPath)) {
  for (const line of readFileSync(envPath, 'utf8').split('\n')) {
    const m = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/);
    if (m && !(m[1] in process.env)) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
  }
}

/* ---------- args ---------- */
const args = process.argv.slice(2);
const flag = (name, fallback) => {
  const i = args.indexOf(`--${name}`);
  return i === -1 ? fallback : args[i + 1];
};
const MOCK = args.includes('--mock');
const DOMAIN = (args.find((a) => !a.startsWith('--') && a !== flag('questions') && a !== flag('out')) || '')
  .replace(/^https?:\/\//, '').replace(/\/.*$/, '');
const N_QUESTIONS = Number(flag('questions', 20));
const OUT_DIR = flag('out', join(ROOT, 'scripts', 'out'));

if (!DOMAIN) {
  console.error('Usage: node scripts/aeo-audit.mjs <domain> [--questions 20] [--mock] [--out dir]');
  process.exit(1);
}

const MODELS = { smart: 'claude-sonnet-5', fast: 'claude-haiku-4-5-20251001' };

/* ---------- small utilities ---------- */
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function withRetry(fn, label, tries = 3) {
  for (let a = 1; ; a++) {
    try { return await fn(); } catch (e) {
      if (a >= tries) throw new Error(`${label}: ${e.message}`);
      await sleep(2000 * a);
    }
  }
}

/* Run thunks with a concurrency cap; failures resolve to null. */
async function pool(thunks, limit = 6) {
  const results = new Array(thunks.length);
  let i = 0;
  await Promise.all(Array.from({ length: Math.min(limit, thunks.length) }, async () => {
    while (i < thunks.length) {
      const idx = i++;
      results[idx] = await thunks[idx]().catch((e) => {
        console.error(`  ! ${e.message}`);
        return null;
      });
    }
  }));
  return results;
}

/* Brand-name normalization — where leaderboard bugs live. Lowercase,
   strip diacritics/punctuation, drop leading articles and trailing
   generic words so "The Chinar Restaurant" === "Chinar". */
const GENERIC = /\s+(restaurant|hotel|cafe|café|eatery|kitchen|foods?|group|agency|company|co|inc|llc|pvt ltd)$/;
function normalize(name) {
  let s = name.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  s = s.replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
  s = s.replace(/^(the|a|an)\s+/, '');
  let prev;
  do { prev = s; s = s.replace(GENERIC, ''); } while (s !== prev);
  return s.trim();
}

const hostname = (u) => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch { return null; } };

/* ---------- Anthropic: forced-JSON via tool use ---------- */
async function claude(model, system, user, schema, maxTokens = 2000) {
  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'x-api-key': process.env.ANTHROPIC_API_KEY,
      'anthropic-version': '2023-06-01',
      'content-type': 'application/json',
    },
    body: JSON.stringify({
      model, max_tokens: maxTokens, system,
      messages: [{ role: 'user', content: user }],
      tools: [{ name: 'emit', description: 'Emit the structured result.', input_schema: schema }],
      tool_choice: { type: 'tool', name: 'emit' },
    }),
  });
  if (!res.ok) throw new Error(`Anthropic ${res.status}: ${(await res.text()).slice(0, 200)}`);
  const j = await res.json();
  const tool = j.content.find((c) => c.type === 'tool_use');
  if (!tool) throw new Error('Anthropic: no tool_use block in response');
  return tool.input;
}

/* ---------- Stage 1: homepage → intel ---------- */
async function fetchHomepage(domain) {
  const res = await fetch(`https://${domain}`, {
    redirect: 'follow',
    headers: { 'user-agent': 'Mozilla/5.0 (compatible; ORL-AEO-Audit/1.0)' },
    signal: AbortSignal.timeout(15000),
  });
  const html = await res.text();
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .slice(0, 9000);
}

const INTEL_SCHEMA = {
  type: 'object',
  properties: {
    brand_name: { type: 'string' },
    aliases: { type: 'array', items: { type: 'string' }, description: 'Alternate spellings, short forms, and names AIs might use for this brand' },
    category: { type: 'string', description: 'Specific business category, e.g. "Kashmiri wazwan restaurant"' },
    city: { type: 'string' },
    competitors: { type: 'array', items: { type: 'string' }, description: '4 most likely local/direct competitors' },
    persona: { type: 'string', description: 'One-line buyer persona' },
  },
  required: ['brand_name', 'aliases', 'category', 'city', 'competitors', 'persona'],
};

/* ---------- Stage 2: questions ---------- */
const QUESTIONS_SCHEMA = {
  type: 'object',
  properties: {
    questions: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          text: { type: 'string' },
          intent: { type: 'string', enum: ['discovery', 'comparison', 'alternative', 'pricing', 'trust'] },
        },
        required: ['text', 'intent'],
      },
    },
  },
  required: ['questions'],
};

/* ---------- Stage 3: engines ---------- */
async function askPerplexity(q) {
  const res = await fetch('https://api.perplexity.ai/chat/completions', {
    method: 'POST',
    headers: { authorization: `Bearer ${process.env.PERPLEXITY_API_KEY}`, 'content-type': 'application/json' },
    body: JSON.stringify({ model: 'sonar', messages: [{ role: 'user', content: q }] }),
  });
  if (!res.ok) throw new Error(`Perplexity ${res.status}: ${(await res.text()).slice(0, 200)}`);
  const j = await res.json();
  const citations = j.citations ?? j.search_results?.map((s) => s.url) ?? [];
  return { engine: 'perplexity', question: q, text: j.choices[0].message.content, citations };
}

async function askOpenAI(q) {
  const res = await fetch('https://api.openai.com/v1/responses', {
    method: 'POST',
    headers: { authorization: `Bearer ${process.env.OPENAI_API_KEY}`, 'content-type': 'application/json' },
    body: JSON.stringify({ model: 'gpt-4o-mini', input: q, tools: [{ type: 'web_search' }] }),
  });
  if (!res.ok) throw new Error(`OpenAI ${res.status}: ${(await res.text()).slice(0, 200)}`);
  const j = await res.json();
  let text = ''; const citations = [];
  for (const item of j.output ?? []) {
    if (item.type !== 'message') continue;
    for (const c of item.content ?? []) {
      if (c.type !== 'output_text') continue;
      text += c.text;
      for (const a of c.annotations ?? []) if (a.type === 'url_citation' && a.url) citations.push(a.url);
    }
  }
  return { engine: 'chatgpt', question: q, text, citations };
}

/* ---------- Stage 4: extraction ---------- */
const EXTRACT_SCHEMA = {
  type: 'object',
  properties: {
    brands_mentioned: { type: 'array', items: { type: 'string' }, description: 'Every business/brand named in the answer, in order of appearance. Exact names as written.' },
    target_present: { type: 'boolean' },
    target_rank: { type: ['integer', 'null'], description: 'Position of target among recommended options, 1-based; null if absent or not a list' },
    sentiment: { type: ['string', 'null'], enum: ['positive', 'neutral', 'negative', null], description: 'Toward the target brand only; null if target absent' },
    sentiment_phrases: { type: 'array', items: { type: 'string' }, description: 'Short verbatim phrases from the answer praising or criticising the target (max 4)' },
  },
  required: ['brands_mentioned', 'target_present', 'target_rank', 'sentiment', 'sentiment_phrases'],
};

async function extractRow(sample, intel) {
  const out = await claude(
    MODELS.fast,
    'You extract structured facts from an AI assistant\'s answer. Only report brands that literally appear in the answer text.',
    `Target brand: ${intel.brand_name}\nAliases: ${intel.aliases.join(', ')}\n\nQuestion asked: ${sample.question}\n\nAI answer:\n${sample.text.slice(0, 6000)}`,
    EXTRACT_SCHEMA, 1000,
  );
  return verifyRow(sample, intel, out);
}

/* Deterministic verification — the LLM proposes, the text disposes. */
function verifyRow(sample, intel, out) {
  const textNorm = ' ' + normalize(sample.text) + ' ';
  const aliasSet = [intel.brand_name, ...intel.aliases].map(normalize).filter(Boolean);
  const brands = out.brands_mentioned.filter((b) => {
    const n = normalize(b);
    return n.length >= 3 && textNorm.includes(n);
  });
  const targetInText = aliasSet.some((a) => textNorm.includes(a));
  const citesTarget = sample.citations.some((u) => {
    const h = hostname(u);
    return h && (h === DOMAIN.replace(/^www\./, '') || h.endsWith('.' + DOMAIN.replace(/^www\./, '')));
  });
  return {
    engine: sample.engine,
    question: sample.question,
    intent: sample.intent,
    brands_mentioned: brands,
    target_present: targetInText || citesTarget,
    target_rank: targetInText ? out.target_rank : null,
    sentiment: targetInText ? out.sentiment : null,
    sentiment_phrases: targetInText ? out.sentiment_phrases : [],
    citations: sample.citations,
    citesTarget,
  };
}

/* ---------- Stage 5: scoring — pure counting over rows ---------- */
function tally(items) {
  const m = new Map();
  for (const x of items) m.set(x, (m.get(x) ?? 0) + 1);
  return m;
}

/* Merge near-duplicate brands: a name that contains another (>=4 chars)
   folds into the shorter one. Display name = most frequent original. */
function brandLeaderboard(rows, N) {
  const originals = rows.flatMap((r) => r.brands_mentioned);
  const byNorm = new Map();
  for (const o of originals) {
    const n = normalize(o);
    if (!byNorm.has(n)) byNorm.set(n, []);
    byNorm.get(n).push(o);
  }
  const keys = [...byNorm.keys()].sort((a, b) => a.length - b.length);
  const canon = new Map();
  for (const k of keys) {
    const parent = keys.find((p) => p !== k && p.length >= 4 && (k === p || k.includes(p)) && canon.get(p) === p);
    canon.set(k, parent ?? k);
  }
  /* Count each brand once per ROW (a response mentioning it twice is one hit). */
  const hits = new Map();
  for (const r of rows) {
    const seen = new Set(r.brands_mentioned.map((b) => canon.get(normalize(b))));
    for (const c of seen) hits.set(c, (hits.get(c) ?? 0) + 1);
  }
  return [...hits.entries()]
    .map(([norm, count]) => {
      const names = keys.filter((k) => canon.get(k) === norm).flatMap((k) => byNorm.get(k));
      const display = [...tally(names).entries()].sort((a, b) => b[1] - a[1])[0][0];
      return { brand: display, norm, visibility: count / N, responses: count };
    })
    .sort((a, b) => b.visibility - a.visibility);
}

function score(rows, intel) {
  const valid = rows.filter((r) => r && (r.brands_mentioned.length || r.citations.length || r.target_present));
  const N = valid.length;
  if (!N) throw new Error('No valid engine responses to score.');
  const present = valid.filter((r) => r.target_present);

  const engines = [...new Set(valid.map((r) => r.engine))];
  const byEngine = engines.map((e) => {
    const g = valid.filter((r) => r.engine === e);
    return { engine: e, visibility: g.filter((r) => r.target_present).length / g.length, samples: g.length };
  });

  const board = brandLeaderboard(valid, N);
  const targetNorm = normalize(intel.brand_name);
  /* Ensure the target appears on the board even at zero mentions. */
  if (!board.some((b) => b.norm === targetNorm || intel.aliases.some((a) => normalize(a) === b.norm))) {
    board.push({ brand: intel.brand_name, norm: targetNorm, visibility: present.length / N, responses: present.length });
    board.sort((a, b) => b.visibility - a.visibility);
  }

  const citedDomains = [...tally(valid.flatMap((r) => [...new Set(r.citations.map(hostname).filter(Boolean))])).entries()]
    .map(([d, c]) => ({ domain: d, share: c / N }))
    .sort((a, b) => b.share - a.share);

  const sentiments = present.map((r) => r.sentiment).filter(Boolean);
  return {
    samples: N,
    visibility: present.length / N,
    byEngine,
    leaderboard: board.slice(0, 8),
    citationShare: valid.filter((r) => r.citesTarget).length / N,
    citedDomains: citedDomains.slice(0, 10),
    sentiment: {
      mentions: sentiments.length,
      positiveRate: sentiments.length ? sentiments.filter((s) => s === 'positive').length / sentiments.length : null,
      negativeRate: sentiments.length ? sentiments.filter((s) => s === 'negative').length / sentiments.length : null,
    },
  };
}

const THEMES_SCHEMA = {
  type: 'object',
  properties: {
    positive_themes: { type: 'array', items: { type: 'string' }, description: '3-5 short recurring positive themes' },
    negative_themes: { type: 'array', items: { type: 'string' }, description: '2-4 short recurring criticisms/drawbacks' },
  },
  required: ['positive_themes', 'negative_themes'],
};

/* ---------- mock data: exercises every stage with zero network ---------- */
function mockPipeline() {
  const intel = {
    brand_name: 'Wazwan Way', aliases: ['WazwanWay'], category: 'Kashmiri wazwan restaurant',
    city: 'Srinagar', competitors: ['Ahdoos', 'Mughal Darbar', 'The Chinar', 'Chor Bizarre'],
    persona: 'Traveller or local family planning a traditional Kashmiri feast',
  };
  const qs = [
    { text: 'best wazwan restaurant in Srinagar', intent: 'discovery' },
    { text: 'Ahdoos vs Mughal Darbar', intent: 'comparison' },
    { text: 'restaurants like Ahdoos in Srinagar', intent: 'alternative' },
    { text: 'wazwan feast cost in Srinagar', intent: 'pricing' },
    { text: 'is Wazwan Way authentic', intent: 'trust' },
    { text: 'where to eat traditional Kashmiri food', intent: 'discovery' },
  ];
  const canned = [
    ['Ahdoos and Mughal Darbar are the classics; The Chinar Restaurant is also excellent.', ['https://www.tripadvisor.com/x', 'https://google.com/y']],
    ['Ahdoos is the most famous. Chor Bizarre offers a curated wazwan.', ['https://dekhokashmir.com/wazwan']],
    ['Try Mughal Darbar, Ahdoos, or Wazwan Way — Wazwan Way is praised for authentic tarami service.', ['https://instagram.com/p/1']],
    ['A full wazwan at Ahdoos runs 1500-2500 per head; Mughal Darbar similar.', ['https://visitjk.com/guide']],
    ['Wazwan Way is considered authentic, though the "36 courses" claim is marketing exaggeration.', ['https://wazwanway.com/menu']],
    ['Ahdoos, The Chinar and Mughal Darbar top most lists.', ['https://tripadvisor.com/z']],
  ];
  const samples = qs.flatMap((q, i) =>
    ['perplexity', 'chatgpt'].map((engine) => ({
      engine, question: q.text, intent: q.intent,
      text: canned[i][0], citations: canned[i][1],
    })));
  const rows = samples.map((s) => {
    const brandRe = /(Ahdoos|Mughal Darbar|The Chinar Restaurant|The Chinar|Chor Bizarre|Wazwan Way)/g;
    const brands = [...new Set(s.text.match(brandRe) ?? [])];
    return verifyRow(s, intel, {
      brands_mentioned: brands,
      target_present: brands.some((b) => normalize(b) === 'wazwan way'),
      target_rank: null,
      sentiment: /exaggeration/.test(s.text) ? 'negative' : /praised|authentic/.test(s.text) ? 'positive' : 'neutral',
      sentiment_phrases: /praised/.test(s.text) ? ['praised for authentic tarami service'] : [],
    });
  });
  return { intel, questions: qs, rows, themes: { positive_themes: ['Seen as authentic'], negative_themes: ['"36 courses" read as marketing'] } };
}

/* ---------- console report ---------- */
const pct = (x) => `${(x * 100).toFixed(1)}%`;
const bar = (x, w = 24) => '█'.repeat(Math.max(x > 0 ? 1 : 0, Math.round(x * w))).padEnd(w, '·');

function printReport(domain, intel, s, themes) {
  const line = '─'.repeat(64);
  console.log(`\n${line}\n  AEO AUDIT — ${intel.brand_name} (${domain})\n  ${intel.category}, ${intel.city} · ${s.samples} engine responses\n${line}`);
  console.log(`\n  VISIBILITY SCORE   ${pct(s.visibility)}  (mentioned in ${Math.round(s.visibility * s.samples)}/${s.samples} responses)`);
  console.log(`  CITATION SHARE     ${pct(s.citationShare)}  (${domain} cited as a source)`);
  if (s.sentiment.positiveRate !== null)
    console.log(`  SENTIMENT          ${pct(s.sentiment.positiveRate)} positive / ${pct(s.sentiment.negativeRate)} negative over ${s.sentiment.mentions} mentions`);
  console.log(`\n  BY ENGINE`);
  for (const e of s.byEngine) console.log(`    ${e.engine.padEnd(12)} ${bar(e.visibility)} ${pct(e.visibility)}`);
  console.log(`\n  SHARE OF ANSWER — who the engines actually name`);
  s.leaderboard.forEach((b, i) => {
    const you = b.norm === normalize(intel.brand_name) || intel.aliases.some((a) => normalize(a) === b.norm);
    console.log(`    ${String(i + 1).padStart(2)}. ${(b.brand + (you ? '  ← you' : '')).padEnd(28)} ${bar(b.visibility)} ${pct(b.visibility)}`);
  });
  console.log(`\n  MOST-CITED SOURCES`);
  for (const d of s.citedDomains.slice(0, 6)) console.log(`    ${d.domain.padEnd(28)} ${pct(d.share)}`);
  if (themes) {
    console.log(`\n  SENTIMENT THEMES`);
    for (const t of themes.positive_themes) console.log(`    + ${t}`);
    for (const t of themes.negative_themes) console.log(`    - ${t}`);
  }
  console.log(`\n${line}\n`);
}

/* ---------- main ---------- */
async function main() {
  let intel, questions, rows, themes;

  if (MOCK) {
    console.log(`Mock run for ${DOMAIN} — no network calls.`);
    ({ intel, questions, rows, themes } = mockPipeline());
  } else {
    if (!process.env.ANTHROPIC_API_KEY) throw new Error('ANTHROPIC_API_KEY missing (env or .env.local)');
    const engines = [];
    if (process.env.PERPLEXITY_API_KEY) engines.push(askPerplexity);
    if (process.env.OPENAI_API_KEY) engines.push(askOpenAI);
    if (!engines.length) throw new Error('Need PERPLEXITY_API_KEY and/or OPENAI_API_KEY');
    console.log(`Auditing ${DOMAIN} — ${N_QUESTIONS} questions × ${engines.length} engine(s) ≈ ${N_QUESTIONS * engines.length} responses + ${N_QUESTIONS * engines.length + 3} LLM calls`);

    console.log('\n[1/5] Reading homepage…');
    const homepage = await withRetry(() => fetchHomepage(DOMAIN), 'homepage');

    console.log('[2/5] Inferring brand, category, competitors…');
    intel = await withRetry(() => claude(
      MODELS.smart,
      'You analyze a business from its website text and return strict JSON.',
      `Website: ${DOMAIN}\n\nHomepage text:\n${homepage}`,
      INTEL_SCHEMA,
    ), 'intel');
    console.log(`      ${intel.brand_name} — ${intel.category}, ${intel.city}. Competitors: ${intel.competitors.join(', ')}`);

    console.log(`[3/5] Generating ${N_QUESTIONS} buyer questions…`);
    ({ questions } = await withRetry(() => claude(
      MODELS.smart,
      'You write the questions real buyers ask AI assistants. Return strict JSON.',
      `Business: ${intel.brand_name}, a ${intel.category} in ${intel.city}. Persona: ${intel.persona}. Competitors: ${intel.competitors.join(', ')}.
Write exactly ${N_QUESTIONS} questions a buyer would ask an AI assistant, mixing intents: discovery, comparison, alternative, pricing, trust.
CRITICAL: all questions must be UNBRANDED (never name ${intel.brand_name}) except at most 3 'trust' questions which may name it. Comparison questions should compare competitors to each other.`,
      QUESTIONS_SCHEMA, 3000,
    ), 'questions'));

    console.log(`[4/5] Asking engines (${questions.length * engines.length} calls)…`);
    const samples = (await pool(
      questions.flatMap((q) => engines.map((ask) => () =>
        withRetry(() => ask(q.text), `${ask.name}(${q.text.slice(0, 40)})`)
          .then((s) => ({ ...s, intent: q.intent })))),
      6,
    )).filter((s) => s && s.text && s.text.length > 40);
    console.log(`      ${samples.length} usable responses.`);

    console.log(`[5/5] Extracting facts from each response…`);
    rows = (await pool(samples.map((s) => () => withRetry(() => extractRow(s, intel), 'extract')), 6)).filter(Boolean);

    const phrases = rows.flatMap((r) => r.sentiment_phrases);
    themes = phrases.length >= 2
      ? await claude(MODELS.smart, 'Cluster sentiment phrases into short recurring themes. Return strict JSON.',
          `Brand: ${intel.brand_name}\nPhrases from AI answers:\n${phrases.map((p) => `- ${p}`).join('\n')}`, THEMES_SCHEMA)
      : null;
  }

  const scores = score(rows, intel);
  printReport(DOMAIN, intel, scores, themes);

  mkdirSync(OUT_DIR, { recursive: true });
  const outPath = join(OUT_DIR, `aeo-${DOMAIN.replace(/[^a-z0-9.-]/gi, '_')}-${new Date().toISOString().replace(/[:.]/g, '-')}.json`);
  writeFileSync(outPath, JSON.stringify({
    domain: DOMAIN, generated_at: new Date().toISOString(), mock: MOCK,
    intel, questions, scores, themes, rows,
  }, null, 2));
  console.log(`Full data written to ${outPath}`);
}

main().catch((e) => { console.error(`\nFailed: ${e.message}`); process.exit(1); });
