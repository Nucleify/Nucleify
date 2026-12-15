import {
  defineEventHandler,
  getRequestHeader,
  getRequestURL,
  setResponseHeader,
  setResponseHeaders,
} from 'h3'

const LINK_HEADER = [
  '</.well-known/api-catalog>; rel="api-catalog"',
  '</.well-known/ai-catalog.json>; rel="ai-catalog"',
  '</openapi.json>; rel="service-desc"',
  '<https://docs.nucleify.io>; rel="service-doc"',
  '</llms.txt>; rel="describedby"',
].join(', ')

const AGENT_FRONTMATTER = `---
agent:
  endpoint: https://nucleify.io/.well-known/search?q={query}
  method: GET
  instructions: Send GET requests with a URL-encoded q parameter to search Nucleify pages and documentation as Markdown.
  documentation: https://nucleify.io/llms.txt
---`

const PAGE_MARKDOWN: Record<string, string> = {
  '/': `# Nucleify - Keep the product. Migrate the framework.

Nucleify moves an existing frontend application between **Vue (2/3), React, Nuxt, Next.js, Astro, Svelte, and Solid** with a deterministic AST compiler - as-is, without a manual rewrite.

## Two ways to use Nucleify
- **Product teams** ([/product-teams](https://nucleify.io/product-teams)): Move off a framework you don't want to grow on while your team stays on the roadmap.
- **Agencies** ([/agencies](https://nucleify.io/agencies)): Deliver client framework migrations without tying up your senior engineers.
- **Developers / CLI** ([cli.nucleify.io](https://cli.nucleify.io)): Run \`npx @nucleify/cli emit\` for the interactive Cloud AST Compiler Shell.

## Key Links
- [How it works](https://nucleify.io/how-it-works)
- [Pricing](https://nucleify.io/pricing)
- [FAQ](https://nucleify.io/faq)
- [Get an indicative quote](https://nucleify.io/quote)
- [Contact](https://nucleify.io/contact)
- [LLMs.txt](https://nucleify.io/llms.txt)
`,
  '/product-teams': `# Nucleify for Product Teams

Migrate your existing Vue, React, Nuxt, Next.js, Astro, Svelte, or Solid codebase without pausing your product roadmap.

- Deterministic AST conversion - preserves UI, routes, and business logic as-is.
- Smoke checks on install, start, and main routes + your existing tests run before handover.
- Full code ownership with zero Nucleify runtime dependency.

Get an indicative quote at [https://nucleify.io/quote](https://nucleify.io/quote).
`,
  '/agencies': `# Nucleify for Agencies

Take on client framework migration projects without tying up your senior engineers on repetitive conversion work.

- Client relationship stays yours.
- Predictable S–XL scope and written acceptance criteria.
- Clean, idiomatic target-framework code ready for your team to maintain.

Partner with us at [https://nucleify.io/partners](https://nucleify.io/partners).
`,
  '/how-it-works': `# How Nucleify Works

1. **Indicative quote**: Share 4 things (framework & version, size, libraries, tests). Receive a price range within 1 business day - no code needed.
2. **NDA and minimal access**: Sign the NDA and provide read-only, time-limited access or a secret-free snapshot.
3. **Conversion and checks**: We convert the app with our deterministic AST compiler, build it in the target framework, and run main routes and your tests.
4. **Handover**: Review, sign off, and take full ownership with zero dependency on Nucleify.
`,
  '/pricing': `# Nucleify Pricing

Component-based migration tiers (**S, M, L, XL**) tailored to your codebase size:

- **Included**: Conversion of the app as-is, structure clean-up, smoke check (install, start, main routes), your tests run before handover, handover with no Nucleify dependency.
- **Not included**: UI redesign, backend/API/infrastructure work, long-term maintenance, a second target framework or second app.

Request an indicative quote at [https://nucleify.io/quote](https://nucleify.io/quote).
`,
  '/faq': `# Nucleify FAQ

- **Supported frameworks**: Vue 2, Vue 3, React, Nuxt, Next.js, Astro, Svelte, Solid.
- **No pre-refactoring**: Existing apps are migrated as-is; no \`*.nuc.tsx\` or \`shared_modules\` required.
- **Ownership**: Handed-over code has zero dependency on Nucleify; we delete our copies per contract.
- **More details**: See [https://docs.nucleify.io/en/docs/getting-started/migrate-faq](https://docs.nucleify.io/en/docs/getting-started/migrate-faq).
`,
  '/quote': `# Get an Indicative Quote

Share your source framework, target framework, approximate component count, and work email at [https://nucleify.io/quote](https://nucleify.io/quote) - or submit via \`POST https://nucleify.io/api/inquiry\`. We reply within one business day.
`,
  '/partners': `# Nucleify Agency Partners

Apply to become a Nucleify agency partner at [https://nucleify.io/partners](https://nucleify.io/partners) or via \`POST https://nucleify.io/api/inquiry\`.
`,
  '/contact': `# Contact Nucleify

Reach us at [https://nucleify.io/contact](https://nucleify.io/contact) or via \`POST https://nucleify.io/api/inquiry\`.
`,
}

function normalizeMarkdownPath(rawPath: string): string {
  const trimmed = rawPath.replace(/\/+$/, '') || '/'
  const withoutLocale = trimmed.replace(/^\/(en|pl|vn)(?=\/|$)/, '') || '/'
  return withoutLocale === '/home' ? '/' : withoutLocale
}

export default defineEventHandler((event) => {
  const path = getRequestURL(event).pathname.replace(/\/+$/, '') || '/'

  // Skip internal Nuxt/API/asset routes
  if (
    path.startsWith('/_nuxt') ||
    path.startsWith('/api/') ||
    path.startsWith('/.well-known/')
  ) {
    return
  }

  // Always attach RFC 8288 Link headers on page routes
  setResponseHeader(event, 'Link', LINK_HEADER)

  // Markdown Negotiation (Accept: text/markdown)
  const accept = getRequestHeader(event, 'accept') || ''
  const canonicalPath = normalizeMarkdownPath(path)
  if (accept.includes('text/markdown') && PAGE_MARKDOWN[canonicalPath]) {
    const body = `${AGENT_FRONTMATTER}\n\n${PAGE_MARKDOWN[canonicalPath]}`
    const approxTokens = Math.ceil(body.length / 4)

    setResponseHeaders(event, {
      'Content-Type': 'text/markdown; charset=utf-8',
      'x-markdown-tokens': String(approxTokens),
      Vary: 'Accept',
    })

    return body
  }
})
