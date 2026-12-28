import type { PermissionsCacheEntry, PermissionsState } from './types'

export const permissionsState: PermissionsState = {
  cache: new Map<string, PermissionsCacheEntry>(),
  bootstrapEmpty: null,
}
