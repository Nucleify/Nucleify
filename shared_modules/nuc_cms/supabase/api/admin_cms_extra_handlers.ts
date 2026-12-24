import { getQuery } from 'h3'

import { requirePermission } from 'nuc_admin'
import type { ApiContext, ApiHandlerResult } from 'nuc_api'
import {
  apiBody,
  apiDeleted,
  apiError,
  decodeSeg,
  fromSupabaseError,
  readJsonBody,
} from 'nuc_api'
import { recordCmsActivity } from 'nuc_cms'
import { signPreviewToken } from 'nuc_cms/cms/preview_token'

const DOC_SELECT =
  'id, collection_slug, locale, title, slug, status, published_at, data, created_at, updated_at, template, translation_group, deleted_at'

export async function handleAdminPreviewToken(
  ctx: ApiContext,
  userId: string
): Promise<ApiHandlerResult | null> {
  if (
    ctx.method !== 'POST' ||
    ctx.segments.length !== 5 ||
    ctx.segments[1] !== 'collections' ||
    ctx.segments[4] !== 'preview-token'
  ) {
    return null
  }
  const collectionSlug = decodeSeg(ctx.segments[2] || '')
  const id = decodeSeg(ctx.segments[3] || '')
  const gate = await requirePermission(ctx.supabase, userId, 'cms.read')
  if (!gate.ok) return apiError(gate.status, gate.error)

  const { data, error } = await ctx.supabase
    .from('cms_documents')
    .select('id, slug, locale, collection_slug')
    .eq('collection_slug', collectionSlug)
    .eq('id', id)
    .maybeSingle()
  if (error) return fromSupabaseError(error)
  if (!data) return apiError(404, 'Document not found')

  const token = await signPreviewToken({
    slug: data.slug,
    locale: data.locale,
    collection: data.collection_slug,
  })
  return apiBody({
    data: {
      token,
      path: `/${data.locale}/preview/${data.slug}?token=${encodeURIComponent(token)}`,
    },
  })
}

export async function handleAdminRevisionsList(
  ctx: ApiContext,
  userId: string
): Promise<ApiHandlerResult | null> {
  if (
    ctx.method !== 'GET' ||
    ctx.segments.length !== 5 ||
    ctx.segments[1] !== 'collections' ||
    ctx.segments[4] !== 'revisions'
  ) {
    return null
  }
  const collectionSlug = decodeSeg(ctx.segments[2] || '')
  const id = decodeSeg(ctx.segments[3] || '')
  const gate = await requirePermission(ctx.supabase, userId, 'cms.read')
  if (!gate.ok) return apiError(gate.status, gate.error)

  const { data: doc } = await ctx.supabase
    .from('cms_documents')
    .select('id')
    .eq('collection_slug', collectionSlug)
    .eq('id', id)
    .maybeSingle()
  if (!doc) return apiError(404, 'Document not found')

  const { data, error } = await ctx.supabase
    .from('cms_document_revisions')
    .select('id, title, slug, status, note, created_by, created_at')
    .eq('document_id', id)
    .order('created_at', { ascending: false })
    .limit(50)
  if (error) return fromSupabaseError(error)
  return apiBody({ data: data ?? [] })
}

export async function handleAdminRevisionCreate(
  ctx: ApiContext,
  userId: string
): Promise<ApiHandlerResult | null> {
  if (
    ctx.method !== 'POST' ||
    ctx.segments.length !== 5 ||
    ctx.segments[1] !== 'collections' ||
    ctx.segments[4] !== 'revisions'
  ) {
    return null
  }
  const collectionSlug = decodeSeg(ctx.segments[2] || '')
  const id = decodeSeg(ctx.segments[3] || '')
  const gate = await requirePermission(ctx.supabase, userId, 'cms.write')
  if (!gate.ok) return apiError(gate.status, gate.error)
  const body = await readJsonBody(ctx)
  const note = String(body.note ?? 'Manual revision').trim()

  const { data: doc, error: docError } = await ctx.supabase
    .from('cms_documents')
    .select(DOC_SELECT)
    .eq('collection_slug', collectionSlug)
    .eq('id', id)
    .maybeSingle()
  if (docError) return fromSupabaseError(docError)
  if (!doc) return apiError(404, 'Document not found')

  const { data, error } = await ctx.supabase
    .from('cms_document_revisions')
    .insert({
      document_id: id,
      data: doc.data ?? {},
      title: doc.title,
      slug: doc.slug,
      status: doc.status,
      note,
      created_by: userId,
    })
    .select('id, created_at, note')
    .single()
  if (error) return fromSupabaseError(error)
  await recordCmsActivity(ctx.supabase, {
    actorId: userId,
    action: 'revision.create',
    entityId: id,
    meta: { revisionId: data.id },
  })
  return apiBody({ data }, 201)
}

