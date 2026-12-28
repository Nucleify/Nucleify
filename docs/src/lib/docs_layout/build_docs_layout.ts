import { docsNavAriaLabel, docsOnThisPageLabel } from '../constants/docs_ui'
import type { DocsLayoutProps } from './types'

export function buildDocsLayout({ title, lang, category, slug }: DocsLayoutProps) {
  const pageTitle = `${title} · Nucleify Docs`
  const navLabel = docsNavAriaLabel(lang)
  const tocLabel = docsOnThisPageLabel(lang)

  return { title, lang, category, slug, pageTitle, navLabel, tocLabel }
}
