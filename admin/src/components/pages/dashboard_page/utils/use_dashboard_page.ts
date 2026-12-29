import type { AdminAction } from '@admin'
import { navigateTo, useHead, useRoute } from '#imports'
import { computed, onMounted, ref } from 'vue'
import { useDashboardLayout } from '../../../../composables/use_dashboard_layout'
import {
  DASHBOARD_PRESETS,
  type DashboardPresetId,
} from '../../../../utils/dashboard_layout'
import type { DashboardFeedRow } from '../../../ui/dashboard_feed/types'
import {
  DASHBOARD_ACCENT,
  DASHBOARD_ACCENT_FILL,
  DASHBOARD_EMPTY_STATS,
  STAT_TONES,
  STATUS_BORDERS,
  STATUS_COLORS,
} from '../constants'
import type { Dash } from '../types'
import { actionBadge } from './action_badge'
import { actionBadgeStatus } from './action_badge_status'
import { formatRelative } from './format_relative'
import { mimeLabel } from './mime_label'
import { truncate } from './truncate'

import { apiRequest, flashToast, resolveApiHandleData } from '@shared_modules'

export function useDashboardPage() {
  useHead({ title: 'Dashboard' })

  const route = useRoute()
  const lang = computed(() => String(route.params.lang || 'en'))

  const {
    layout,
    editing,
    dragId,
    load: loadLayout,
    loadFromPreferences,
    resetDefaults,
    applyPreset,
    visibleWidgets,
    hiddenWidgets,
    moveWidget,
    setSpan,
    toggleWidgetHidden,
    showWidget,
    moveStat,
    toggleStatHidden,
    onDragStart,
    onDrop,
    onDragEnd,
  } = useDashboardLayout()

  const data = ref<Dash>({
    drafts: [],
    scheduled: [],
    trash: [],
    contactNew: [],
    commentsPending: [],
    mediaRecent: [],
    recentActivity: [],
    myWork: [],
    calendar: [],
    attention: [],
    access: [],
    health: [],
    gaps: {
      missingLocales: [],
      brokenRedirects: [],
      mediaMissingAlt: [],
    },
    stats: { ...DASHBOARD_EMPTY_STATS },
    charts: { activityByDay: [], statusBreakdown: [] },
  })
  const loading = ref(true)
  const error = ref('')

  const gapsEmpty = computed(
    () =>
      !data.value.gaps.missingLocales.length &&
      !data.value.gaps.brokenRedirects.length &&
      !data.value.gaps.mediaMissingAlt.length
  )

  const shortcutLinks = computed(() => {
    const base = `/${lang.value}`
    return [
      {
        to: `${base}/collections/pages/new`,
        label: 'New page',
        hint: 'Create',
      },
      {
        to: `${base}/collections/posts/new`,
        label: 'New post',
        hint: 'Create',
      },
      {
        to: `${base}/collections/media`,
        label: 'Media library',
        hint: 'Browse',
      },
      { to: `${base}/crm/contact`, label: 'Contact inbox', hint: 'Review' },
      {
        to: `${base}/collections/comments`,
        label: 'Comments',
        hint: 'Moderate',
      },
      { to: `${base}/activity`, label: 'Activity log', hint: 'Audit' },
      { to: `${base}/roles`, label: 'Roles', hint: 'Access' },
      { to: `${base}/settings`, label: 'Settings', hint: 'Prefs' },
    ]
  })

  const statCardDefs = computed(() => {
    const s = data.value.stats
    const base = `/${lang.value}`
    return {
      published: {
        id: 'published' as const,
        label: 'Published',
        value: s.published,
        hint: 'Live documents',
        to: `${base}/collections/pages`,
        tone: STAT_TONES.published!,
        pulse: false,
      },
      drafts: {
        id: 'drafts' as const,
        label: 'Drafts',
        value: s.drafts,
        hint: 'In progress',
        to: `${base}/collections/pages`,
        tone: STAT_TONES.drafts!,
        pulse: s.drafts > 0,
      },
      scheduled: {
        id: 'scheduled' as const,
        label: 'Scheduled',
        value: s.scheduled,
        hint: 'Queued to publish',
        to: `${base}/collections/pages`,
        tone: STAT_TONES.scheduled!,
        pulse: s.scheduled > 0,
      },
      inbox: {
        id: 'inbox' as const,
        label: 'Inbox',
        value: s.contactNew,
        hint: 'New contact',
        to: `${base}/crm/contact`,
        tone: STAT_TONES.inbox!,
        pulse: s.contactNew > 0,
      },
      comments: {
        id: 'comments' as const,
        label: 'Comments',
        value: s.commentsPending,
        hint: 'Awaiting review',
        to: `${base}/collections/comments`,
        tone: STAT_TONES.comments!,
        pulse: s.commentsPending > 0,
      },
      media: {
        id: 'media' as const,
        label: 'Media',
        value: s.media,
        hint: 'Library assets',
        to: `${base}/collections/media`,
        tone: STAT_TONES.media!,
        pulse: false,
      },
      activity: {
        id: 'activity' as const,
        label: 'Activity',
        value: s.activity7d,
        hint: 'Last 7 days',
        to: `${base}/activity`,
        tone: STAT_TONES.activity!,
        pulse: false,
      },
      trash: {
        id: 'trash' as const,
        label: 'Trash',
        value: s.trash,
        hint: 'Soft-deleted',
        to: `${base}/collections/pages`,
        tone: STAT_TONES.trash!,
        pulse: s.trash > 0,
      },
    }
  })

  const orderedStatCards = computed(() =>
    layout.value.stats
      .filter((s) => !s.hidden || editing.value)
      .map((s) => ({
        ...statCardDefs.value[s.id],
        layoutHidden: s.hidden,
      }))
  )

  const activePreset = computed((): DashboardPresetId | null => {
    const json = JSON.stringify(layout.value)
    for (const id of Object.keys(DASHBOARD_PRESETS) as DashboardPresetId[]) {
      if (JSON.stringify(DASHBOARD_PRESETS[id]) === json) return id
    }
    return null
  })

  const activityTotal14 = computed(() =>
    data.value.charts.activityByDay.reduce((sum, row) => sum + row.count, 0)
  )

  const docsTotal = computed(() =>
    data.value.charts.statusBreakdown.reduce((sum, row) => sum + row.count, 0)
  )

  const draftRows = computed((): DashboardFeedRow[] =>
    data.value.drafts.map((row) => ({
      id: row.id,
      title: row.title || row.slug || 'Untitled',
      to: `/${lang.value}/collections/${row.collection_slug}/${row.id}`,
      subtitle: [row.collection_slug, row.locale].filter(Boolean).join(' · '),
      badge: 'draft',
      badgeStatus: 'draft',
      time: formatRelative(row.updated_at),
    }))
  )

  const scheduledRows = computed((): DashboardFeedRow[] =>
    data.value.scheduled.map((row) => ({
      id: row.id,
      title: row.title || row.slug || 'Untitled',
      to: `/${lang.value}/collections/${row.collection_slug}/${row.id}`,
      subtitle: row.collection_slug,
      badge: 'scheduled',
      badgeStatus: 'scheduled',
      time: formatRelative(row.published_at),
    }))
  )

  const inboxRows = computed((): DashboardFeedRow[] =>
    data.value.contactNew.map((row) => ({
      id: row.id,
      title: row.name || row.email || 'Contact',
      to: `/${lang.value}/crm/contact`,
      subtitle: [row.email, row.type || 'message'].filter(Boolean).join(' · '),
      badge: 'new',
      badgeStatus: 'new',
      time: formatRelative(row.created_at),
    }))
  )

  const commentRows = computed((): DashboardFeedRow[] =>
    data.value.commentsPending.map((row) => ({
      id: row.id,
      title: row.author_name || row.author_email || 'Anonymous',
      to: `/${lang.value}/collections/comments`,
      subtitle: truncate(row.body, 72),
      badge: 'pending',
      badgeStatus: 'pending',
      time: formatRelative(row.created_at),
    }))
  )

  const recentRows = computed((): DashboardFeedRow[] =>
    data.value.recentActivity.map((row) => {
      const action = String(row.action || 'action')
      return {
        id: row.id,
        title: action,
        to: `/${lang.value}/activity`,
        subtitle:
          [row.entity_type, row.entity_id].filter(Boolean).join(' · ') || '—',
        badge: actionBadge(action),
        badgeStatus: actionBadgeStatus(action),
        time: formatRelative(row.created_at),
      }
    })
  )

  const trashRows = computed((): DashboardFeedRow[] =>
    data.value.trash.map((row) => ({
      id: row.id,
      title: row.title || row.slug || 'Untitled',
      to: `/${lang.value}/collections/${row.collection_slug}/${row.id}`,
      subtitle: row.collection_slug,
      badge: 'trash',
      badgeStatus: 'trash',
      time: formatRelative(row.updated_at),
    }))
  )

  const mediaRows = computed((): DashboardFeedRow[] =>
    data.value.mediaRecent.map((row) => ({
      id: row.id,
      title: row.filename || 'Asset',
      to: `/${lang.value}/collections/media`,
      subtitle: row.alt || mimeLabel(row.mime),
      badge: mimeLabel(row.mime),
      badgeStatus: String(row.mime || '').startsWith('image/')
        ? 'published'
        : 'draft',
      time: formatRelative(row.created_at),
    }))
  )

  const myWorkRows = computed((): DashboardFeedRow[] =>
    data.value.myWork.map((row) => ({
      id: row.id,
      title: row.title || row.action,
      to:
        row.collection_slug && row.entity_id
          ? `/${lang.value}/collections/${row.collection_slug}/${row.entity_id}`
          : `/${lang.value}/activity`,
      subtitle: [row.action, row.collection_slug].filter(Boolean).join(' · '),
      badge: row.status || actionBadge(row.action),
      badgeStatus: row.status || actionBadgeStatus(row.action),
      time: formatRelative(row.created_at),
    }))
  )

  const activityChartData = computed(() => {
    const rows = data.value.charts.activityByDay
    return {
      labels: rows.map((r) => {
        const d = new Date(`${r.day}T00:00:00Z`)
        return d.toLocaleDateString(undefined, {
          month: 'short',
          day: 'numeric',
        })
      }),
      datasets: [
        {
          label: 'Actions',
          data: rows.map((r) => r.count),
          borderColor: DASHBOARD_ACCENT,
          backgroundColor: DASHBOARD_ACCENT_FILL,
          fill: true,
          tension: 0.35,
          borderWidth: 2,
          pointBackgroundColor: DASHBOARD_ACCENT,
          pointBorderColor: '#0a0a0a',
          pointRadius: 3,
          pointHoverRadius: 5,
        },
      ],
    }
  })

  const statusChartData = computed(() => {
    const rows = data.value.charts.statusBreakdown
    return {
      labels: rows.map((r) => r.label),
      datasets: [
        {
          label: 'Documents',
          data: rows.map((r) => r.count),
          backgroundColor: STATUS_COLORS,
          borderColor: STATUS_BORDERS,
          borderWidth: 1,
          hoverOffset: 4,
        },
      ],
    }
  })

  const primary = computed((): AdminAction[] => [
    {
      id: 'page',
      label: 'New page',
      onClick: async () => {
        await navigateTo(`/${lang.value}/collections/pages/new`)
      },
    },
  ])

  const secondary = computed((): AdminAction[] => [
    {
      id: 'post',
      label: 'New post',
      variant: 'outlined',
      onClick: async () => {
        await navigateTo(`/${lang.value}/collections/posts/new`)
      },
    },
    {
      id: 'promote',
      label: 'Promote scheduled',
      variant: 'outlined',
      onClick: () => promoteScheduled(),
    },
    {
      id: 'refresh',
      label: 'Refresh',
      variant: 'outlined',
      onClick: () => load(),
    },
    {
      id: 'customize',
      label: editing.value ? 'Editing…' : 'Customize',
      variant: 'outlined',
      onClick: () => {
        editing.value = !editing.value
      },
    },
  ])

  const more = computed((): AdminAction[] => [
    {
      id: 'trash',
      label: 'Open pages trash',
      onClick: async () => {
        await navigateTo(`/${lang.value}/collections/pages`)
      },
    },
    {
      id: 'comments',
      label: 'Pending comments',
      onClick: async () => {
        await navigateTo(`/${lang.value}/collections/comments`)
      },
    },
    {
      id: 'contact',
      label: 'Contact inbox',
      onClick: async () => {
        await navigateTo(`/${lang.value}/crm/contact`)
      },
    },
    {
      id: 'activity',
      label: 'Activity',
      onClick: async () => {
        await navigateTo(`/${lang.value}/activity`)
      },
    },
  ])

  async function load() {
    loading.value = true
    error.value = ''
    try {
      const next = resolveApiHandleData<Dash>(await apiRequest<Dash>('/api/admin/dashboard'))
      if (next) {
        data.value = {
          drafts: next.drafts ?? [],
          scheduled: next.scheduled ?? [],
          trash: next.trash ?? [],
          contactNew: next.contactNew ?? [],
          commentsPending: next.commentsPending ?? [],
          mediaRecent: next.mediaRecent ?? [],
          recentActivity: next.recentActivity ?? [],
          myWork: next.myWork ?? [],
          calendar: next.calendar ?? [],
          attention: next.attention ?? [],
          access: next.access ?? [],
          health: next.health ?? [],
          gaps: {
            missingLocales: next.gaps?.missingLocales ?? [],
            brokenRedirects: next.gaps?.brokenRedirects ?? [],
            mediaMissingAlt: next.gaps?.mediaMissingAlt ?? [],
          },
          stats: { ...DASHBOARD_EMPTY_STATS, ...(next.stats ?? {}) },
          charts: {
            activityByDay: next.charts?.activityByDay ?? [],
            statusBreakdown: next.charts?.statusBreakdown ?? [],
          },
        }
      }
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Failed to load dashboard'
      flashToast(typeof e === 'string' ? e : (e instanceof Error && e.message ? e.message : "Couldn't load dashboard. Try refreshing."), 'error')
    } finally {
      loading.value = false
    }
  }

  async function loadPreferences() {
    try {
      const me = resolveApiHandleData<{ preferences?: unknown }>(await apiRequest<{ preferences?: unknown }>('/api/admin/me'))
      if (me?.preferences) loadFromPreferences(me.preferences)
    } catch {
      /* keep local layout */
    }
  }

  async function promoteScheduled() {
    try {
      const result = resolveApiHandleData<{ promoted: number }>(await apiRequest<{ promoted: number }>(
        '/api/admin/cms/promote-scheduled',
        'POST'
      ))
      flashToast(`Promoted ${result?.promoted ?? 0} scheduled document(s).`, 'success')
      await load()
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Promote failed'
      flashToast(typeof e === 'string' ? e : (e instanceof Error && e.message ? e.message : "Couldn't promote scheduled documents. Try again."), 'error')
    }
  }

  onMounted(() => {
    loadLayout()
    void loadPreferences()
    void load()
  })

  return {
    lang,
    editing,
    dragId,
    resetDefaults,
    applyPreset,
    visibleWidgets,
    hiddenWidgets,
    moveWidget,
    setSpan,
    toggleWidgetHidden,
    showWidget,
    moveStat,
    toggleStatHidden,
    onDragStart,
    onDrop,
    onDragEnd,
    data,
    loading,
    error,
    gapsEmpty,
    shortcutLinks,
    orderedStatCards,
    activePreset,
    activityTotal14,
    docsTotal,
    draftRows,
    scheduledRows,
    inboxRows,
    commentRows,
    recentRows,
    trashRows,
    mediaRows,
    myWorkRows,
    activityChartData,
    statusChartData,
    primary,
    secondary,
    more,
  }
}
