import type { DocHeadingInterface } from '../../types/interfaces'
import { headingInnerToPlain } from './heading_inner_to_plain'
import { sanitizeHeadingHtml } from './sanitize_heading_html'

export function parseHeadings(html: string): DocHeadingInterface[] {
  const headingRegex = /<h([2-6])[^>]*id="([^"]*)"[^>]*>([\s\S]*?)<\/h\1>/gi
  const result: DocHeadingInterface[] = []
  const stack: DocHeadingInterface[] = []

  let match: RegExpExecArray | null
  while ((match = headingRegex.exec(html)) !== null) {
    const level = parseInt(match[1]!, 10)
    const id = match[2] || ''
    const rawHtml = match[3]?.trim() || ''
    const text = headingInnerToPlain(rawHtml)
    const headingHtml = sanitizeHeadingHtml(rawHtml)

    if (!id || !text) continue

    const headingObj: DocHeadingInterface = {
      id,
      text,
      html: headingHtml,
      level,
    }

    while (stack.length > 0 && stack[stack.length - 1]!.level >= level) {
      stack.pop()
    }

    if (stack.length === 0) {
      result.push(headingObj)
      stack.push(headingObj)
    } else {
      const parent = stack[stack.length - 1]!
      parent.children ??= []
      parent.children.push(headingObj)
      stack.push(headingObj)
    }
  }

  return result
}