export async function handleAdminRevisionRestore(
  ctx: ApiContext,
  userId: string
): Promise<ApiHandlerResult | null> {
  // POST /api/admin/collections/:col/:id/revisions/:revisionId/restore
  if (
    ctx.method !== 'POST' ||
    ctx.segments.length !== 7 ||
    ctx.segments[1] !== 'collections' ||
    ctx.segments[4] !== 'revisions' ||
    ctx.segments[6] !== 'restore'
  ) {
    return null
  }

  const collectionSlug = decodeSeg(ctx.segments[2] || '')
  const id = decodeSeg(ctx.segments[3] || '')
  const revisionId = decodeSeg(ctx.segments[5] || '')
  const gate = await requirePermission(ctx.supabase, userId, 'cms.write')
  if (!gate.ok) return apiError(gate.status, gate.error)

  const { data: revision, error: revError } = await ctx.supabase
    .from('cms_document_revisions')
    .select('*')
    .eq('id', revisionId)
    .eq('document_id', id)
    .maybeSingle()
  if (revError) return fromSupabaseError(revError)
  if (!revision) return apiError(404, 'Revision not found')

  const { data: current } = await ctx.supabase
    .from('cms_documents')
    .select('status')
    .eq('collection_slug', collectionSlug)
    .eq('id', id)
    .maybeSingle()
  if (!current) return apiError(404, 'Document not found')

  const now = new Date().toISOString()
  const { data, error } = await ctx.supabase
    .from('cms_documents')
    .update({
      title: revision.title,
      slug: revision.slug,
      ...(current.status === 'published'
        ? { draft_data: revision.data }
        : { data: revision.data, draft_data: null }),
      updated_at: now,
    })
    .eq('collection_slug', collectionSlug)
    .eq('id', id)
    .select(DOC_SELECT)
    .maybeSingle()
  if (error) return fromSupabaseError(error)
  if (!data) return apiError(404, 'Document not found')
  await recordCmsActivity(ctx.supabase, {
    actorId: userId,
    action: 'revision.restore',
    entityId: id,
    meta: { revisionId },
  })
  return apiBody({
    data: {
      ...data,
      data: revision.data,
      has_draft: current.status === 'published',
    },
  })
}

export async function handleAdminSchedulePromote(
  ctx: ApiContext,
  userId: string
): Promise<ApiHandlerResult | null> {
  if (
    ctx.method !== 'POST' ||
    ctx.segments.length !== 3 ||
    ctx.segments[1] !== 'cms' ||
    ctx.segments[2] !== 'promote-scheduled'
  ) {
    return null
  }
  const gate = await requirePermission(ctx.supabase, userId, 'cms.publish')
  if (!gate.ok) return apiError(gate.status, gate.error)

  const now = new Date().toISOString()
  const { data, error } = await ctx.supabase
    .from('cms_documents')
    .update({ status: 'published', updated_at: now })
    .eq('status', 'scheduled')
    .lte('published_at', now)
    .select('id, slug, collection_slug')
  if (error) return fromSupabaseError(error)
  for (const row of data ?? []) {
    await recordCmsActivity(ctx.supabase, {
      actorId: userId,
      action: 'schedule.promote',
      entityId: row.id,
      meta: { slug: row.slug, collection: row.collection_slug },
    })
  }
  return apiBody({ data: { promoted: data?.length ?? 0, items: data ?? [] } })
}

