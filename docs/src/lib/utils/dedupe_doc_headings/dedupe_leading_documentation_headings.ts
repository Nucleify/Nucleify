import { headingsDuplicate } from './headings_duplicate'
import { stripHeadingInner } from './strip_heading_inner'

export function dedupeLeadingDocumentationHeadings(html: string): string {
  let s = html
  const maxPasses = 24

  for (let pass = 0; pass < maxPasses; pass++) {
    const trimmed = s.trimStart()
    const wsPrefixLen = s.length - trimmed.length
    const leadBlock =
      /^(?:(?:<p>\s*<\/p>\s*)|(?:<p>\s*&nbsp;\s*<\/p>\s*)|\s+)*/i.exec(
        trimmed
      )?.[0] ?? ''
    const from = wsPrefixLen + leadBlock.length
    const tail = s.slice(from)
    const m = tail.match(
      /^(<h([12])[^>]*>[\s\S]*?<\/h\2>)(\s*)(<h([12])[^>]*>[\s\S]*?<\/h\5>)/i
    )
    if (!m) break

    const firstHeading = m[1]
    const between = m[3]
    const secondHeading = m[4]

    const inner1 = stripHeadingInner(firstHeading)
    const inner2 = stripHeadingInner(secondHeading)
    if (!headingsDuplicate(inner1, inner2)) break

    s =
      s.slice(0, from + firstHeading.length + between.length) +
      tail.slice(m[0].length)
  }

  return s
}
