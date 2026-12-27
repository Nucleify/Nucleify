import { DEFAULT_REPLY_KNOWLEDGE } from './reply_knowledge'

import type {
  NucCrmKnowledgeArticleInterface,
  NucCrmKnowledgeBaseInterface,
  NucCrmKnowledgeFolderInterface,
} from '../types/crm'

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

function isFolder(value: unknown): value is NucCrmKnowledgeFolderInterface {
  const v = value as Partial<NucCrmKnowledgeFolderInterface> | null
  return Boolean(v) && typeof v?.id === 'string' && typeof v?.name === 'string'
}

function isArticle(value: unknown): value is NucCrmKnowledgeArticleInterface {
  const v = value as Partial<NucCrmKnowledgeArticleInterface> | null
  return (
    Boolean(v) &&
    typeof v?.id === 'string' &&
    typeof v?.folderId === 'string' &&
    typeof v?.title === 'string' &&
    typeof v?.content === 'string'
  )
}

/** Accepts the stored JSON shape; any other string is treated as a single legacy article. */
export function parseKnowledgeBase(raw: unknown): NucCrmKnowledgeBaseInterface {
  let value = raw
  if (typeof raw === 'string') {
    if (!raw.trim()) return createDefaultKnowledgeBase()
    try {
      value = JSON.parse(raw)
    } catch {
      return createDefaultKnowledgeBase(raw)
    }
  }
  const parsed = value as Partial<NucCrmKnowledgeBaseInterface> | null
  if (
    parsed &&
    parsed.version === 1 &&
    Array.isArray(parsed.folders) &&
    Array.isArray(parsed.articles)
  ) {
    return {
      version: 1,
      folders: parsed.folders.filter(isFolder),
      articles: parsed.articles.filter(isArticle).map((article) => ({
        ...article,
        tags: typeof article.tags === 'string' ? article.tags : '',
        updatedAt:
          typeof article.updatedAt === 'string' ? article.updatedAt : '',
      })),
    }
  }
  return createDefaultKnowledgeBase(typeof raw === 'string' ? raw : undefined)
}

export function filterKnowledgeArticles(
  base: NucCrmKnowledgeBaseInterface,
  filter: { folderId?: string; query?: string }
): NucCrmKnowledgeArticleInterface[] {
  const query = filter.query?.trim().toLowerCase() ?? ''
  return base.articles.filter((article) => {
    if (filter.folderId && article.folderId !== filter.folderId) return false
    if (!query) return true
    return [article.title, article.tags, article.content].some((value) =>
      value.toLowerCase().includes(query)
    )
  })
}

export function knowledgeToMarkdown(
  base: NucCrmKnowledgeBaseInterface,
  articles: NucCrmKnowledgeArticleInterface[] = base.articles
): string {
  const sections: string[] = []
  for (const folder of base.folders) {
    const inFolder = articles.filter((a) => a.folderId === folder.id)
    if (!inFolder.length) continue
    sections.push(`# ${folder.name}`)
    for (const article of inFolder) {
      const tags = article.tags ? `\n\nTags: ${article.tags}` : ''
      sections.push(`## ${article.title}${tags}\n\n${article.content.trim()}`)
    }
  }
  return `${sections.join('\n\n')}\n`
}
