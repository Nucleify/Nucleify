import type { Tokens } from 'marked'

import { escapeHtmlForCodeBlock } from './escape_html_for_code_block'
import { hljs } from './hljs'

export function renderCode(token: Tokens.Code) {
  let innerHtml: string
  let hasHighlighting = false

  if (token.lang && hljs.getLanguage(token.lang)) {
    try {
      innerHtml = hljs.highlight(token.text, { language: token.lang }).value
      hasHighlighting = true
    } catch {
      innerHtml = escapeHtmlForCodeBlock(token.text)
    }
  } else {
    innerHtml = escapeHtmlForCodeBlock(token.text)
  }

  const langClass = token.lang ? ` class="language-${token.lang}"` : ''
  const hljsClass = hasHighlighting ? ' hljs' : ''
  return `<pre><code${langClass}${hljsClass}>${innerHtml}</code></pre>`
}
