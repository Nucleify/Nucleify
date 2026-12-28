import { marked } from 'marked'

import { createMarkdownRenderer } from './create_markdown_renderer'

marked.setOptions({
  renderer: createMarkdownRenderer(),
  gfm: true,
  breaks: false,
})

export { marked }
