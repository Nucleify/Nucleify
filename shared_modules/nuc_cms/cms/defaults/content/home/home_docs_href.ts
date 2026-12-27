import { NUC_HOME_DOCS } from './constants'
import { docsPageHref } from './docs_page_href'

export function homeDocsHref(
  lang: string,
  page: keyof typeof NUC_HOME_DOCS
): string {
  return docsPageHref(lang, NUC_HOME_DOCS[page])
}
