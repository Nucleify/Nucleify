import { DEFAULT_LANG } from '../../constants/languages'
import type { DocContent } from '../doc_content'
import { loadDocContentClient } from './load_doc_content_client'

export async function loadDocContent(
  category: string,
  slug: string,
  lang: string = DEFAULT_LANG
): Promise<DocContent> {
  return loadDocContentClient(category, slug, lang)
}
