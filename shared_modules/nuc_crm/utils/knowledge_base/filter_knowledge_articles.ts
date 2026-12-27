import type {
  NucCrmKnowledgeArticleInterface,
  NucCrmKnowledgeBaseInterface,
} from '../../types/crm'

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
