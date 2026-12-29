import { requirePermission } from 'nuc_admin'
import type { ApiContext, ApiHandlerResult } from 'nuc_api'
import { useApiStatus } from 'nuc_api'

import { countRows } from './count_rows'
import { dayKey } from './day_key'
import { lastNDayKeys } from './last_n_day_keys'

export async function handleAdminDashboard(
  ctx: ApiContext,
  userId: string
): Promise<ApiHandlerResult | null> {
  if (
    ctx.method !== 'GET' ||
    ctx.segments.length !== 2 ||
    ctx.segments[1] !== 'dashboard'
  ) {
    return null
  }
  const gate = await requirePermission(ctx.supabase, userId, 'cms.read')
  if (!gate.ok)
    return useApiStatus({
      kind: 'error',
      status: gate.status,
      error: gate.error,
    })

  const since14 = new Date()
  since14.setUTCDate(since14.getUTCDate() - 13)
  since14.setUTCHours(0, 0, 0, 0)
  const since7 = new Date()
  since7.setUTCDate(since7.getUTCDate() - 6)
  since7.setUTCHours(0, 0, 0, 0)
  const until14 = new Date()
  until14.setUTCDate(until14.getUTCDate() + 14)
  until14.setUTCHours(23, 59, 59, 999)
  const expectedLocales = ['en', 'pl', 'vn'] as const

  const [
    draftsRes,
    scheduledRes,
    calendarRes,
    contactRes,
    commentsRes,
    trashRes,
    mediaRes,
    mediaAltRes,
    recentActivityRes,
    myActivityRes,
    activityRes,
    localeDocsRes,
    redirectsRes,
    rolesRes,
    userRolesRes,
    draftCount,
    publishedCount,
    scheduledCount,
    trashCount,
    contactNewCount,
    commentsPendingCount,
    mediaCount,
  ] = await Promise.all([
    ctx.supabase
      .from('cms_documents')
      .select('id, title, slug, collection_slug, locale, status, updated_at')
      .eq('status', 'draft')
      .order('updated_at', { ascending: false })
      .limit(10),
    ctx.supabase
      .from('cms_documents')
      .select('id, title, slug, collection_slug, locale, published_at')
      .eq('status', 'scheduled')
      .order('published_at', { ascending: true })
      .limit(10),
    ctx.supabase
      .from('cms_documents')
      .select('id, title, slug, collection_slug, locale, published_at')
      .eq('status', 'scheduled')
      .gte('published_at', new Date().toISOString())
      .lte('published_at', until14.toISOString())
      .order('published_at', { ascending: true })
      .limit(40),
    ctx.supabase
      .from('cms_contact_submissions')
      .select('id, name, email, type, status, created_at')
      .eq('status', 'new')
      .order('created_at', { ascending: false })
      .limit(8),
    ctx.supabase
      .from('cms_comments')
      .select(
        'id, document_id, author_name, author_email, body, status, created_at'
      )
      .eq('status', 'pending')
      .order('created_at', { ascending: false })
      .limit(8),
    ctx.supabase
      .from('cms_documents')
      .select('id, title, slug, collection_slug, locale, updated_at')
      .eq('status', 'trash')
      .order('updated_at', { ascending: false })
      .limit(8),
    ctx.supabase
      .from('cms_media')
      .select('id, filename, mime, alt, created_at')
      .is('deleted_at', null)
      .order('created_at', { ascending: false })
      .limit(8),
    ctx.supabase
      .from('cms_media')
      .select('id, filename, mime, alt, created_at')
      .is('deleted_at', null)
      .or('alt.is.null,alt.eq.')
      .order('created_at', { ascending: false })
      .limit(12),
    ctx.supabase
      .from('cms_activity')
      .select('id, action, entity_type, entity_id, created_at')
      .order('created_at', { ascending: false })
      .limit(10),
    ctx.supabase
      .from('cms_activity')
      .select('id, action, entity_type, entity_id, created_at')
      .eq('actor_id', userId)
      .order('created_at', { ascending: false })
      .limit(12),
    ctx.supabase
      .from('cms_activity')
      .select('id, action, created_at')
      .gte('created_at', since14.toISOString())
      .order('created_at', { ascending: true })
      .limit(500),
    ctx.supabase
      .from('cms_documents')
      .select('id, title, slug, collection_slug, locale, status')
      .neq('status', 'trash')
      .limit(800),
    ctx.supabase
      .from('cms_redirects')
      .select('id, from_path, to_path, status_code, enabled')
      .eq('enabled', true)
      .limit(300),
    ctx.supabase.from('roles').select('id, slug, name').order('slug').limit(50),
    ctx.supabase.from('user_roles').select('user_id, role_id').limit(500),
    countRows(ctx, 'cms_documents', [{ column: 'status', value: 'draft' }]),
    countRows(ctx, 'cms_documents', [{ column: 'status', value: 'published' }]),
    countRows(ctx, 'cms_documents', [{ column: 'status', value: 'scheduled' }]),
    countRows(ctx, 'cms_documents', [{ column: 'status', value: 'trash' }]),
    countRows(ctx, 'cms_contact_submissions', [
      { column: 'status', value: 'new' },
    ]),
    countRows(ctx, 'cms_comments', [{ column: 'status', value: 'pending' }]),
    countRows(ctx, 'cms_media'),
  ])

  const dayKeys = lastNDayKeys(14)
  const byDay = Object.fromEntries(dayKeys.map((k) => [k, 0])) as Record<
    string,
    number
  >
  let activity7d = 0
  for (const row of activityRes.data ?? []) {
    const key = dayKey(String(row.created_at ?? ''))
    if (key && key in byDay) byDay[key] += 1
    if (row.created_at && new Date(String(row.created_at)) >= since7) {
      activity7d += 1
    }
  }

  const attention = [
    {
      id: 'inbox',
      label: 'New contact',
      count: contactNewCount,
      href: 'crm/contact',
    },
    {
      id: 'comments',
      label: 'Comments awaiting review',
      count: commentsPendingCount,
      href: 'collections/comments',
    },
    {
      id: 'scheduled',
      label: 'Queued to publish',
      count: scheduledCount,
      href: 'collections/pages',
    },
    {
      id: 'drafts',
      label: 'Open drafts',
      count: draftCount,
      href: 'collections/pages',
    },
  ].filter((row) => row.count > 0)

  const myEntityIds = [
    ...new Set(
      (myActivityRes.data ?? [])
        .map((row) => String(row.entity_id ?? ''))
        .filter(Boolean)
    ),
  ].slice(0, 20)
  const myDocsRes =
    myEntityIds.length > 0
      ? await ctx.supabase
          .from('cms_documents')
          .select(
            'id, title, slug, collection_slug, locale, status, updated_at'
          )
          .in('id', myEntityIds)
      : { data: [] as Record<string, unknown>[] }
  const myDocsById = new Map(
    (myDocsRes.data ?? []).map((row) => [String(row.id), row])
  )
  const myWork = (myActivityRes.data ?? [])
    .map((row) => {
      const doc = myDocsById.get(String(row.entity_id ?? ''))
      return {
        id: String(row.id),
        action: String(row.action ?? ''),
        entity_type: String(row.entity_type ?? ''),
        entity_id: row.entity_id ? String(row.entity_id) : null,
        created_at: row.created_at ? String(row.created_at) : undefined,
        title: doc
          ? String(doc.title || doc.slug || 'Untitled')
          : String(row.action ?? 'Action'),
        collection_slug: doc ? String(doc.collection_slug ?? '') : '',
        status: doc ? String(doc.status ?? '') : '',
      }
    })
    .slice(0, 10)

  const calendarByDay = new Map<
    string,
    {
      day: string
      items: {
        id: string
        title: string
        slug: string
        collection_slug: string
        locale: string
        published_at?: string
      }[]
    }
  >()
  for (const row of calendarRes.data ?? []) {
    const when = String(row.published_at ?? '')
    const day = dayKey(when)
    if (!day) continue
    const bucket = calendarByDay.get(day) ?? { day, items: [] }
    bucket.items.push({
      id: String(row.id),
      title: String(row.title || row.slug || 'Untitled'),
      slug: String(row.slug ?? ''),
      collection_slug: String(row.collection_slug ?? ''),
      locale: String(row.locale ?? 'en'),
      published_at: when || undefined,
    })
    calendarByDay.set(day, bucket)
  }
  const calendar = [...calendarByDay.values()].sort((a, b) =>
    a.day.localeCompare(b.day)
  )

  const localeGroups = new Map<string, Set<string>>()
  const publishedPaths = new Set<string>()
  for (const row of localeDocsRes.data ?? []) {
    const collection = String(row.collection_slug ?? '')
    const slug = String(row.slug ?? '')
    const locale = String(row.locale ?? 'en')
    const key = `${collection}::${slug}`
    const set = localeGroups.get(key) ?? new Set<string>()
    set.add(locale)
    localeGroups.set(key, set)
    if (String(row.status) === 'published') {
      publishedPaths.add(`/${locale}/${slug}`)
      publishedPaths.add(`/${slug}`)
    }
  }
  const missingLocales: {
    id: string
    title: string
    collection_slug: string
    slug: string
    missing: string[]
  }[] = []
  for (const [key, locales] of localeGroups) {
    const [collection_slug = '', slug = ''] = key.split('::')
    const missing = expectedLocales.filter((loc) => !locales.has(loc))
    if (!missing.length) continue
    const sample = (localeDocsRes.data ?? []).find(
      (row) =>
        String(row.collection_slug) === collection_slug &&
        String(row.slug) === slug
    )
    missingLocales.push({
      id: key,
      title: String(sample?.title || slug || key),
      collection_slug,
      slug,
      missing,
    })
    if (missingLocales.length >= 8) break
  }

  const brokenRedirects = (redirectsRes.data ?? [])
    .filter((row) => {
      const to = String(row.to_path ?? '').trim()
      if (!to.startsWith('/')) return false
      if (to === '/' || to.startsWith('/api')) return false
      return (
        !publishedPaths.has(to) && !publishedPaths.has(to.replace(/\/$/, ''))
      )
    })
    .slice(0, 8)
    .map((row) => ({
      id: String(row.id),
      from_path: String(row.from_path ?? ''),
      to_path: String(row.to_path ?? ''),
      status_code: Number(row.status_code ?? 301),
    }))

  const mediaMissingAlt = (mediaAltRes.data ?? []).map((row) => ({
    id: String(row.id),
    filename: String(row.filename ?? 'Asset'),
    mime: String(row.mime ?? ''),
    created_at: row.created_at ? String(row.created_at) : undefined,
  }))

  const roleUsers = new Map<string, number>()
  for (const row of userRolesRes.data ?? []) {
    const roleId = String(row.role_id ?? '')
    roleUsers.set(roleId, (roleUsers.get(roleId) ?? 0) + 1)
  }
  const access = (rolesRes.data ?? []).map((role) => ({
    id: String(role.id),
    slug: String(role.slug ?? ''),
    name: String(role.name || role.slug || 'Role'),
    users: roleUsers.get(String(role.id)) ?? 0,
  }))

  const hasResend = Boolean(
    process.env.RESEND_API_KEY || process.env.NUXT_RESEND_API_KEY
  )
  const hasAppUrl = Boolean(
    process.env.NUXT_PUBLIC_APP_URL || process.env.APP_URL
  )
  const hasAdminUrl = Boolean(
    process.env.NUXT_PUBLIC_ADMIN_URL || process.env.ADMIN_URL
  )
  const commit =
    process.env.COMMIT_SHA ||
    process.env.VERCEL_GIT_COMMIT_SHA ||
    process.env.CF_PAGES_COMMIT_SHA ||
    ''
  const health = [
    {
      id: 'supabase',
      label: 'Supabase',
      status: 'ok' as const,
      detail: 'API reachable',
    },
    {
      id: 'resend',
      label: 'Resend',
      status: hasResend ? ('ok' as const) : ('warn' as const),
      detail: hasResend ? 'API key configured' : 'RESEND_API_KEY missing',
    },
    {
      id: 'web',
      label: 'Web URL',
      status: hasAppUrl ? ('ok' as const) : ('warn' as const),
      detail: hasAppUrl ? 'Public app URL set' : 'NUXT_PUBLIC_APP_URL missing',
    },
    {
      id: 'admin',
      label: 'Admin URL',
      status: hasAdminUrl ? ('ok' as const) : ('warn' as const),
      detail: hasAdminUrl ? 'Admin URL set' : 'NUXT_PUBLIC_ADMIN_URL missing',
    },
    {
      id: 'deploy',
      label: 'Deploy',
      status: commit ? ('ok' as const) : ('info' as const),
      detail: commit ? commit.slice(0, 8) : 'No commit SHA in env',
    },
  ]

  return useApiStatus({
    kind: 'body',
    body: {
      data: {
        drafts: draftsRes.data ?? [],
        scheduled: scheduledRes.data ?? [],
        contactNew: contactRes.data ?? [],
        commentsPending: commentsRes.data ?? [],
        trash: trashRes.data ?? [],
        mediaRecent: mediaRes.data ?? [],
        recentActivity: recentActivityRes.data ?? [],
        myWork,
        calendar,
        attention,
        access,
        health,
        gaps: {
          missingLocales,
          brokenRedirects,
          mediaMissingAlt,
        },
        stats: {
          drafts: draftCount,
          published: publishedCount,
          scheduled: scheduledCount,
          trash: trashCount,
          contactNew: contactNewCount,
          commentsPending: commentsPendingCount,
          media: mediaCount,
          activity7d,
        },
        charts: {
          activityByDay: dayKeys.map((day) => ({
            day,
            count: byDay[day] ?? 0,
          })),
          statusBreakdown: [
            { label: 'Published', count: publishedCount },
            { label: 'Drafts', count: draftCount },
            { label: 'Scheduled', count: scheduledCount },
            { label: 'Trash', count: trashCount },
          ],
        },
      },
    },
  })
}
