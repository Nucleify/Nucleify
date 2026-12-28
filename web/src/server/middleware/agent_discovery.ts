import {
  defineEventHandler,
  getRequestHeader,
  getRequestURL,
  setResponseHeader,
  setResponseHeaders,
} from 'h3'

import {
  AGENT_FRONTMATTER,
  LINK_HEADER,
  PAGE_MARKDOWN,
} from '../agent_discovery/constants/agent_discovery'
import { normalizeMarkdownPath } from '../agent_discovery/normalize_markdown_path'

export default defineEventHandler((event) => {
  const path = getRequestURL(event).pathname.replace(/\/+$/, '') || '/'

  // Skip internal Nuxt/API/asset routes
  if (
    path.startsWith('/_nuxt') ||
    path.startsWith('/api/') ||
    path.startsWith('/.well-known/')
  ) {
    return
  }

  // Always attach RFC 8288 Link headers on page routes
  setResponseHeader(event, 'Link', LINK_HEADER)

  // Markdown Negotiation (Accept: text/markdown)
  const accept = getRequestHeader(event, 'accept') || ''
  const canonicalPath = normalizeMarkdownPath(path)
  if (accept.includes('text/markdown') && PAGE_MARKDOWN[canonicalPath]) {
    const body = `${AGENT_FRONTMATTER}\n\n${PAGE_MARKDOWN[canonicalPath]}`
    const approxTokens = Math.ceil(body.length / 4)

    setResponseHeaders(event, {
      'Content-Type': 'text/markdown; charset=utf-8',
      'x-markdown-tokens': String(approxTokens),
      Vary: 'Accept',
    })

    return body
  }
})
