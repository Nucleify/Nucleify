<template>
  <div>
    <AdminPageHeader
      title="Dashboard"
      description="Content health, recent activity, and publishing queue."
      :primary="primary"
      :secondary="secondary"
      :more="more"
    />

    <p v-if="error" class="admin-form-error">{{ error }}</p>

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
                <span class="admin-dashboard-stat-label">{{ stat.label }}</span>
                <span class="admin-dashboard-stat-value">
                  <AdminSkeleton width="2.75rem" height="1em" />
                </span>
                <span class="admin-dashboard-stat-hint admin-muted">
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
                <div v-if="editing" class="admin-dashboard-stat-edit">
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
                  <span class="admin-dashboard-stat-top">
                    <span class="admin-dashboard-stat-label">{{ stat.label }}</span>
                    <span v-if="stat.value > 0 && stat.pulse" class="admin-dashboard-stat-dot" />
                  </span>
                  <span class="admin-dashboard-stat-value">{{ formatCount(stat.value) }}</span>
                  <span class="admin-dashboard-stat-hint admin-muted">{{ stat.hint }}</span>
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
            <NuxtLink class="admin-dashboard-card-link" :to="`/${lang}/activity`">
              Open log
            </NuxtLink>
          </template>
          <AdminSkeleton v-if="loading" height="220px" />
          <template v-else>
            <div class="admin-dashboard-chart-summary">
              <div>
                <span class="admin-dashboard-chart-summary-value">{{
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
            <NuxtLink class="admin-dashboard-card-link" :to="`/${lang}/collections/pages`">
              Browse
            </NuxtLink>
          </template>
          <AdminSkeleton v-if="loading" height="220px" />
          <template v-else>
            <div class="admin-dashboard-chart-summary">
              <div>
                <span class="admin-dashboard-chart-summary-value">{{
                  formatCount(docsTotal)
                }}</span>
                <span class="admin-muted"> documents</span>
              </div>
              <div class="admin-dashboard-status-legend">
                <span
                  v-for="(row, i) in data.charts.statusBreakdown"
                  :key="row.label"
                  class="admin-dashboard-status-legend-item"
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
            <div v-for="n in 3" :key="`att-sk-${n}`" class="admin-dashboard-attention-card is-skel">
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
              class="admin-dashboard-attention-card"
              :class="`tone-${attentionTone(row.id)}`"
            >
              <span class="admin-dashboard-attention-count">{{
                formatCount(row.count)
              }}</span>
              <span class="admin-dashboard-attention-label">{{ row.label }}</span>
              <span class="admin-dashboard-attention-go admin-muted">Open →</span>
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
          :empty-to="`/${lang}/crm/contact`"
          empty-action-label="Open inbox"
          action-label="Open inbox"
          :action-to="`/${lang}/crm/contact`"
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
              class="admin-dashboard-shortcuts-item"
            >
              <span class="admin-dashboard-shortcuts-label">{{ link.label }}</span>
              <span class="admin-dashboard-shortcuts-hint admin-muted">{{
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
            <NuxtLink class="admin-dashboard-card-link" :to="`/${lang}/collections/pages`">
              Browse
            </NuxtLink>
          </template>
          <div v-if="loading" class="admin-dashboard-skeleton-lines">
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
              class="admin-dashboard-calendar-day"
            >
              <h3 class="admin-dashboard-calendar-date">{{ formatDay(day.day) }}</h3>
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
            <div v-for="n in 4" :key="`hsk-${n}`" class="admin-dashboard-health-item">
              <AdminSkeleton variant="text" width="5rem" />
              <AdminSkeleton variant="text" width="8rem" />
            </div>
          </div>
          <div v-else class="admin-dashboard-health">
            <div
              v-for="row in data.health"
              :key="row.id"
              class="admin-dashboard-health-item"
              :class="`is-${row.status}`"
            >
              <div class="admin-dashboard-health-top">
                <span class="admin-dashboard-health-label">{{ row.label }}</span>
                <AdminStatusPill :status="healthBadge(row.status)" :label="row.status" />
              </div>
              <p class="admin-muted admin-dashboard-health-detail">{{ row.detail }}</p>
            </div>
          </div>
        </AdminPanel>

        <AdminPanel
          v-else-if="widget.id === 'access'"
          title="Roles & access"
          class="admin-dashboard-card"
        >
          <template #actions>
            <NuxtLink class="admin-dashboard-card-link" :to="`/${lang}/roles`">
              Manage
            </NuxtLink>
          </template>
          <div v-if="loading" class="admin-dashboard-skeleton-lines">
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
              <span class="admin-dashboard-access-users">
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
            <NuxtLink class="admin-dashboard-card-link" :to="`/${lang}/collections/redirects`">
              Redirects
            </NuxtLink>
          </template>
          <div v-if="loading" class="admin-dashboard-skeleton-lines">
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
import {
  DASHBOARD_DOUGHNUT_CHART_OPTIONS as doughnutChartOptions,
  DASHBOARD_LINE_CHART_OPTIONS as lineChartOptions,
  STATUS_BORDERS,
} from './constants'
import {
  attentionTone,
  formatCount,
  formatDay,
  formatRelative,
  healthBadge,
  useDashboardPage,
  widgetTitle,
} from './utils'

const {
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
} = useDashboardPage()
</script>

<style lang="scss" src="./_index.scss" />

