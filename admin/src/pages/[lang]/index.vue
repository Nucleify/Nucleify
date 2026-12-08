<template>
  <div>
    <AdminPageHeader
      title="Dashboard"
      description="Content health, recent activity, and publishing queue."
      :primary="primary"
      :secondary="secondary"
      :more="more"
    />

    <p v-if="error" class="admin-form__error">{{ error }}</p>

    <AdminDashboardEditBar
      v-if="editing"
      :hidden="hiddenWidgets()"
      :active-preset="activePreset"
      @reset="resetDefaults"
      @done="editing = false"
      @preset="applyPreset"
      @add="showWidget"
    />

    <AdminDashboardSearch :lang="lang" />

    <div class="admin-dashboard-board" :aria-busy="loading ? 'true' : undefined">
      <AdminDashboardWidgetFrame
        v-for="widget in visibleWidgets()"
        :key="widget.id"
        :title="widgetTitle(widget.id)"
        :span="widget.span"
        :editing="editing"
        :hidden="widget.hidden"
        :dragging="dragId === widget.id"
        @move="moveWidget(widget.id, $event)"
        @toggle-span="
          setSpan(widget.id, widget.span === 'full' ? 'half' : 'full')
        "
        @toggle-hidden="toggleWidgetHidden(widget.id)"
        @dragstart="onDragStart(widget.id)"
        @drop="onDrop(widget.id)"
        @dragend="onDragEnd"
      >
        <!-- KPI tiles -->
        <template v-if="widget.id === 'stats'">
          <div class="admin-dashboard-stats">
            <template v-if="loading">
              <div
                v-for="stat in orderedStatCards"
                :key="`sk-${stat.id}`"
                class="admin-dashboard-stat is-skeleton"
                :class="[`tone-${stat.tone}`, { 'is-tile-hidden': editing && stat.layoutHidden }]"
              >
                <span class="admin-dashboard-stat__label">{{ stat.label }}</span>
                <span class="admin-dashboard-stat__value">
                  <AdminSkeleton width="2.75rem" height="1em" />
                </span>
                <span class="admin-dashboard-stat__hint admin-muted">
                  <AdminSkeleton variant="text" width="5.5rem" height="0.75rem" />
                </span>
              </div>
            </template>
            <template v-else>
              <div
                v-for="stat in orderedStatCards"
                :key="stat.id"
                class="admin-dashboard-stat-wrap"
                :class="{ 'is-tile-hidden': editing && stat.layoutHidden }"
              >
                <div v-if="editing" class="admin-dashboard-stat__edit">
                  <button type="button" aria-label="Move tile left" @click="moveStat(stat.id, -1)">
                    ←
                  </button>
                  <button type="button" aria-label="Move tile right" @click="moveStat(stat.id, 1)">
                    →
                  </button>
                  <button type="button" @click="toggleStatHidden(stat.id)">
                    {{ stat.layoutHidden ? 'Show' : 'Hide' }}
                  </button>
                </div>
                <NuxtLink
                  :to="stat.to"
                  class="admin-dashboard-stat"
                  :class="[`tone-${stat.tone}`, { 'is-zero': stat.value === 0 }]"
                  :tabindex="editing ? -1 : undefined"
                  @click="editing ? $event.preventDefault() : undefined"
                >
                  <span class="admin-dashboard-stat__top">
                    <span class="admin-dashboard-stat__label">{{ stat.label }}</span>
                    <span v-if="stat.value > 0 && stat.pulse" class="admin-dashboard-stat__dot" />
                  </span>
                  <span class="admin-dashboard-stat__value">{{ formatCount(stat.value) }}</span>
                  <span class="admin-dashboard-stat__hint admin-muted">{{ stat.hint }}</span>
                </NuxtLink>
              </div>
            </template>
          </div>
        </template>

        <!-- Activity chart -->
        <AdminPanel
          v-else-if="widget.id === 'activity'"
          title="Activity · 14 days"
          class="admin-dashboard-card"
        >
          <template #actions>
            <NuxtLink class="admin-dashboard-card__link" :to="`/${lang}/activity`">
              Open log
            </NuxtLink>
          </template>
          <AdminSkeleton v-if="loading" height="220px" />
          <template v-else>
            <div class="admin-dashboard-chart-summary">
              <div>
                <span class="admin-dashboard-chart-summary__value">{{
                  formatCount(activityTotal14)
                }}</span>
                <span class="admin-muted"> actions</span>
              </div>
              <div class="admin-muted">
                {{ formatCount(data.stats.activity7d) }} in last 7 days
              </div>
            </div>
            <AdminChart
              type="line"
              :data="activityChartData"
              :options="lineChartOptions"
              :height="200"
            />
          </template>
        </AdminPanel>

        <!-- Status doughnut -->
        <AdminPanel
          v-else-if="widget.id === 'status'"
          title="Documents by status"
          class="admin-dashboard-card"
        >
          <template #actions>
            <NuxtLink class="admin-dashboard-card__link" :to="`/${lang}/collections/pages`">
              Browse
            </NuxtLink>
          </template>
          <AdminSkeleton v-if="loading" height="220px" />
          <template v-else>
            <div class="admin-dashboard-chart-summary">
              <div>
                <span class="admin-dashboard-chart-summary__value">{{
                  formatCount(docsTotal)
                }}</span>
                <span class="admin-muted"> documents</span>
              </div>
              <div class="admin-dashboard-status-legend">
                <span
                  v-for="(row, i) in data.charts.statusBreakdown"
                  :key="row.label"
                  class="admin-dashboard-status-legend__item"
                >
                  <i :style="{ background: STATUS_BORDERS[i] }" />
                  {{ row.label }}
                  <strong>{{ formatCount(row.count) }}</strong>
                </span>
              </div>
            </div>
            <AdminChart
              type="doughnut"
              :data="statusChartData"
              :options="doughnutChartOptions"
              :height="180"
            />
          </template>
        </AdminPanel>

        <!-- Attention -->
        <AdminPanel
          v-else-if="widget.id === 'attention'"
          title="Attention"
          class="admin-dashboard-card"
        >
          <div v-if="loading" class="admin-dashboard-attention">
            <div v-for="n in 3" :key="`att-sk-${n}`" class="admin-dashboard-attention__card is-skel">
              <AdminSkeleton width="2rem" height="1.4rem" />
              <AdminSkeleton variant="text" width="70%" />
            </div>
          </div>
          <AdminEmpty
            v-else-if="!data.attention.length"
            title="All clear."
            description="No inbox items, pending comments, or queued publishes."
          />
          <div v-else class="admin-dashboard-attention">
            <NuxtLink
              v-for="row in data.attention"
              :key="row.id"
              :to="`/${lang}/${row.href}`"
              class="admin-dashboard-attention__card"
              :class="`tone-${attentionTone(row.id)}`"
            >
              <span class="admin-dashboard-attention__count">{{
                formatCount(row.count)
              }}</span>
              <span class="admin-dashboard-attention__label">{{ row.label }}</span>
              <span class="admin-dashboard-attention__go admin-muted">Open →</span>
            </NuxtLink>
          </div>
        </AdminPanel>

        <!-- List feeds -->
        <AdminDashboardFeed
          v-else-if="widget.id === 'drafts'"
          title="Drafts"
          :loading="loading"
          :rows="draftRows"
          empty-title="No drafts."
          empty-description="Everything is published or scheduled."
          :empty-to="`/${lang}/collections/pages/new`"
          empty-action-label="New page"
          action-label="View all"
          :action-to="`/${lang}/collections/pages`"
        />

        <AdminDashboardFeed
          v-else-if="widget.id === 'scheduled'"
          title="Scheduled"
          :loading="loading"
          :rows="scheduledRows"
          empty-title="Nothing scheduled."
          empty-description="Queue a publish time from any document."
          :empty-to="`/${lang}/collections/pages`"
          empty-action-label="Browse pages"
          action-label="View all"
          :action-to="`/${lang}/collections/pages`"
        />

        <AdminDashboardFeed
          v-else-if="widget.id === 'inbox'"
          title="Contact inbox"
          :loading="loading"
          :rows="inboxRows"
          empty-title="Inbox is empty."
          empty-description="New contact form submissions land here."
          :empty-to="`/${lang}/collections/contact`"
          empty-action-label="Open inbox"
          action-label="Open inbox"
          :action-to="`/${lang}/collections/contact`"
        />

        <AdminDashboardFeed
          v-else-if="widget.id === 'comments'"
          title="Pending comments"
          :loading="loading"
          :rows="commentRows"
          empty-title="No pending comments."
          empty-description="Approved and spam threads stay out of this queue."
          :empty-to="`/${lang}/collections/comments`"
          empty-action-label="Open comments"
          action-label="Moderate"
          :action-to="`/${lang}/collections/comments`"
        />

        <AdminDashboardFeed
          v-else-if="widget.id === 'recent'"
          title="Recent activity"
          :loading="loading"
          :rows="recentRows"
          empty-title="No recent activity."
          empty-description="Publishes, saves, and trash actions show up here."
          :empty-to="`/${lang}/activity`"
          empty-action-label="Open activity"
          action-label="Full log"
          :action-to="`/${lang}/activity`"
          :skeleton-lines="5"
        />

        <AdminDashboardFeed
          v-else-if="widget.id === 'trash'"
          title="Trash"
          :loading="loading"
          :rows="trashRows"
          empty-title="Trash is empty."
          empty-description="Soft-deleted documents can be restored from collections."
          :empty-to="`/${lang}/collections/pages`"
          empty-action-label="Browse pages"
          action-label="Browse"
          :action-to="`/${lang}/collections/pages`"
        />

        <AdminDashboardFeed
          v-else-if="widget.id === 'media'"
          title="Recent media"
          :loading="loading"
          :rows="mediaRows"
          empty-title="No media yet."
          empty-description="Upload assets from the media library."
          :empty-to="`/${lang}/collections/media`"
          empty-action-label="Open library"
          action-label="Library"
          :action-to="`/${lang}/collections/media`"
        />

        <!-- Shortcuts -->
        <AdminPanel
          v-else-if="widget.id === 'shortcuts'"
          title="Shortcuts"
          class="admin-dashboard-card"
        >
          <div class="admin-dashboard-shortcuts">
            <NuxtLink
              v-for="link in shortcutLinks"
              :key="link.to"
              :to="link.to"
              class="admin-dashboard-shortcuts__item"
            >
              <span class="admin-dashboard-shortcuts__label">{{ link.label }}</span>
              <span class="admin-dashboard-shortcuts__hint admin-muted">{{
                link.hint
              }}</span>
            </NuxtLink>
          </div>
        </AdminPanel>

        <AdminPanel
          v-else-if="widget.id === 'calendar'"
          title="Publishing calendar"
          class="admin-dashboard-card"
        >
          <template #actions>
            <NuxtLink class="admin-dashboard-card__link" :to="`/${lang}/collections/pages`">
              Browse
            </NuxtLink>
          </template>
          <div v-if="loading" class="admin-dashboard-skeleton__lines">
            <AdminSkeleton v-for="n in 4" :key="`cal-${n}`" variant="text" :width="n % 2 ? '70%' : '48%'" />
          </div>
          <AdminEmpty
            v-else-if="!data.calendar.length"
            title="Nothing scheduled in the next 14 days."
            description="Set a publish time on a document to see it here."
          />
          <div v-else class="admin-dashboard-calendar">
            <section
              v-for="day in data.calendar"
              :key="day.day"
              class="admin-dashboard-calendar__day"
            >
              <h3 class="admin-dashboard-calendar__date">{{ formatDay(day.day) }}</h3>
              <ul>
                <li v-for="item in day.items" :key="item.id">
                  <NuxtLink
                    :to="`/${lang}/collections/${item.collection_slug}/${item.id}`"
                  >
                    {{ item.title }}
                  </NuxtLink>
                  <span class="admin-muted">
                    · {{ item.locale }} · {{ formatRelative(item.published_at) }}
                  </span>
                </li>
              </ul>
            </section>
          </div>
        </AdminPanel>

        <AdminDashboardFeed
          v-else-if="widget.id === 'myWork'"
          title="My work"
          :loading="loading"
          :rows="myWorkRows"
          empty-title="No recent edits from you."
          empty-description="Saves and publishes attributed to your account show up here."
          :empty-to="`/${lang}/activity`"
          empty-action-label="Open activity"
          action-label="Activity"
          :action-to="`/${lang}/activity`"
        />

        <AdminPanel
          v-else-if="widget.id === 'health'"
          title="System health"
          class="admin-dashboard-card"
        >
          <div v-if="loading" class="admin-dashboard-health">
            <div v-for="n in 4" :key="`hsk-${n}`" class="admin-dashboard-health__item">
              <AdminSkeleton variant="text" width="5rem" />
              <AdminSkeleton variant="text" width="8rem" />
            </div>
          </div>
          <div v-else class="admin-dashboard-health">
            <div
              v-for="row in data.health"
              :key="row.id"
              class="admin-dashboard-health__item"
              :class="`is-${row.status}`"
            >
              <div class="admin-dashboard-health__top">
                <span class="admin-dashboard-health__label">{{ row.label }}</span>
                <AdminStatusPill :status="healthBadge(row.status)" :label="row.status" />
              </div>
              <p class="admin-muted admin-dashboard-health__detail">{{ row.detail }}</p>
            </div>
          </div>
        </AdminPanel>

        <AdminPanel
          v-else-if="widget.id === 'access'"
          title="Roles & access"
          class="admin-dashboard-card"
        >
          <template #actions>
            <NuxtLink class="admin-dashboard-card__link" :to="`/${lang}/roles`">
              Manage
            </NuxtLink>
          </template>
          <div v-if="loading" class="admin-dashboard-skeleton__lines">
            <AdminSkeleton v-for="n in 3" :key="`ask-${n}`" variant="text" width="60%" />
          </div>
          <AdminEmpty
            v-else-if="!data.access.length"
            title="No roles loaded."
            description="Role data needs an authenticated admin session."
          />
          <ul v-else class="admin-dashboard-access">
            <li v-for="row in data.access" :key="row.id">
              <div>
                <strong>{{ row.name }}</strong>
                <span class="admin-muted"> · {{ row.slug }}</span>
              </div>
              <span class="admin-dashboard-access__users">
                {{ formatCount(row.users) }}
                {{ row.users === 1 ? 'user' : 'users' }}
              </span>
            </li>
          </ul>
        </AdminPanel>

        <AdminPanel
          v-else-if="widget.id === 'gaps'"
          title="Content gaps"
          class="admin-dashboard-card"
        >
          <template #actions>
            <NuxtLink class="admin-dashboard-card__link" :to="`/${lang}/collections/redirects`">
              Redirects
            </NuxtLink>
          </template>
          <div v-if="loading" class="admin-dashboard-skeleton__lines">
            <AdminSkeleton v-for="n in 4" :key="`gsk-${n}`" variant="text" :width="n % 2 ? '72%' : '50%'" />
          </div>
          <AdminEmpty
            v-else-if="gapsEmpty"
            title="No content gaps detected."
            description="Locale coverage, redirect targets, and media alt text look fine."
          />
          <div v-else class="admin-dashboard-gaps">
            <section v-if="data.gaps.missingLocales.length">
              <h3>Missing locales</h3>
              <ul>
                <li v-for="row in data.gaps.missingLocales" :key="row.id">
                  <NuxtLink
                    :to="`/${lang}/collections/${row.collection_slug}`"
                  >
                    {{ row.title }}
                  </NuxtLink>
                  <span class="admin-muted">
                    · needs {{ row.missing.join(', ') }}
                  </span>
                </li>
              </ul>
            </section>
            <section v-if="data.gaps.brokenRedirects.length">
              <h3>Redirect targets</h3>
              <ul>
                <li v-for="row in data.gaps.brokenRedirects" :key="row.id">
                  <code>{{ row.from_path }}</code>
                  <span class="admin-muted"> → {{ row.to_path }}</span>
                </li>
              </ul>
            </section>
            <section v-if="data.gaps.mediaMissingAlt.length">
              <h3>Media without alt</h3>
              <ul>
                <li v-for="row in data.gaps.mediaMissingAlt" :key="row.id">
                  <NuxtLink :to="`/${lang}/collections/media`">
                    {{ row.filename }}
                  </NuxtLink>
                  <span class="admin-muted"> · {{ row.mime || 'file' }}</span>
                </li>
              </ul>
            </section>
          </div>
        </AdminPanel>
      </AdminDashboardWidgetFrame>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { AdminAction } from '@admin'
