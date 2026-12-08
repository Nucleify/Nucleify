<template>
  <div
    class="admin-dashboard-skeleton"
    aria-busy="true"
    aria-label="Loading dashboard"
  >
    <div class="admin-dashboard-stats">
      <div
        v-for="i in 8"
        :key="`stat-${i}`"
        class="admin-dashboard-stat admin-dashboard-skeleton__stat"
      >
        <AdminSkeleton variant="label" width="4.5rem" />
        <AdminSkeleton width="3rem" height="1.65rem" />
        <AdminSkeleton variant="text" width="5.5rem" height="0.75rem" />
      </div>
    </div>

    <div class="admin-dashboard-charts">
      <section class="admin-panel admin-dashboard-card">
        <AdminSkeleton variant="text" width="8rem" height="1rem" />
        <AdminSkeleton height="15rem" />
      </section>
      <section class="admin-panel admin-dashboard-card">
        <AdminSkeleton variant="text" width="10rem" height="1rem" />
        <AdminSkeleton height="15rem" />
      </section>
    </div>

    <div class="admin-dashboard-grid">
      <section
        v-for="panel in 2"
        :key="`panel-${panel}`"
        class="admin-panel admin-dashboard-card"
      >
        <AdminSkeleton variant="text" width="5rem" height="1rem" />
        <div class="admin-dashboard-skeleton__lines">
          <AdminSkeleton
            v-for="line in 4"
            :key="`line-${panel}-${line}`"
            variant="text"
            :width="lineWidth(line)"
          />
        </div>
      </section>
    </div>
  </div>
</template>

<script setup lang="ts">
function lineWidth(i: number): string {
  return ['78%', '64%', '86%', '52%'][i - 1]!
}
</script>

<style lang="scss">
.admin-dashboard-skeleton__stat {
  pointer-events: none;
  cursor: default;
}

.admin-dashboard-skeleton__lines {
  display: flex;
  flex-direction: column;
  gap: 0.65rem;
  margin-top: 0.25rem;
}
</style>
