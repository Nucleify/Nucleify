import { defineNuxtPlugin } from 'nuxt/app'

interface WebMcpTool {
  name: string
  description: string
  inputSchema: Record<string, unknown>
  execute: (input: Record<string, unknown>) => Promise<string>
}

interface ModelContextLike {
  registerTool?: (tool: WebMcpTool) => void
}

const SUPPORTED_FRAMEWORKS = [
  'Vue',
  'React',
  'Nuxt',
  'Next',
  'Astro',
  'Svelte',
  'Solid',
] as const

export default defineNuxtPlugin(() => {
  const doc = document as Document & { modelContext?: ModelContextLike }
  const nav = navigator as Navigator & { modelContext?: ModelContextLike }
  const ctx = doc.modelContext ?? nav.modelContext

  if (!ctx || typeof ctx.registerTool !== 'function') {
    return
  }

  ctx.registerTool({
    name: 'get_supported_frameworks',
    description:
      'List all frontend frameworks supported by Nucleify deterministic compiler migrations and indicative pilot price ranges.',
    inputSchema: {
      type: 'object',
      properties: {},
      additionalProperties: false,
    },
    execute: async () =>
      JSON.stringify({
        frameworks: SUPPORTED_FRAMEWORKS,
        anyToAny: true,
        pilotRangesUsd: {
          S: '$5–8k',
          M: '$8–14k',
          L: '$14–20k',
          XL: '$20k+',
        },
        cli: '@nucleify/cli (nuc emit)',
      }),
  })

  ctx.registerTool({
    name: 'estimate_migration_quote',
    description:
      'Calculate an indicative Nucleify migration size (S, M, L, XL) and USD price range from framework pair and app complexity.',
    inputSchema: {
      type: 'object',
      properties: {
        from: {
          type: 'string',
          enum: [...SUPPORTED_FRAMEWORKS],
          description: 'Source framework of the existing application.',
        },
        to: {
          type: 'string',
          enum: [...SUPPORTED_FRAMEWORKS],
          description: 'Target framework to migrate to.',
        },
        apps: {
          type: 'string',
          enum: ['1 app', 'Web + admin', 'Monorepo / 3+ apps'],
          description: 'Number of applications in the repository.',
        },
        routes: {
          type: 'string',
          enum: ['Under 25', '25–100', '100+'],
          description: 'Approximate number of routes or views.',
        },
      },
      required: ['from', 'to'],
      additionalProperties: false,
    },
    execute: async (input) => {
      const from = String(input.from ?? 'Vue')
      const to = String(input.to ?? 'React')
      const apps = String(input.apps ?? '1 app')
      const routes = String(input.routes ?? '25–100')

      let size: 'S' | 'M' | 'L' | 'XL' = 'M'
      if (apps === 'Monorepo / 3+ apps') size = 'XL'
      else if (apps === 'Web + admin' || routes === '100+') size = 'L'
      else if (routes === 'Under 25') size = 'S'

      const ranges: Record<string, string> = {
        S: '$5–8k',
        M: '$8–14k',
        L: '$14–20k',
        XL: '$20k+',
      }

      return JSON.stringify({
        pair: `${from} → ${to}`,
        size,
        range: ranges[size],
        quoteUrl: `https://nucleify.io/quote?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}`,
      })
    },
  })

  ctx.registerTool({
    name: 'submit_migration_inquiry',
    description:
      'Submit a contact, quote, agency partnership, or referral inquiry to the Nucleify team.',
    inputSchema: {
      type: 'object',
      properties: {
        type: {
          type: 'string',
          enum: ['contact', 'quote', 'partner', 'referral'],
          description: 'Type of inquiry.',
        },
        email: {
          type: 'string',
          format: 'email',
          description: 'Work email address of the sender.',
        },
        name: {
          type: 'string',
          description: 'Full name of the sender.',
        },
        company: {
          type: 'string',
          description: 'Company or agency name.',
        },
        message: {
          type: 'string',
          description: 'Message or migration details.',
        },
        consent: {
          type: 'boolean',
          description:
            'Privacy policy consent (required for contact, quote, and partner).',
        },
      },
      required: ['type', 'email'],
      additionalProperties: false,
    },
    execute: async (input) => {
      const res = await $fetch('/api/inquiry', {
        method: 'POST',
        body: input,
      })
      return JSON.stringify(res)
    },
  })
})
