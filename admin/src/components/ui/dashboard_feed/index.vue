<template>
  <AdminPanel :title="title" class="admin-dashboard-card">
    <template v-if="actionLabel && actionTo" #actions>
      <NuxtLink class="admin-dashboard-card-link" :to="actionTo">
        {{ actionLabel }}
      </NuxtLink>
    </template>

    <div v-if="loading" class="admin-dashboard-feed-loading">
      <div
        v-for="line in skeletonLines"
        :key="`sk-${line}`"
        class="admin-dashboard-feed-skel"
      >
        <AdminSkeleton variant="text" :width="skelWidth(line)" height="0.9rem" />
        <AdminSkeleton variant="text" width="42%" height="0.65rem" />
      </div>
    </div>

    <AdminEmpty
      v-else-if="!rows.length"
      :title="emptyTitle"
      :description="emptyDescription"
    >
      <NuxtLink v-if="emptyTo" :to="emptyTo" class="admin-dashboard-card-link">
        {{ emptyActionLabel || 'Open' }}
      </NuxtLink>
    </AdminEmpty>

    <ul v-else class="admin-dashboard-feed">
      <li v-for="row in rows" :key="row.id" class="admin-dashboard-feed-item">
        <NuxtLink :to="row.to" class="admin-dashboard-feed-main">
          <span class="admin-dashboard-feed-title">{{ row.title }}</span>
          <span v-if="row.subtitle" class="admin-dashboard-feed-sub admin-muted">
            {{ row.subtitle }}
          </span>
        </NuxtLink>
        <div class="admin-dashboard-feed-meta">
          <AdminStatusPill
            v-if="row.badge"
            :status="row.badgeStatus || row.badge"
            :label="row.badge"
          />
          <time v-if="row.time" class="admin-muted admin-dashboard-feed-time">
            {{ row.time }}
          </time>
        </div>
      </li>
    </ul>
  </AdminPanel>
</template>

<script setup lang="ts">
import { skelWidth as skelWidthUtil } from './utils'
export type DashboardFeedRow = {
  id: string
  title: string
  to: string
  subtitle?: string
  badge?: string
  badgeStatus?: string
  time?: string
}

withDefaults(
  defineProps<{
    title: string
    loading?: boolean
    rows?: DashboardFeedRow[]
    emptyTitle?: string
    emptyDescription?: string
    emptyTo?: string
    emptyActionLabel?: string
    actionLabel?: string
    actionTo?: string
    skeletonLines?: number
  }>(),
  {
    loading: false,
    rows: () => [],
    emptyTitle: 'Nothing here yet.',
    emptyDescription: '',
    emptyTo: '',
    emptyActionLabel: '',
    actionLabel: '',
    actionTo: '',
    skeletonLines: 4,
  }
)

const ctx: Record<string, any> = {
  skelWidth,
}

function skelWidth(i: number) {
  return skelWidthUtil(ctx, i)
}
</script>

<style lang="scss">
@use './index';
</style>
