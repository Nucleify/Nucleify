import { permissionsState } from './state'

export function clearUserPermissionsCache(userId?: string): void {
  if (userId) {
    permissionsState.cache.delete(userId)
    return
  }
  permissionsState.cache.clear()
  permissionsState.bootstrapEmpty = null
}
