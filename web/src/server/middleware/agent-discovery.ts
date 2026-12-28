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
} from '../agent_discovery/constants/agent_discovery_legacy'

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
  if (accept.includes('text/markdown') && PAGE_MARKDOWN[path]) {
    const body = `${AGENT_FRONTMATTER}\n\n${PAGE_MARKDOWN[path]}`
    const approxTokens = Math.ceil(body.length / 4)

    setResponseHeaders(event, {
      'Content-Type': 'text/markdown; charset=utf-8',
      'x-markdown-tokens': String(approxTokens),
      Vary: 'Accept',
    })

    return body
  }
})
