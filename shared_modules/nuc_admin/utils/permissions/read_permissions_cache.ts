import { permissionsState } from './state'
import type { ResolvedPermissions } from './types'

export function readPermissionsCache(
  userId: string
): ResolvedPermissions | null {
  const hit = permissionsState.cache.get(userId)
  if (!hit) return null
  if (hit.expiresAt <= Date.now()) {
    permissionsState.cache.delete(userId)
    return null
  }
  return hit.value
}