import { adminApiGet, adminApiSend } from '@admin'
import { useAdminToast } from '@admin'
import type { DashboardFeedRow } from '../../components/ui/dashboard_feed.vue'
import { useDashboardLayout } from '../../composables/use_dashboard_layout'
import {
  DASHBOARD_PRESETS,
  DASHBOARD_WIDGET_META,
  type DashboardPresetId,
  type DashboardWidgetId,
} from '../../utils/dashboard_layout'

useHead({ title: 'Dashboard' })

const route = useRoute()
const toast = useAdminToast()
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

type DocRow = {
  id: string
  title: string
  slug: string
  collection_slug: string
  locale?: string
  published_at?: string
  updated_at?: string
}

type Dash = {
  drafts: DocRow[]
  scheduled: DocRow[]
  trash: DocRow[]
  contactNew: {
    id: string
    name: string
    email: string
    type?: string
    created_at?: string
  }[]
  commentsPending: {
    id: string
    author_name?: string
    author_email?: string
    body?: string
    created_at?: string
  }[]
  mediaRecent: {
    id: string
    filename: string
    mime?: string
    alt?: string
    created_at?: string
  }[]
  recentActivity: {
    id: string
    action: string
    entity_type?: string
    entity_id?: string | null
    created_at?: string
  }[]
  myWork: {
    id: string
    title: string
    action: string
    collection_slug?: string
    entity_id?: string | null
    status?: string
    created_at?: string
  }[]
  calendar: {
    day: string
    items: {
      id: string
      title: string
      slug: string
      collection_slug: string
      locale: string
      published_at?: string
    }[]
  }[]
  attention: {
    id: string
    label: string
    count: number
    href: string
  }[]
  access: {
    id: string
    slug: string
    name: string
    users: number
  }[]
  health: {
    id: string
    label: string
    status: 'ok' | 'warn' | 'info' | 'error'
    detail: string
  }[]
  gaps: {
    missingLocales: {
      id: string
      title: string
      collection_slug: string
      slug: string
      missing: string[]
    }[]
    brokenRedirects: {
      id: string
      from_path: string
      to_path: string
      status_code: number
    }[]
    mediaMissingAlt: {
      id: string
      filename: string
      mime?: string
      created_at?: string
    }[]
  }
  stats: {
    drafts: number
    published: number
    scheduled: number
    trash: number
    contactNew: number
    commentsPending: number
    media: number
    activity7d: number
  }
  charts: {
    activityByDay: { day: string; count: number }[]
    statusBreakdown: { label: string; count: number }[]
  }
}

