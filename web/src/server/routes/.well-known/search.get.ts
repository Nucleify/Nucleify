import { defineEventHandler, getQuery, setResponseHeaders } from 'h3'

interface SearchEntry {
  title: string
  url: string
  summary: string
  keywords: string[]
}

const SITE_INDEX: SearchEntry[] = [
  {
    title: 'Nucleify - Automated Frontend Framework Migration',
    url: 'https://nucleify.io/',
    summary:
      'Move an existing app between Vue, React, Nuxt, Next.js, Astro, Svelte, and Solid with a deterministic AST compiler - as-is, without a manual rewrite.',
    keywords: [
      'home',
      'migrate',
      'migration',
      'vue',
      'react',
      'nuxt',
      'next',
      'nextjs',
      'astro',
      'svelte',
      'solid',
      'compiler',
      'about',
    ],
  },
  {
    title: 'Product Teams - Migrate Your App Without Stopping the Roadmap',
    url: 'https://nucleify.io/product-teams',
    summary:
      'For SaaS and product teams stuck on Vue 2, legacy React, or an unwanted framework. Keep shipping features while Nucleify converts the codebase.',
    keywords: ['product', 'teams', 'saas', 'vue 2', 'legacy', 'roadmap'],
  },
  {
    title: 'Agencies - Take On Client Migrations Without Tying Up Seniors',
    url: 'https://nucleify.io/agencies',
    summary:
      'White-label or partner frontend framework migrations for software agencies. You keep the client relationship; Nucleify handles deterministic conversion.',
    keywords: ['agencies', 'agency', 'clients', 'partner', 'white-label'],
  },
  {
    title: 'How It Works - 4-Step Deterministic Migration Process',
    url: 'https://nucleify.io/how-it-works',
    summary:
      'Indicative quote (no code needed), NDA and minimal read-only access, deterministic AST conversion and checks, and clean handover with zero Nucleify dependency.',
    keywords: ['how', 'works', 'process', 'steps', 'nda', 'handover', 'ast'],
  },
  {
    title: 'Pricing - S, M, L, XL Migration Tiers',
    url: 'https://nucleify.io/pricing',
    summary:
      'Transparent component-based migration tiers (S, M, L, XL) with written acceptance criteria, smoke checks, and your existing test suite run before handover.',
    keywords: ['pricing', 'price', 'cost', 'tiers', 'quote', 'budget'],
  },
  {
    title: 'FAQ - Frontend Framework Migration Questions',
    url: 'https://nucleify.io/faq',
    summary:
      'Answers on supported frameworks, Vue 2 to Vue 3/React, Nuxt to Next.js, security, NDA, code ownership, and zero runtime lock-in.',
    keywords: ['faq', 'questions', 'security', 'ownership', 'lock-in'],
  },
  {
    title: 'Get an Indicative Quote',
    url: 'https://nucleify.io/quote',
    summary:
      '4 questions, no code required. Receive an indicative price range within one business day.',
    keywords: ['quote', 'estimate', 'form', 'inquiry'],
  },
  {
    title: 'Agency Partners',
    url: 'https://nucleify.io/partners',
    summary:
      'Partner with Nucleify to deliver faster frontend migrations for your agency clients.',
    keywords: ['partners', 'partnership', 'agency'],
  },
  {
    title: 'Contact Nucleify',
    url: 'https://nucleify.io/contact',
    summary:
      'Reach the Nucleify team for migration questions, enterprise scope, or technical inquiries.',
    keywords: ['contact', 'email', 'support', 'talk'],
  },
  {
    title: 'Nucleify CLI & Docs (llms.txt)',
    url: 'https://nucleify.io/llms.txt',
    summary:
      'Self-serve @nucleify/cli with interactive nuc emit shell and full AI-readable documentation summary.',
    keywords: ['cli', 'docs', 'llms', 'npm', 'emit', 'developer'],
  },
]

const AGENT_FRONTMATTER = `---
agent:
  endpoint: https://nucleify.io/.well-known/search?q={query}
  method: GET
  instructions: Send GET requests with a URL-encoded q parameter to search Nucleify pages and documentation as Markdown.
  documentation: https://nucleify.io/llms.txt
---`

export default defineEventHandler((event) => {
  const query = getQuery(event)
  const rawQ = typeof query.q === 'string' ? query.q.trim() : ''
  const terms = rawQ
    .toLowerCase()
    .split(/\s+/)
    .filter((t) => t.length > 0)

  const scored = SITE_INDEX.map((entry) => {
    if (terms.length === 0) return { entry, score: 1 }
    const haystack =
      `${entry.title} ${entry.summary} ${entry.keywords.join(' ')}`.toLowerCase()
    const score = terms.reduce(
      (acc, term) => acc + (haystack.includes(term) ? 1 : 0),
      0
    )
    return { entry, score }
  })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score)

  const matches =
    scored.length > 0 ? scored.map((s) => s.entry) : SITE_INDEX.slice(0, 5)
  const heading = rawQ
    ? `# Search results for: ${rawQ}`
    : '# Search results for: nucleify'

  const body = [
    AGENT_FRONTMATTER,
    '',
    heading,
    '',
    ...matches.flatMap((m) => [`## [${m.title}](${m.url})`, m.summary, '']),
  ].join('\n')

  const approxTokens = Math.ceil(body.length / 4)

  setResponseHeaders(event, {
    'Content-Type': 'text/markdown; charset=utf-8',
    'Accept-Query': 'q',
    'x-markdown-tokens': String(approxTokens),
    'Access-Control-Allow-Origin': '*',
    'Cache-Control': 'public, max-age=300',
  })

  return body
})
