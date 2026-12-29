import { DEFAULT_REPLY_KNOWLEDGE } from '../reply_knowledge'

import type { NucCrmKnowledgeBaseInterface } from '../../types/crm'

export function createDefaultKnowledgeBase(
  legacyText?: string,
  now = new Date().toISOString()
): NucCrmKnowledgeBaseInterface {
  return {
    version: 1,
    folders: [
      { id: 'folder-company', name: 'Company & Offer' },
      { id: 'folder-pricing', name: 'Pricing & Scope' },
      { id: 'folder-objections', name: 'Objections & FAQ' },
      { id: 'folder-copy', name: 'Email & Copy Rules' },
    ],
    articles: [
      {
        id: 'art-overview',
        folderId: 'folder-company',
        title: 'Nucleify core positioning',
        tags: 'compiler, migration, frameworks',
        content: legacyText?.trim() || DEFAULT_REPLY_KNOWLEDGE,
        updatedAt: now,
      },
      {
        id: 'art-pricing-bands',
        folderId: 'folder-pricing',
        title: 'Indicative bands & pilot',
        tags: 'pricing, pilot, S, M, L, XL',
        content:
          'Typical indicative ranges:\n- Size S: $5k-$8k\n- Size M: $8k-$14k\n- Size L: $14k-$20k\n- Size XL: $20k+\n\nAlways offer a low-risk pilot on 1-2 representative routes before committing to full migration.',
        updatedAt: now,
      },
      {
        id: 'art-ai-vs-compiler',
        folderId: 'folder-objections',
        title: 'Compiler vs AI agents',
        tags: 'objection, deterministic, AST',
        content:
          'Nucleify uses a deterministic AST compiler pipeline rather than prompt-only AI rewriting. Every migrated component is verified against tests, types, and visual parity before handover.',
        updatedAt: now,
      },
      {
        id: 'art-copy-rules',
        folderId: 'folder-copy',
        title: 'Tone & formatting rules',
        tags: 'copy, tone, hyphen',
        content:
          '- Keep replies concise, direct, and engineering-focused.\n- Never use em-dash; use a plain hyphen (-).\n- Supported frameworks: Vue, React, Nuxt, Next, Astro, Svelte, Solid (never list Angular).\n- Always match the lead language (EN or PL).',
        updatedAt: now,
      },
    ],
  }
}