const emptyStats: Dash['stats'] = {
  drafts: 0,
  published: 0,
  scheduled: 0,
  trash: 0,
  contactNew: 0,
  commentsPending: 0,
  media: 0,
  activity7d: 0,
}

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
  stats: { ...emptyStats },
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
    { to: `${base}/collections/pages/new`, label: 'New page', hint: 'Create' },
    { to: `${base}/collections/posts/new`, label: 'New post', hint: 'Create' },
    { to: `${base}/collections/media`, label: 'Media library', hint: 'Browse' },
    { to: `${base}/collections/contact`, label: 'Contact inbox', hint: 'Review' },
    { to: `${base}/collections/comments`, label: 'Comments', hint: 'Moderate' },
    { to: `${base}/activity`, label: 'Activity log', hint: 'Audit' },
    { to: `${base}/roles`, label: 'Roles', hint: 'Access' },
    { to: `${base}/settings`, label: 'Settings', hint: 'Prefs' },
  ]
})

const GRID = 'rgba(255, 255, 255, 0.06)'
const TICK = '#8a8a8a'
const ACCENT = '#f0f0f0'
const ACCENT_FILL = 'rgba(240, 240, 240, 0.14)'
const STATUS_COLORS = [
  'rgba(134, 239, 172, 0.75)',
  'rgba(147, 197, 253, 0.75)',
  'rgba(253, 230, 138, 0.75)',
  'rgba(252, 165, 165, 0.75)',
]
const STATUS_BORDERS = ['#86efac', '#93c5fd', '#fde68a', '#fca5a5']

