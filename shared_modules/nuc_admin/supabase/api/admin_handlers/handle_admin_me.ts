import { resolveUserPermissions } from 'nuc_admin'
import type { ApiContext, ApiHandlerResult } from 'nuc_api'
import { useApiStatus } from 'nuc_api'

export async function handleAdminMe(
  ctx: ApiContext,
  userId: string
): Promise<ApiHandlerResult | null> {
  if (
    ctx.method !== 'GET' ||
    ctx.segments.length !== 2 ||
    ctx.segments[1] !== 'me'
  ) {
    return null
  }

  try {
    const resolved = await resolveUserPermissions(ctx.supabase, userId)
    const { data: userData } = await ctx.supabase.auth.admin.getUserById(userId)
    const { data: profile } = await ctx.supabase
      .from('user_profiles')
      .select('id, email, display_name, locale, status, preferences')
      .eq('id', userId)
      .maybeSingle()
    return useApiStatus({
      kind: 'body',
      body: {
        data: {
          id: userId,
          email: profile?.email ?? userData.user?.email ?? null,
          display_name: profile?.display_name ?? '',
          locale: profile?.locale ?? 'en',
          status: profile?.status ?? 'active',
          preferences:
            profile?.preferences && typeof profile.preferences === 'object'
              ? profile.preferences
              : {},
          permissions: resolved.permissions,
          roles: resolved.roles,
          bootstrap: resolved.bootstrap,
        },
      },
    })
  } catch (e) {
    return useApiStatus({
      kind: 'error',
      status: 500,
      error: e instanceof Error ? e.message : 'Failed to load me',
    })
  }
}
