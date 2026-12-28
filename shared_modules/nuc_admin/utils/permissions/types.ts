export type PermissionCheckResult =
  | { ok: true; bootstrap: boolean; permissions: string[] }
  | { ok: false; status: number; error: string }

export type ResolvedPermissions = {
  permissions: string[]
  roles: string[]
  bootstrap: boolean
}

export type PermissionsCacheEntry = {
  expiresAt: number
  value: ResolvedPermissions
}

export type BootstrapEmptyCacheEntry = {
  expiresAt: number
  empty: boolean
}

export type PermissionsState = {
  cache: Map<string, PermissionsCacheEntry>
  bootstrapEmpty: BootstrapEmptyCacheEntry | null
}
