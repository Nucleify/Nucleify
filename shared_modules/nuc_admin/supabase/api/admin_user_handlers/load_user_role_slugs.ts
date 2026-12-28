import type { ApiContext } from 'nuc_api'

export async function loadUserRoleSlugs(
  ctx: ApiContext,
  userIds: string[]
): Promise<Map<string, string[]>> {
  const map = new Map<string, string[]>()
  if (userIds.length === 0) return map
  const { data, error } = await ctx.supabase
    .from('user_roles')
    .select('user_id, roles(slug)')
    .in('user_id', userIds)
  if (error || !data) return map
  for (const row of data) {
    const uid = String(row.user_id)
    const nested = row.roles as { slug?: string } | { slug?: string }[] | null
    const slug = Array.isArray(nested) ? nested[0]?.slug : nested?.slug
    if (!slug) continue
    const list = map.get(uid) ?? []
    list.push(slug)
    map.set(uid, list)
  }
  return map
}
