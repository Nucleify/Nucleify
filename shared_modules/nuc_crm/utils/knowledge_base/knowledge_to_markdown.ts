import type {
  NucCrmKnowledgeArticleInterface,
  NucCrmKnowledgeBaseInterface,
} from '../../types/crm'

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
