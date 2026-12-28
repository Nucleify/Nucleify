(() => {
  const SUPPORTED_FRAMEWORKS = [
    'Vue',
    'React',
    'Nuxt',
    'Next',
    'Astro',
    'Svelte',
    'Solid',
  ]

  const tools = [
    {
      name: 'query_nucleify_docs',
      description:
        'Search Nucleify documentation pages and retrieve relevant Markdown links.',
      inputSchema: {
        type: 'object',
        properties: {
          query: {
            type: 'string',
            description:
              'Search query (e.g. "migrate Next.js", "nuc emit", "compiler")',
          },
        },
        required: ['query'],
        additionalProperties: false,
      },
      async execute(input) {
        const query = String((input && input.query) || '')
        const res = await fetch(
          `/.well-known/search?q=${encodeURIComponent(query)}`
        )
        return await res.text()
      },
    },
    {
      name: 'get_docs_llms_txt',
      description:
        'Fetch the Nucleify Docs llms.txt index for AI agents and LLMs.',
      inputSchema: {
        type: 'object',
        properties: {},
        additionalProperties: false,
      },
      async execute() {
        const res = await fetch('/llms.txt')
        return await res.text()
      },
    },
    {
      name: 'get_supported_frameworks',
      description:
        'List all frontend frameworks supported by Nucleify deterministic AST migrations.',
      inputSchema: {
        type: 'object',
        properties: {},
        additionalProperties: false,
      },
      async execute() {
        return JSON.stringify({
          frameworks: SUPPORTED_FRAMEWORKS,
          anyToAny: true,
          cli: '@nucleify/cli (nuc emit)',
          docs: 'https://docs.nucleify.io',
        })
      },
    },
  ]

  function registerWebMcp() {
    if (window.__nucDocsWebMcpRegistered) return
    const ctx =
      (typeof document !== 'undefined' && document.modelContext) ||
      (typeof navigator !== 'undefined' && navigator.modelContext)
    if (!ctx) return

    try {
      if (typeof ctx.registerTool === 'function') {
        for (const tool of tools) {
          ctx.registerTool(tool)
        }
        window.__nucDocsWebMcpRegistered = true
      } else if (typeof ctx.provideContext === 'function') {
        ctx.provideContext({ tools })
        window.__nucDocsWebMcpRegistered = true
      }
    } catch {
      // Ignore if browser rejects WebMCP registration
    }
  }

  registerWebMcp()
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', registerWebMcp, { once: true })
  }
  window.addEventListener('load', registerWebMcp, { once: true })
})()