const STAT_TONES: Record<string, string> = {
  published: 'ok',
  drafts: 'warn',
  scheduled: 'info',
  inbox: 'info',
  comments: 'warn',
  media: 'neutral',
  activity: 'neutral',
  trash: 'danger',
}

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
      to: `${base}/collections/contact`,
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
    to: `/${lang.value}/collections/contact`,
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
      subtitle: [row.entity_type, row.entity_id].filter(Boolean).join(' · ') || '—',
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
    badgeStatus: String(row.mime || '').startsWith('image/') ? 'published' : 'draft',
    time: formatRelative(row.created_at),
  }))
)

const myWorkRows = computed((): DashboardFeedRow[] =>
  data.value.myWork.map((row) => ({
    id: row.id,
    title: row.title || row.action,
    to: row.collection_slug && row.entity_id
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
      return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
    }),
    datasets: [
      {
        label: 'Actions',
        data: rows.map((r) => r.count),
        borderColor: ACCENT,
        backgroundColor: ACCENT_FILL,
        fill: true,
        tension: 0.35,
        borderWidth: 2,
        pointBackgroundColor: ACCENT,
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

const lineChartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: { display: false },
    tooltip: {
      backgroundColor: '#141414',
      borderColor: '#2a2a2a',
      borderWidth: 1,
      titleColor: '#f0f0f0',
      bodyColor: '#8a8a8a',
    },
  },
  scales: {
    x: {
      grid: { color: GRID },
      ticks: { color: TICK, maxRotation: 0, autoSkipPadding: 12 },
    },
    y: {
      beginAtZero: true,
      ticks: { color: TICK, precision: 0 },
      grid: { color: GRID },
    },
  },
}

const doughnutChartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  cutout: '62%',
  plugins: {
    legend: { display: false },
    tooltip: {
      backgroundColor: '#141414',
      borderColor: '#2a2a2a',
      borderWidth: 1,
      titleColor: '#f0f0f0',
      bodyColor: '#8a8a8a',
    },
  },
}

const primary = computed((): AdminAction[] => [
  {
    id: 'page',
    label: 'New page',
    onClick: () => navigateTo(`/${lang.value}/collections/pages/new`),
  },
])

const secondary = computed((): AdminAction[] => [
  {
    id: 'post',
    label: 'New post',
    variant: 'outlined',
    onClick: () => navigateTo(`/${lang.value}/collections/posts/new`),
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
    onClick: () => navigateTo(`/${lang.value}/collections/pages`),
  },
  {
    id: 'comments',
    label: 'Pending comments',
    onClick: () => navigateTo(`/${lang.value}/collections/comments`),
  },
  {
    id: 'contact',
    label: 'Contact inbox',
    onClick: () => navigateTo(`/${lang.value}/collections/contact`),
  },
  {
    id: 'activity',
    label: 'Activity',
    onClick: () => navigateTo(`/${lang.value}/activity`),
  },
])

function widgetTitle(id: DashboardWidgetId) {
  return DASHBOARD_WIDGET_META[id].title
}

function attentionTone(id: string) {
  if (id === 'inbox' || id === 'scheduled') return 'info'
  if (id === 'comments' || id === 'drafts') return 'warn'
  return 'neutral'
}

function healthBadge(status: string) {
  if (status === 'ok') return 'published'
  if (status === 'warn') return 'pending'
  if (status === 'error') return 'trash'
  return 'draft'
}

function formatCount(n: number) {
  return new Intl.NumberFormat().format(n || 0)
}

function formatDay(day: string) {
  try {
    return new Date(`${day}T00:00:00Z`).toLocaleDateString(undefined, {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
    })
  } catch {
    return day
  }
}

function formatRelative(value?: string) {
  if (!value) return ''
  try {
    const date = new Date(value)
    const diffMs = date.getTime() - Date.now()
    const abs = Math.abs(diffMs)
    const rtf = new Intl.RelativeTimeFormat(undefined, { numeric: 'auto' })
    const minute = 60_000
    const hour = 60 * minute
    const day = 24 * hour
    if (abs < hour) return rtf.format(Math.round(diffMs / minute), 'minute')
    if (abs < day) return rtf.format(Math.round(diffMs / hour), 'hour')
    if (abs < 14 * day) return rtf.format(Math.round(diffMs / day), 'day')
    return date.toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
    })
  } catch {
    return value
  }
}

