<template>
  <AdminPanel :title="title" class="admin-dashboard-card">
    <template v-if="actionLabel && actionTo" #actions>
      <NuxtLink class="admin-dashboard-card__link" :to="actionTo">
        {{ actionLabel }}
      </NuxtLink>
    </template>

    <div v-if="loading" class="admin-dashboard-feed__loading">
      <div
        v-for="line in skeletonLines"
        :key="`sk-${line}`"
        class="admin-dashboard-feed__skel"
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
      <NuxtLink v-if="emptyTo" :to="emptyTo" class="admin-dashboard-card__link">
        {{ emptyActionLabel || 'Open' }}
      </NuxtLink>
    </AdminEmpty>

    <ul v-else class="admin-dashboard-feed">
      <li v-for="row in rows" :key="row.id" class="admin-dashboard-feed__item">
        <NuxtLink :to="row.to" class="admin-dashboard-feed__main">
          <span class="admin-dashboard-feed__title">{{ row.title }}</span>
          <span v-if="row.subtitle" class="admin-dashboard-feed__sub admin-muted">
            {{ row.subtitle }}
          </span>
        </NuxtLink>
        <div class="admin-dashboard-feed__meta">
          <AdminStatusPill
            v-if="row.badge"
            :status="row.badgeStatus || row.badge"
            :label="row.badge"
          />
          <time v-if="row.time" class="admin-muted admin-dashboard-feed__time">
            {{ row.time }}
          </time>
        </div>
      </li>
    </ul>
  </AdminPanel>
</template>

<script setup lang="ts">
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

function skelWidth(i: number): string {
  return ['78%', '64%', '86%', '52%', '70%'][(i - 1) % 5]!
}
</script>

<style lang="scss">
.admin-dashboard-card__link {
  font-size: 0.75rem;
  color: var(--admin-muted);
  text-decoration: none;
}
.admin-dashboard-card__link:hover {
  color: var(--admin-text);
}

.admin-dashboard-feed {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 0.15rem;
}

.admin-dashboard-feed__item {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  gap: 0.65rem 1rem;
  align-items: start;
  padding: 0.55rem 0.15rem;
  border-bottom: 1px solid var(--admin-border);
}
.admin-dashboard-feed__item:last-child {
  border-bottom: 0;
}

.admin-dashboard-feed__main {
  display: flex;
  flex-direction: column;
  gap: 0.2rem;
  min-width: 0;
  color: inherit;
  text-decoration: none;
}
.admin-dashboard-feed__main:hover .admin-dashboard-feed__title {
  color: var(--admin-accent-hover);
}

.admin-dashboard-feed__title {
  font-size: 0.9rem;
  font-weight: 560;
  line-height: 1.3;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.admin-dashboard-feed__sub {
  font-size: 0.72rem;
  line-height: 1.35;
  overflow: hidden;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}

.admin-dashboard-feed__meta {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 0.3rem;
  padding-top: 0.1rem;
}

.admin-dashboard-feed__time {
  font-family: var(--admin-mono);
  font-size: 0.65rem;
  white-space: nowrap;
}

.admin-dashboard-feed__loading {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  min-height: 7rem;
}

.admin-dashboard-feed__skel {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
}
</style>
