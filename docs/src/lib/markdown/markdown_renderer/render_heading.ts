import type { RendererThis, Tokens } from 'marked'

import { slugify } from '../../utils/slugify'
import { plainTextFromInlineTokens } from './plain_text_from_inline_tokens'
import { headingSlugCount } from './state'

export function renderHeading(this: RendererThis, token: Tokens.Heading) {
  const level = token.depth
  const innerHtml = this.parser.parseInline(token.tokens)
  const plainText = plainTextFromInlineTokens(token.tokens)
  const base = slugify(plainText)
  const n = headingSlugCount.get(base) ?? 0
  headingSlugCount.set(base, n + 1)
  const id = n === 0 ? base : `${base}-${n}`
  const tag = `h${level}`
  return `<${tag} id="${id}">${innerHtml}</${tag}>`
}