function truncate(value?: string, max = 48) {
  const text = String(value ?? '').replace(/\s+/g, ' ').trim()
  if (!text) return '—'
  return text.length > max ? `${text.slice(0, max - 1)}…` : text
}

function mimeLabel(mime?: string) {
  const m = String(mime || '').toLowerCase()
  if (!m) return 'file'
  if (m.startsWith('image/')) return 'image'
  if (m.startsWith('video/')) return 'video'
  if (m.startsWith('audio/')) return 'audio'
  if (m.includes('pdf')) return 'pdf'
  const subtype = m.split('/')[1]
  return subtype || 'file'
}

function actionBadge(action: string) {
  const a = action.toLowerCase()
  if (a.includes('publish')) return 'publish'
  if (a.includes('trash')) return 'trash'
  if (a.includes('save')) return 'save'
  return action.slice(0, 12)
}

function actionBadgeStatus(action: string) {
  const a = action.toLowerCase()
  if (a.includes('publish')) return 'published'
  if (a.includes('trash')) return 'trash'
  if (a.includes('save')) return 'draft'
  return 'pending'
}

async function load() {
  loading.value = true
  error.value = ''
  try {
    const next = await adminApiGet<Dash>('/api/admin/dashboard')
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
        stats: { ...emptyStats, ...(next.stats ?? {}) },
        charts: {
          activityByDay: next.charts?.activityByDay ?? [],
          statusBreakdown: next.charts?.statusBreakdown ?? [],
        },
      }
    }
  } catch (e) {
    error.value = e instanceof Error ? e.message : 'Failed to load dashboard'
    toast.error(e, "Couldn't load dashboard. Try refreshing.")
  } finally {
    loading.value = false
  }
}

