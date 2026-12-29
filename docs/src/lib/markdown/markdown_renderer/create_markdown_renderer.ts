import { marked } from 'marked'

import { renderCode } from './render_code'
import { renderHeading } from './render_heading'

export function createMarkdownRenderer() {
  const renderer = new marked.Renderer()
  renderer.heading = renderHeading
  renderer.code = renderCode
  return renderer
}
