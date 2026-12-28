import type { SupabaseClient } from '@supabase/supabase-js'

import { resolveUserPermissions } from './resolve_user_permissions'
import type { PermissionCheckResult } from './types'

import type { AdminPermissionSlug } from '../../constants/permissions'

export async function requirePermission(
  supabase: SupabaseClient,
  userId: string,
  slug: AdminPermissionSlug | string
): Promise<PermissionCheckResult> {
  try {
    const resolved = await resolveUserPermissions(supabase, userId)
    if (resolved.bootstrap || resolved.permissions.includes(slug)) {
      return {
        ok: true,
        bootstrap: resolved.bootstrap,
        permissions: resolved.permissions,
      }
    }
    return {
      ok: false,
      status: 403,
      error: `Missing permission: ${slug}`,
    }
  } catch (e) {
    return {
      ok: false,
      status: 500,
      error: e instanceof Error ? e.message : 'Permission check failed',
    }
  }
}