async function loadPreferences() {
  try {
    const me = await adminApiGet<{ preferences?: unknown }>('/api/admin/me')
    if (me?.preferences) loadFromPreferences(me.preferences)
  } catch {
    /* keep local layout */
  }
}

async function promoteScheduled() {
  try {
    const result = await adminApiSend<{ promoted: number }>(
      '/api/admin/cms/promote-scheduled',
      'POST'
    )
    toast.success(`Promoted ${result?.promoted ?? 0} scheduled document(s).`)
    await load()
  } catch (e) {
    error.value = e instanceof Error ? e.message : 'Promote failed'
    toast.error(e, "Couldn't promote scheduled documents. Try again.")
  }
}

onMounted(() => {
  loadLayout()
  void loadPreferences()
  void load()
})
</script>

<style lang="scss">
.admin-dashboard-board {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 1rem;
  align-items: start;
}

.admin-dashboard-stats {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(9.5rem, 1fr));
  gap: 0.75rem;
}

.admin-dashboard-stat-wrap {
  position: relative;
  min-width: 0;
}

.admin-dashboard-stat-wrap.is-tile-hidden,
.admin-dashboard-stat.is-tile-hidden {
  opacity: 0.45;
}

.admin-dashboard-stat__edit {
  display: flex;
  flex-wrap: wrap;
  gap: 0.25rem;
  margin-bottom: 0.35rem;
}

