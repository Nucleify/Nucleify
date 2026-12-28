import { docMarkdownNotFoundError } from './doc_markdown_not_found_error'
import { getDocMarkdownApiPath } from './get_doc_markdown_api_path'

export async function fetchDocMarkdownApi(
  lang: string,
  category: string,
  slug: string
): Promise<string> {
  const response = await fetch(getDocMarkdownApiPath(lang, category, slug))
  if (!response.ok) {
    throw new Error(docMarkdownNotFoundError(lang, category, slug))
  }
  return response.text()
}
