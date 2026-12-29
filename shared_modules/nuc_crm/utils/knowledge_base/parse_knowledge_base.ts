import { createDefaultKnowledgeBase } from './create_default_knowledge_base'
import { isArticle } from './is_article'
import { isFolder } from './is_folder'

import type { NucCrmKnowledgeBaseInterface } from '../../types/crm'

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