.admin-dashboard-stat__edit button {
  padding: 0.15rem 0.4rem;
  border: 1px solid var(--admin-border);
  background: transparent;
  color: var(--admin-muted);
  font: inherit;
  font-size: 0.7rem;
  cursor: pointer;
}

.admin-dashboard-stat__edit button:hover {
  color: var(--admin-text);
}

.admin-dashboard-stat {
  display: flex;
  flex-direction: column;
  gap: 0.3rem;
  height: 100%;
  padding: 0.95rem 1rem;
  background: var(--admin-surface);
  border: 1px solid var(--admin-border);
  border-left: 2px solid var(--admin-border);
  color: inherit;
  text-decoration: none;
  transition:
    background 0.12s ease,
    border-color 0.12s ease;
}
.admin-dashboard-stat.tone-ok {
  border-left-color: #86efac;
}
.admin-dashboard-stat.tone-info {
  border-left-color: #93c5fd;
}
.admin-dashboard-stat.tone-warn {
  border-left-color: #fde68a;
}
.admin-dashboard-stat.tone-danger {
  border-left-color: #fca5a5;
}
.admin-dashboard-stat.tone-neutral {
  border-left-color: color-mix(in srgb, var(--admin-text) 28%, var(--admin-border));
}
.admin-dashboard-stat.is-zero {
  opacity: 0.72;
}
.admin-dashboard-stat:hover {
  background: var(--admin-surface-2);
  border-color: color-mix(in srgb, var(--admin-text) 25%, var(--admin-border));
}
.admin-dashboard-stat.is-skeleton {
  pointer-events: none;
  cursor: default;
}
.admin-dashboard-stat.is-skeleton:hover {
  background: var(--admin-surface);
  border-color: var(--admin-border);
}

.admin-dashboard-stat__top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
}

.admin-dashboard-stat__label {
  font-family: var(--admin-mono);
  font-size: 0.65rem;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--admin-muted);
}

.admin-dashboard-stat__dot {
  width: 0.4rem;
  height: 0.4rem;
  border-radius: 999px;
  background: currentColor;
  box-shadow: 0 0 0 3px color-mix(in srgb, currentColor 18%, transparent);
}

.admin-dashboard-stat.tone-warn .admin-dashboard-stat__dot,
.admin-dashboard-stat.tone-info .admin-dashboard-stat__dot {
  color: #fde68a;
}
.admin-dashboard-stat.tone-info .admin-dashboard-stat__dot {
  color: #93c5fd;
}
.admin-dashboard-stat.tone-danger .admin-dashboard-stat__dot {
  color: #fca5a5;
}

.admin-dashboard-stat__value {
  font-size: 1.75rem;
  font-weight: 650;
  line-height: 1.05;
  letter-spacing: -0.03em;
  font-variant-numeric: tabular-nums;
}

.admin-dashboard-stat__hint {
  font-size: 0.75rem;
}

.admin-dashboard-card {
  padding: 1rem 1.25rem;
  height: 100%;
}

.admin-dashboard-chart-summary {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  justify-content: space-between;
  gap: 0.5rem 1rem;
  margin-bottom: 0.85rem;
  font-size: 0.8rem;
}

.admin-dashboard-chart-summary__value {
  font-size: 1.35rem;
  font-weight: 650;
  letter-spacing: -0.02em;
  font-variant-numeric: tabular-nums;
}

.admin-dashboard-status-legend {
  display: flex;
  flex-wrap: wrap;
  gap: 0.45rem 0.85rem;
}

.admin-dashboard-status-legend__item {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  font-size: 0.72rem;
  color: var(--admin-muted);
}

.admin-dashboard-status-legend__item i {
  width: 0.5rem;
  height: 0.5rem;
  display: inline-block;
}

.admin-dashboard-status-legend__item strong {
  color: var(--admin-text);
  font-weight: 600;
  font-variant-numeric: tabular-nums;
}

.admin-dashboard-attention {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(11rem, 1fr));
  gap: 0.65rem;
}

.admin-dashboard-attention__card {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  min-height: 5.5rem;
  padding: 0.85rem 0.95rem;
  border: 1px solid var(--admin-border);
  border-left: 2px solid var(--admin-border);
  background: var(--admin-surface-2);
  color: inherit;
  text-decoration: none;
  transition:
    background 0.12s ease,
    border-color 0.12s ease;
}
.admin-dashboard-attention__card.tone-info {
  border-left-color: #93c5fd;
}
.admin-dashboard-attention__card.tone-warn {
  border-left-color: #fde68a;
}
.admin-dashboard-attention__card:hover {
  background: color-mix(in srgb, var(--admin-text) 5%, var(--admin-surface-2));
}
.admin-dashboard-attention__card.is-skel {
  pointer-events: none;
}