async function countRows(
  ctx: ApiContext,
  table: string,
  filters?: { column: string; value: string }[]
): Promise<number> {
  let q = ctx.supabase.from(table).select('id', { count: 'exact', head: true })
  for (const f of filters ?? []) {
    q = q.eq(f.column, f.value)
  }
  const { count } = await q
  return count ?? 0
}

function dayKey(iso: string): string {
  try {
    return new Date(iso).toISOString().slice(0, 10)
  } catch {
    return ''
  }
}

function lastNDayKeys(n: number): string[] {
  const keys: string[] = []
  const now = new Date()
  for (let i = n - 1; i >= 0; i -= 1) {
    const d = new Date(now)
    d.setUTCDate(d.getUTCDate() - i)
    keys.push(d.toISOString().slice(0, 10))
  }
  return keys
}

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
  if (!gate.ok) return apiError(gate.status, gate.error)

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
      href: 'collections/contact',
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

  return apiBody({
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
  })
}

export async function handleAdminActivityList(
  ctx: ApiContext,
  userId: string
): Promise<ApiHandlerResult | null> {
  if (
    ctx.method !== 'GET' ||
    ctx.segments.length !== 2 ||
    ctx.segments[1] !== 'activity'
  ) {
    return null
  }
  const gate = await requirePermission(ctx.supabase, userId, 'cms.read')
  if (!gate.ok) return apiError(gate.status, gate.error)

  const filter = String(getQuery(ctx.event).filter ?? '')
    .trim()
    .toLowerCase()
  const allowed = new Set(['publish', 'save', 'trash'])
  let q = ctx.supabase
    .from('cms_activity')
    .select('id, action, entity_type, entity_id, meta, created_at')
    .order('created_at', { ascending: false })
    .limit(100)
  if (allowed.has(filter)) {
    q = q.ilike('action', `%${filter}%`)
  }
  const { data, error } = await q
  if (error) return fromSupabaseError(error)
  return apiBody({ data: data ?? [] })
}

