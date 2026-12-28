import { docsOnThisPageLabel } from '../../../lib/constants/docs_ui'
import type { DocsTocProps } from '../types'
import { flattenHeadings } from './flatten_headings'

export function buildDocsToc({ headings, lang }: DocsTocProps) {
  const onThisPage = docsOnThisPageLabel(lang)
  const flatHeadings = flattenHeadings(headings)

  return { onThisPage, flatHeadings }
}
