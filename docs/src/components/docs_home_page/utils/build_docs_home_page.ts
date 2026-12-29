import { DEFAULT_LANG } from '../../../lib/constants/languages'
import { DEFAULT_DOC_ROUTE, docHref } from '../../../lib/doc_paths'
import { shellCommands } from '../constants'

export function buildDocsHomePage() {
  const startHref = docHref(
    DEFAULT_DOC_ROUTE.lang,
    DEFAULT_DOC_ROUTE.category,
    DEFAULT_DOC_ROUTE.slug,
  )
  const installHref = docHref(DEFAULT_LANG, 'getting-started', 'installation')
  const migrateFaqHref = docHref(DEFAULT_LANG, 'getting-started', 'migrate-faq')

  const copyText = shellCommands.map((row) => row.cmd).join('\n')

  return { startHref, installHref, migrateFaqHref, copyText }
}
