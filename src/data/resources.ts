/* ─────────────────────────────────────────────────────────────
   RESOURCES HUB — single data source for /resources.

   Two kinds of entries render in the hub:

   1. REAL posts from the `blog` content collection. They are NOT
      duplicated here — the page reads the collection and only looks
      up their hub category (CATEGORY_OF) so titles/dates/readTimes
      keep one source of truth. Adding an MDX/CMS post later means
      adding one line to CATEGORY_OF, nothing else.

   2. UPCOMING entries listed below with `slug: null`. They render as
      non-clickable "Coming soon" cards. Per the site's honesty rule,
      none of them may claim a result that doesn't exist yet — write
      them as what they will be, not as finished proof.
   ───────────────────────────────────────────────────────────── */

export type ResourceCategory =
  | 'Guide'
  | 'Research'
  | 'Case Study'
  | 'Template'
  | 'Tool'
  | 'News';

export interface Resource {
  title: string;
  description: string;
  category: ResourceCategory;
  readingTime: string;      // "6 min read" — or "" for upcoming entries
  image?: string | null;    // future real thumbnails; null → generative cover
  slug: string | null;      // /resources/<slug>/ — null renders as Coming soon
  featured?: boolean;
  date: string;             // ISO yyyy-mm-dd, used for ordering
}

/* Filter-pill order. 'All' is added by the UI. */
export const CATEGORIES: ResourceCategory[] = [
  'Guide',
  'Research',
  'Case Study',
  'Template',
  'Tool',
  'News',
];

/* Muted badge tints — premium, no brights; every value ≥4.5:1 on the
   soft tint chip it sits in and ≥3:1 as a graphical accent on ivory. */
export const CATEGORY_TINT: Record<ResourceCategory, string> = {
  Guide: '#4c6a92',        // slate blue
  Research: '#a5824c',     // warm gold
  'Case Study': '#3e8e5a', // sage green
  Template: '#6e6759',     // warm grey
  Tool: '#2b7f86',         // muted teal
  News: '#b0532f',         // terracotta
};

/* Hub category for each real collection post (keyed by slug). */
export const CATEGORY_OF: Record<string, ResourceCategory> = {
  'ai-search-invisible': 'Guide',
  'share-of-answer': 'Guide',
  'buying-windows': 'Guide',
  'churn-signals': 'Guide',
  'ai-churn-wave': 'Research',
  'cac-payback-18-months': 'Research',
  'ai-native-competitors': 'Research',
  'lean-by-design': 'Research',
};

/* The one featured resource (must be a real, readable post). */
export const FEATURED_SLUG = 'ai-search-invisible';

/* Upcoming entries — fill out the taxonomy the hub is growing into. */
export const UPCOMING: Resource[] = [
  {
    title: 'The AI Visibility Index',
    description:
      'Recurring research scoring how often AI engines name the leading brands in a category — methodology, movers, and what separates the cited from the invisible.',
    category: 'Research',
    readingTime: '',
    slug: null,
    date: '2026-08-20',
  },
  {
    title: 'AI Visibility Audit Checklist',
    description:
      'The pre-audit worksheet we run before any engagement: entity coverage, citation surface, crawlability, and the questions your category is asked.',
    category: 'Template',
    readingTime: '',
    slug: null,
    date: '2026-08-14',
  },
  {
    title: 'Schema Markup for AI Search',
    description:
      'Which structured data actually changes how engines understand a brand — Organization, Service, FAQ — and the markup that is wasted effort.',
    category: 'Guide',
    readingTime: '',
    slug: null,
    date: '2026-08-11',
  },
  {
    title: 'Entity SEO, explained',
    description:
      'Engines reconcile brands into entities, not keywords. How the reconciliation works, and how a brand becomes one coherent entity everywhere it appears.',
    category: 'Guide',
    readingTime: '',
    slug: null,
    date: '2026-08-06',
  },
  {
    title: 'AI Readiness Checklist',
    description:
      'A self-serve check on how prepared your site is for AI crawlers and answer engines — llms.txt, robots posture, render path, and citation surface.',
    category: 'Tool',
    readingTime: '',
    slug: null,
    date: '2026-08-04',
  },
  {
    title: 'Knowledge Graph Fundamentals',
    description:
      'Where engines get their facts about you, how the graph is assembled from your site and third-party sources, and how to correct it when it is wrong.',
    category: 'Guide',
    readingTime: '',
    slug: null,
    date: '2026-07-30',
  },
  {
    title: 'An AEO engagement, measured end to end',
    description:
      'A client case study published the way we score audits: baseline Share of Answer, the interventions, and the movement — with the full question set attached.',
    category: 'Case Study',
    readingTime: '',
    slug: null,
    date: '2026-09-02',
  },
  {
    title: 'ChatGPT Search: what the latest update changes',
    description:
      'Running notes on engine updates that matter for brand visibility — what changed, who it affects, and whether it warrants action.',
    category: 'News',
    readingTime: '',
    slug: null,
    date: '2026-08-01',
  },
];