function escapeIlikePattern(raw: string): string {
  return raw
    .replace(/\\/g, '\\\\')
    .replace(/%/g, '\\%')
    .replace(/_/g, '\\_')
    .replace(/,/g, ' ')
    .replace(/"/g, '')
}

export async function handleAdminDocumentsSearch(
  ctx: ApiContext,
  userId: string
): Promise<ApiHandlerResult | null> {
  if (
    ctx.method !== 'GET' ||
    ctx.segments.length !== 2 ||
    ctx.segments[1] !== 'search'
  ) {
    return null
  }
  const gate = await requirePermission(ctx.supabase, userId, 'cms.read')
  if (!gate.ok) return apiError(gate.status, gate.error)
  const q = String(getQuery(ctx.event).q ?? '').trim()
  if (!q) return apiBody({ data: [] })

  // Short queries match title/slug only. search_text is full document body and
  // matches nearly every single letter (HTML, "of", class names, …).
  const needle = escapeIlikePattern(q)
  const pattern = `"%${needle}%"`
  const docFilters = [`title.ilike.${pattern}`, `slug.ilike.${pattern}`]
  if (q.length >= 3) {
    docFilters.push(`search_text.ilike.${pattern}`)
  }

  const [docsRes, termsRes, mediaRes] = await Promise.all([
    ctx.supabase
      .from('cms_documents')
      .select('id, collection_slug, locale, title, slug, status, updated_at')
      .or(docFilters.join(','))
      .neq('status', 'trash')
      .order('updated_at', { ascending: false })
      .limit(24),
    ctx.supabase
      .from('cms_terms')
      .select('id, taxonomy, slug, name, locale')
      .or(`name.ilike.${pattern},slug.ilike.${pattern}`)
      .order('name', { ascending: true })
      .limit(12),
    ctx.supabase
      .from('cms_media')
      .select('id, filename, alt, folder, created_at')
      .or(
        `filename.ilike.${pattern},alt.ilike.${pattern},folder.ilike.${pattern}`
      )
      .is('deleted_at', null)
      .order('created_at', { ascending: false })
      .limit(12),
  ])

  if (docsRes.error) return fromSupabaseError(docsRes.error)
  // Terms / media are best-effort — do not fail the whole search if one table is empty.

  const lowered = q.toLowerCase()
  const docs = (docsRes.data ?? [])
    .filter((row) => {
      if (q.length >= 3) return true
      const title = String(row.title ?? '').toLowerCase()
      const slug = String(row.slug ?? '').toLowerCase()
      return title.includes(lowered) || slug.includes(lowered)
    })
    .map((row) => ({ ...row, kind: 'document' as const }))

  const terms = (termsRes.data ?? []).map((row) => ({
    id: row.id,
    kind: 'term' as const,
    title: row.name,
    name: row.name,
    slug: row.slug,
    taxonomy: row.taxonomy,
    locale: row.locale,
  }))

  const media = (mediaRes.data ?? []).map((row) => ({
    id: row.id,
    kind: 'media' as const,
    title: row.alt || row.filename,
    filename: row.filename,
    alt: row.alt,
    slug: row.folder || undefined,
    collection_slug: 'media',
  }))

  return apiBody({ data: [...terms, ...docs, ...media] })
}

export async function handleAdminDocumentsBulk(
  ctx: ApiContext,
  userId: string
): Promise<ApiHandlerResult | null> {
  if (
    ctx.method !== 'POST' ||
    ctx.segments.length !== 4 ||
    ctx.segments[1] !== 'collections' ||
    ctx.segments[3] !== 'bulk'
  ) {
    return null
  }
  const collectionSlug = decodeSeg(ctx.segments[2] || '')
  const gate = await requirePermission(ctx.supabase, userId, 'cms.write')
  if (!gate.ok) return apiError(gate.status, gate.error)
  const body = await readJsonBody(ctx)
  const ids = Array.isArray(body.ids)
    ? body.ids.map((id) => String(id)).filter(Boolean)
    : []
  const action = String(body.action ?? '').trim()
  if (!ids.length) return apiError(400, 'ids required')
  if (!['publish', 'trash', 'draft', 'delete'].includes(action)) {
    return apiError(400, 'unsupported bulk action')
  }

  const now = new Date().toISOString()
  if (action === 'delete') {
    const { error } = await ctx.supabase
      .from('cms_documents')
      .delete()
      .eq('collection_slug', collectionSlug)
      .in('id', ids)
    if (error) return fromSupabaseError(error)
  } else {
    if (action === 'publish' || action === 'draft') {
      const { data: drafts, error: draftsError } = await ctx.supabase
        .from('cms_documents')
        .select('id, draft_data')
        .eq('collection_slug', collectionSlug)
        .in('id', ids)
        .not('draft_data', 'is', null)
      if (draftsError) return fromSupabaseError(draftsError)
      for (const row of drafts ?? []) {
        const { error } = await ctx.supabase
          .from('cms_documents')
          .update({ data: row.draft_data, draft_data: null })
          .eq('id', row.id)
        if (error) return fromSupabaseError(error)
      }
    }
    const patch =
      action === 'publish'
        ? {
            status: 'published',
            published_at: now,
            updated_at: now,
            deleted_at: null,
          }
        : action === 'trash'
          ? { status: 'trash', deleted_at: now, updated_at: now }
          : { status: 'draft', updated_at: now, deleted_at: null }
    const { error } = await ctx.supabase
      .from('cms_documents')
      .update(patch)
      .eq('collection_slug', collectionSlug)
      .in('id', ids)
    if (error) return fromSupabaseError(error)
  }

  await recordCmsActivity(ctx.supabase, {
    actorId: userId,
    action: `bulk.${action}`,
    meta: { collection: collectionSlug, ids },
  })
  return apiBody({ data: { ok: true, count: ids.length } })
}

export async function handleAdminMenusList(
  ctx: ApiContext,
  userId: string
): Promise<ApiHandlerResult | null> {
  if (
    ctx.method !== 'GET' ||
    ctx.segments.length !== 2 ||
    ctx.segments[1] !== 'menus'
  ) {
    return null
  }
  const gate = await requirePermission(ctx.supabase, userId, 'cms.read')
  if (!gate.ok) return apiError(gate.status, gate.error)
  const { data, error } = await ctx.supabase
    .from('cms_menus')
    .select('id, slug, locale, label, items, updated_at')
    .order('slug', { ascending: true })
  if (error) return fromSupabaseError(error)
  return apiBody({ data: data ?? [] })
}

export async function handleAdminMenuUpsert(
  ctx: ApiContext,
  userId: string
): Promise<ApiHandlerResult | null> {
  if (
    !['POST', 'PUT', 'PATCH'].includes(ctx.method) ||
    ctx.segments[1] !== 'menus'
  ) {
    return null
  }
  if (ctx.segments.length !== 2 && ctx.segments.length !== 3) return null
  const gate = await requirePermission(ctx.supabase, userId, 'cms.write')
  if (!gate.ok) return apiError(gate.status, gate.error)
  const body = await readJsonBody(ctx)
  const slug = String(body.slug ?? decodeSeg(ctx.segments[2] || '')).trim()
  const locale = String(body.locale ?? 'en').trim() || 'en'
  const label = String(body.label ?? slug).trim()
  const items = Array.isArray(body.items) ? body.items : []
  if (!slug) return apiError(400, 'slug required')

  const now = new Date().toISOString()
  const { data, error } = await ctx.supabase
    .from('cms_menus')
    .upsert(
      { slug, locale, label, items, updated_at: now },
      { onConflict: 'slug,locale' }
    )
    .select('id, slug, locale, label, items, updated_at')
    .single()
  if (error) return fromSupabaseError(error)
  return apiBody({ data })
}

export async function handleAdminCommentsList(
  ctx: ApiContext,
  userId: string
): Promise<ApiHandlerResult | null> {
  if (
    ctx.method !== 'GET' ||
    ctx.segments.length !== 2 ||
    ctx.segments[1] !== 'comments'
  ) {
    return null
  }
  const gate = await requirePermission(
    ctx.supabase,
    userId,
    'cms.comments.moderate'
  )
  if (!gate.ok) {
    const read = await requirePermission(ctx.supabase, userId, 'cms.read')
    if (!read.ok) return apiError(gate.status, gate.error)
  }
  const status = String(getQuery(ctx.event).status ?? '').trim()
  let q = ctx.supabase
    .from('cms_comments')
    .select(
      'id, document_id, author_name, author_email, body, status, created_at'
    )
    .order('created_at', { ascending: false })
    .limit(100)
  if (status) q = q.eq('status', status)
  const { data, error } = await q
  if (error) return fromSupabaseError(error)
  return apiBody({ data: data ?? [] })
}

export async function handleAdminCommentPatch(
  ctx: ApiContext,
  userId: string
): Promise<ApiHandlerResult | null> {
  if (
    ctx.method !== 'PATCH' ||
    ctx.segments.length !== 3 ||
    ctx.segments[1] !== 'comments'
  ) {
    return null
  }
  const gate = await requirePermission(
    ctx.supabase,
    userId,
    'cms.comments.moderate'
  )
  if (!gate.ok) return apiError(gate.status, gate.error)
  const id = decodeSeg(ctx.segments[2] || '')
  const body = await readJsonBody(ctx)
  const status = String(body.status ?? '').trim()
  if (!['pending', 'approved', 'spam', 'trash'].includes(status)) {
    return apiError(400, 'invalid status')
  }
  const { data, error } = await ctx.supabase
    .from('cms_comments')
    .update({ status, updated_at: new Date().toISOString() })
    .eq('id', id)
    .select('id, status, updated_at')
    .maybeSingle()
  if (error) return fromSupabaseError(error)
  if (!data) return apiError(404, 'Comment not found')
  return apiBody({ data })
}

export async function handleAdminContactList(
  ctx: ApiContext,
  userId: string
): Promise<ApiHandlerResult | null> {
  if (
    ctx.method !== 'GET' ||
    ctx.segments.length !== 2 ||
    ctx.segments[1] !== 'contact'
  ) {
    return null
  }
  const gate = await requirePermission(ctx.supabase, userId, 'cms.contact.read')
  if (!gate.ok) {
    const read = await requirePermission(ctx.supabase, userId, 'cms.read')
    if (!read.ok) return apiError(gate.status, gate.error)
  }
  const { data, error } = await ctx.supabase
    .from('cms_contact_submissions')
    .select('id, name, email, type, message, status, created_at')
    .order('created_at', { ascending: false })
    .limit(100)
  if (error) return fromSupabaseError(error)
  return apiBody({ data: data ?? [] })
}

export async function handleAdminContactPatch(
  ctx: ApiContext,
  userId: string
): Promise<ApiHandlerResult | null> {
  if (
    ctx.method !== 'PATCH' ||
    ctx.segments.length !== 3 ||
    ctx.segments[1] !== 'contact'
  ) {
    return null
  }
  const gate = await requirePermission(ctx.supabase, userId, 'cms.contact.read')
  if (!gate.ok) return apiError(gate.status, gate.error)
  const id = decodeSeg(ctx.segments[2] || '')
  const body = await readJsonBody(ctx)
  const status = String(body.status ?? '').trim()
  if (!['new', 'read', 'archived'].includes(status)) {
    return apiError(400, 'invalid status')
  }
  const { data, error } = await ctx.supabase
    .from('cms_contact_submissions')
    .update({ status })
    .eq('id', id)
    .select('id, status')
    .maybeSingle()
  if (error) return fromSupabaseError(error)
  if (!data) return apiError(404, 'Submission not found')
  return apiBody({ data })
}

export async function handleAdminTermsList(
  ctx: ApiContext,
  userId: string
): Promise<ApiHandlerResult | null> {
  if (
    ctx.method !== 'GET' ||
    ctx.segments.length !== 2 ||
    ctx.segments[1] !== 'terms'
  ) {
    return null
  }
  const gate = await requirePermission(ctx.supabase, userId, 'cms.read')
  if (!gate.ok) return apiError(gate.status, gate.error)
  const taxonomy = String(getQuery(ctx.event).taxonomy ?? '').trim()
  let q = ctx.supabase
    .from('cms_terms')
    .select('id, taxonomy, slug, name, locale, created_at')
    .order('name', { ascending: true })
  if (taxonomy) q = q.eq('taxonomy', taxonomy)
  const { data, error } = await q
  if (error) return fromSupabaseError(error)
  return apiBody({ data: data ?? [] })
}

export async function handleAdminTermCreate(
  ctx: ApiContext,
  userId: string
): Promise<ApiHandlerResult | null> {
  if (
    ctx.method !== 'POST' ||
    ctx.segments.length !== 2 ||
    ctx.segments[1] !== 'terms'
  ) {
    return null
  }
  const gate = await requirePermission(ctx.supabase, userId, 'cms.write')
  if (!gate.ok) return apiError(gate.status, gate.error)
  const body = await readJsonBody(ctx)
  const taxonomy = String(body.taxonomy ?? 'category').trim()
  const name = String(body.name ?? '').trim()
  const slug = String(body.slug ?? name)
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-_]/g, '-')
  const locale = String(body.locale ?? 'en').trim() || 'en'
  if (!name || !slug) return apiError(400, 'name and slug required')
  const { data, error } = await ctx.supabase
    .from('cms_terms')
    .insert({ taxonomy, name, slug, locale })
    .select('id, taxonomy, slug, name, locale')
    .single()
  if (error) return fromSupabaseError(error)
  return apiBody({ data }, 201)
}

export async function handleAdminTermDelete(
  ctx: ApiContext,
  userId: string
): Promise<ApiHandlerResult | null> {
  if (
    ctx.method !== 'DELETE' ||
    ctx.segments.length !== 3 ||
    ctx.segments[1] !== 'terms'
  ) {
    return null
  }
  const gate = await requirePermission(ctx.supabase, userId, 'cms.write')
  if (!gate.ok) return apiError(gate.status, gate.error)
  const id = decodeSeg(ctx.segments[2] || '')
  const { error } = await ctx.supabase.from('cms_terms').delete().eq('id', id)
  if (error) return fromSupabaseError(error)
  return apiDeleted()
}
