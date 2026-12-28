import { createClient, type SupabaseClient } from '@supabase/supabase-js'

import { handleAdminApi } from 'nuc_admin/supabase/api/handle'
import { handleCmsAdminApi } from 'nuc_cms/supabase/api/handle'
import { handlePublicCmsApi } from 'nuc_cms/supabase/api/public_cms_handlers'
import { handlePublicPagesApi } from 'nuc_cms/supabase/api/public_pages_handlers'
import { handleColorsApi } from 'nuc_colors/supabase/api/handle'
import { handleCrmApi } from 'nuc_crm/supabase/api/handle'
import { handleLanguagesApi } from 'nuc_languages/supabase/api/handle'

import type { ApiContext, ApiHandlerResult, Json } from '../../types/context'

export const supabaseApiGatewayHandlers = [
  handlePublicCmsApi,
  handlePublicPagesApi,
  handleCrmApi,
  handleCmsAdminApi,
  handleAdminApi,
  handleColorsApi,
  handleLanguagesApi,
] as const

export function parseApiSlug(slug: string | string[] | undefined): string[] {
  const raw = Array.isArray(slug) ? slug.join('/') : String(slug ?? '')
  return raw
    .split('/')
    .map((segment) => segment.trim())
    .filter(Boolean)
}

const defaultOk = (data: unknown, extra: Json = {}) => ({ data, ...extra })

export async function dispatchSupabaseApiGateway(
  ctx: ApiContext
): Promise<{ status: number; body: unknown }> {
  const ok = ctx.ok ?? defaultOk
  const gatewayCtx: ApiContext = { ...ctx, ok }
  const { segments } = gatewayCtx

  if (segments.length === 0) {
    return { status: 200, body: ok({ message: 'Supabase API gateway ready.' }) }
  }
  if (segments[0] === 'test') {
    return { status: 200, body: { message: 'Hello World' } }
  }

  for (const handler of supabaseApiGatewayHandlers) {
    const result: ApiHandlerResult = await handler(gatewayCtx)
    if (!result.handled) continue
    return { status: result.status ?? 200, body: result.body }
  }

  return { status: 404, body: { error: 'Not found' } }
}

type CachedServiceRoleClient = {
  supabaseUrl: string
  serviceRoleKey: string
  client: SupabaseClient
}

let cachedServiceRoleClient: CachedServiceRoleClient | null = null

/** Reuse one service-role client per process (JWKS cache + less setup). */
export function getServiceRoleSupabaseClient(
  supabaseUrl: string,
  serviceRoleKey: string
): SupabaseClient {
  if (
    cachedServiceRoleClient &&
    cachedServiceRoleClient.supabaseUrl === supabaseUrl &&
    cachedServiceRoleClient.serviceRoleKey === serviceRoleKey
  ) {
    return cachedServiceRoleClient.client
  }

  const client = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  })
  cachedServiceRoleClient = { supabaseUrl, serviceRoleKey, client }
  return client
}

export function createServiceRoleSupabaseClient(): SupabaseClient {
  const supabaseUrl = String(
    process.env.NEXT_PUBLIC_SUPABASE_URL ||
      process.env.SUPABASE_URL ||
      process.env.NUXT_PUBLIC_SUPABASE_URL ||
      ''
  )
  const serviceRoleKey = String(process.env.SUPABASE_SERVICE_ROLE_KEY || '')

  if (!supabaseUrl || !serviceRoleKey) {
    throw new Error(
      'Missing Supabase server config: SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are required.'
    )
  }

  return getServiceRoleSupabaseClient(supabaseUrl, serviceRoleKey)
}
