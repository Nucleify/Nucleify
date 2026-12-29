import { requirePermission } from 'nuc_admin'
import type { ApiContext, ApiHandlerResult } from 'nuc_api'
import { readJsonBody, useApiStatus } from 'nuc_api'

export async function handleAdminUserCreate(
  ctx: ApiContext,
  userId: string
): Promise<ApiHandlerResult | null> {
  if (
    ctx.method !== 'POST' ||
    ctx.segments.length !== 2 ||
    ctx.segments[1] !== 'users'
  ) {
    return null
  }

  const gate = await requirePermission(ctx.supabase, userId, 'users.write')
  if (!gate.ok)
    return useApiStatus({
      kind: 'error',
      status: gate.status,
      error: gate.error,
    })

  const body = await readJsonBody(ctx)
  const email = String(body.email ?? '')
    .trim()
    .toLowerCase()
  const password = String(body.password ?? '')
  const displayName = String(body.display_name ?? '').trim()
  const locale = String(body.locale ?? 'en').trim() || 'en'

  if (!email || !password) {
    return useApiStatus({
      kind: 'error',
      status: 400,
      error: 'email and password are required',
    })
  }
  if (password.length < 8) {
    return useApiStatus({
      kind: 'error',
      status: 400,
      error: 'password must be at least 8 characters',
    })
  }

  const { data: created, error: createError } =
    await ctx.supabase.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { display_name: displayName },
    })
  if (createError)
    return useApiStatus({
      kind: 'error',
      status: 400,
      error: createError.message,
    })
  const newId = created.user?.id
  if (!newId)
    return useApiStatus({
      kind: 'error',
      status: 500,
      error: 'User create returned no id',
    })

  const now = new Date().toISOString()
  const { data: profile, error: profileError } = await ctx.supabase
    .from('user_profiles')
    .upsert(
      {
        id: newId,
        email,
        display_name: displayName,
        locale,
        status: 'active',
        updated_at: now,
      },
      { onConflict: 'id' }
    )
    .select('id, email, display_name, locale, status, created_at, updated_at')
    .single()
  if (profileError)
    return useApiStatus({ kind: 'supabase', supabase: profileError })

  return useApiStatus({
    kind: 'body',
    body: { data: { ...profile, role_slugs: [] } },
    status: 201,
  })
}
