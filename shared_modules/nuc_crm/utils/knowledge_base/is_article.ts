import type { NucCrmKnowledgeArticleInterface } from '../../types/crm'

export function isArticle(
  value: unknown
): value is NucCrmKnowledgeArticleInterface {
  const v = value as Partial<NucCrmKnowledgeArticleInterface> | null
  return (
    Boolean(v) &&
    typeof v?.id === 'string' &&
    typeof v?.folderId === 'string' &&
    typeof v?.title === 'string' &&
    typeof v?.content === 'string'
  )
}
