import { requirePermission } from 'nuc_admin'
import type { ApiContext, ApiHandlerResult } from 'nuc_api'
import { apiError } from 'nuc_api'

import type { CrmPermissionSlug } from './types'

/** Returns an error result when the user lacks `slug`, otherwise null. */
export async function crmGate(
  ctx: ApiContext,
  userId: string,
  slug: CrmPermissionSlug
): Promise<ApiHandlerResult | null> {
  const gate = await requirePermission(ctx.supabase, userId, slug)
  return gate.ok ? null : apiError(gate.status, gate.error)
}