.admin-dashboard-attention__count {
  font-size: 1.5rem;
  font-weight: 650;
  letter-spacing: -0.03em;
  font-variant-numeric: tabular-nums;
}

.admin-dashboard-attention__label {
  font-size: 0.85rem;
  line-height: 1.3;
}

.admin-dashboard-attention__go {
  margin-top: auto;
  font-size: 0.7rem;
}

.admin-dashboard-shortcuts {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.55rem;
}

.admin-dashboard-shortcuts__item {
  display: flex;
  flex-direction: column;
  gap: 0.15rem;
  padding: 0.75rem 0.85rem;
  border: 1px solid var(--admin-border);
  background: var(--admin-surface-2);
  color: inherit;
  text-decoration: none;
  transition:
    background 0.12s ease,
    border-color 0.12s ease;
}
.admin-dashboard-shortcuts__item:hover {
  background: color-mix(in srgb, var(--admin-text) 5%, var(--admin-surface-2));
  border-color: color-mix(in srgb, var(--admin-text) 22%, var(--admin-border));
}

.admin-dashboard-shortcuts__label {
  font-size: 0.88rem;
  font-weight: 560;
}

.admin-dashboard-shortcuts__hint {
  font-family: var(--admin-mono);
  font-size: 0.65rem;
  letter-spacing: 0.04em;
  text-transform: uppercase;
}

.admin-dashboard-skeleton__lines {
  display: flex;
  flex-direction: column;
  gap: 0.65rem;
  min-height: 5.5rem;
}

.admin-dashboard-calendar {
  display: flex;
  flex-direction: column;
  gap: 0.85rem;
}

.admin-dashboard-calendar__day {
  padding-bottom: 0.65rem;
  border-bottom: 1px solid var(--admin-border);
}
.admin-dashboard-calendar__day:last-child {
  border-bottom: 0;
  padding-bottom: 0;
}

.admin-dashboard-calendar__date {
  margin: 0 0 0.4rem;
  font-family: var(--admin-mono);
  font-size: 0.7rem;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--admin-muted);
}

.admin-dashboard-calendar ul {
  list-style: none;
  margin: 0;
  padding: 0;
}

.admin-dashboard-calendar li {
  margin: 0.3rem 0;
}

.admin-dashboard-health {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(11rem, 1fr));
  gap: 0.65rem;
}

.admin-dashboard-health__item {
  padding: 0.8rem 0.9rem;
  border: 1px solid var(--admin-border);
  border-left: 2px solid var(--admin-border);
  background: var(--admin-surface-2);
}
.admin-dashboard-health__item.is-ok {
  border-left-color: #86efac;
}
.admin-dashboard-health__item.is-warn {
  border-left-color: #fde68a;
}
.admin-dashboard-health__item.is-error {
  border-left-color: #fca5a5;
}
.admin-dashboard-health__item.is-info {
  border-left-color: #93c5fd;
}

.admin-dashboard-health__top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  margin-bottom: 0.35rem;
}

.admin-dashboard-health__label {
  font-weight: 560;
  font-size: 0.88rem;
}

.admin-dashboard-health__detail {
  margin: 0;
  font-size: 0.75rem;
  line-height: 1.35;
}

.admin-dashboard-access {
  list-style: none;
  margin: 0;
  padding: 0;
}

.admin-dashboard-access li {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 1rem;
  padding: 0.55rem 0;
  border-bottom: 1px solid var(--admin-border);
}
.admin-dashboard-access li:last-child {
  border-bottom: 0;
}

.admin-dashboard-access__users {
  font-family: var(--admin-mono);
  font-size: 0.72rem;
  color: var(--admin-muted);
  white-space: nowrap;
}

.admin-dashboard-gaps {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.admin-dashboard-gaps h3 {
  margin: 0 0 0.4rem;
  font-size: 0.78rem;
  font-family: var(--admin-mono);
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--admin-muted);
}

.admin-dashboard-gaps ul {
  list-style: none;
  margin: 0;
  padding: 0;
}

.admin-dashboard-gaps li {
  margin: 0.3rem 0;
  font-size: 0.88rem;
}

.admin-dashboard-gaps code {
  font-family: var(--admin-mono);
  font-size: 0.78rem;
}

@media (max-width: 900px) {
  .admin-dashboard-board {
    grid-template-columns: 1fr;
  }

  .admin-dashboard-shortcuts {
    grid-template-columns: 1fr;
  }
}
</style>

