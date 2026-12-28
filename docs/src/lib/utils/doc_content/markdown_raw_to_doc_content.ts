import { parseHeadings } from '../parse_headings'
import { parseMarkdown } from '../parse_markdown'
import { stripLeadingH1 } from './strip_leading_h1'
import type { DocContent } from './types'

export async function markdownRawToDocContent(raw: string): Promise<DocContent> {
  const html = stripLeadingH1(await parseMarkdown(raw))
  const headings = parseHeadings(html)
  return { html, headings }
}
