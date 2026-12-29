import type { SupabaseClient } from '@supabase/supabase-js'

import { BOOTSTRAP_TTL_MS } from './constants'
import { isUserRolesTableEmpty } from './is_user_roles_table_empty'
import { nestedSlug } from './nested_slug'
import { readPermissionsCache } from './read_permissions_cache'
import { permissionsState } from './state'
import type { ResolvedPermissions } from './types'
import { writePermissionsCache } from './write_permissions_cache'

/**
 * Resolve permission slugs for a user.
 * First-run bootstrap: when `user_roles` is empty, every authenticated user
 * is treated as having full access so an owner can be assigned.
 */
export async function resolveUserPermissions(
  supabase: SupabaseClient,
  userId: string
): Promise<ResolvedPermissions> {
  const cached = readPermissionsCache(userId)
  if (cached) return cached

  const { data: userRoles, error: urError } = await supabase
    .from('user_roles')
    .select('role_id, roles(slug)')
    .eq('user_id', userId)
  if (urError) throw new Error(urError.message)

  const roleIds = (userRoles ?? []).map((row) => String(row.role_id))
  const roles = (userRoles ?? [])
    .map((row) =>
      nestedSlug(row.roles as { slug?: string } | { slug?: string }[] | null)
    )
    .filter((s): s is string => Boolean(s))

  if (roleIds.length === 0) {
    if (await isUserRolesTableEmpty(supabase)) {
      const { data: allPerms, error } = await supabase
        .from('permissions')
        .select('slug')
      if (error) throw new Error(error.message)
      const value: ResolvedPermissions = {
        permissions: (allPerms ?? []).map((p) => String(p.slug)),
        roles: [],
        bootstrap: true,
      }
      writePermissionsCache(userId, value)
      return value
    }
    const value: ResolvedPermissions = {
      permissions: [],
      roles: [],
      bootstrap: false,
    }
    writePermissionsCache(userId, value)
    return value
  }

  // Any assigned role means bootstrap is over.
  permissionsState.bootstrapEmpty = {
    expiresAt: Date.now() + BOOTSTRAP_TTL_MS,
    empty: false,
  }

  const { data: rp, error: rpError } = await supabase
    .from('role_permissions')
    .select('permission_id, permissions(slug)')
    .in('role_id', roleIds)
  if (rpError) throw new Error(rpError.message)

  const permissions = [
    ...new Set(
      (rp ?? [])
        .map((row) =>
          nestedSlug(
            row.permissions as { slug?: string } | { slug?: string }[] | null
          )
        )
        .filter((s): s is string => Boolean(s))
    ),
  ]

  const value: ResolvedPermissions = {
    permissions,
    roles,
    bootstrap: false,
  }
  writePermissionsCache(userId, value)
  return value
}
