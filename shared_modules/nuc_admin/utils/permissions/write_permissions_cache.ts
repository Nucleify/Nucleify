import { PERMISSIONS_TTL_MS } from './constants'
import { permissionsState } from './state'
import type { ResolvedPermissions } from './types'

export function writePermissionsCache(
  userId: string,
  value: ResolvedPermissions
): void {
  permissionsState.cache.set(userId, {
    expiresAt: Date.now() + PERMISSIONS_TTL_MS,
    value,
  })
}
