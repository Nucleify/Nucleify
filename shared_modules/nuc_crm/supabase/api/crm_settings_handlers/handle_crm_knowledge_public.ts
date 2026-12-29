import { getQuery } from 'h3'

import type { ApiContext, ApiHandlerResult } from 'nuc_api'
import { useApiStatus } from 'nuc_api'

import { bearerToken } from './bearer_token'
import { safeEqual } from './safe_equal'
import { readCrmEnv, readCrmSetting } from '../crm_context'

import { CRM_SETTINGS_KEYS } from '../../../constants/crm'
import {
  filterKnowledgeArticles,
  knowledgeToMarkdown,
  parseKnowledgeBase,
} from '../../../utils/knowledge_base'

/**
 * `GET /api/crm-knowledge` for external tools, authorised by
 * `Authorization: Bearer $NUXT_KNOWLEDGE_API_TOKEN`. Query: `folder`, `q`, `format=markdown`.
 */
export async function handleCrmKnowledgePublic(
  ctx: ApiContext
): Promise<ApiHandlerResult> {
  if (ctx.segments[0] !== 'crm-knowledge' || ctx.segments.length !== 1) {
    return useApiStatus()
  }
  if (ctx.method !== 'GET')
    return useApiStatus({
      kind: 'error',
      status: 405,
      error: 'Method not allowed',
    })
  const expected = readCrmEnv(ctx).knowledgeApiToken
  if (!expected)
    return useApiStatus({
      kind: 'error',
      status: 503,
      error: 'Knowledge API is not configured.',
    })
  if (!safeEqual(bearerToken(ctx), expected)) {
    return useApiStatus({
      kind: 'error',
      status: 401,
      error: 'Invalid knowledge API token.',
    })
  }
  const raw = await readCrmSetting(ctx.supabase, CRM_SETTINGS_KEYS.knowledge)
  const base = parseKnowledgeBase(raw)
  const query = getQuery(ctx.event)
  const folder = typeof query.folder === 'string' ? query.folder : ''
  const folderId =
    base.folders.find((f) => f.id === folder || f.name === folder)?.id ??
    (folder ? '__none__' : '')
  const articles = filterKnowledgeArticles(base, {
    folderId: folderId || undefined,
    query: typeof query.q === 'string' ? query.q : '',
  })
  if (query.format === 'markdown') {
    return useApiStatus({
      kind: 'body',
      body: { data: { markdown: knowledgeToMarkdown(base, articles) } },
    })
  }
  return useApiStatus({
    kind: 'body',
    body: { data: { folders: base.folders, articles } },
  })
}
