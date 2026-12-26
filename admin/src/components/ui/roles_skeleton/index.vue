<template>
  <div
    class="roles-layout admin-roles-skeleton"
    aria-busy="true"
    aria-label="Loading roles"
  >
    <aside class="admin-panel admin-panel--flush roles-nav">
      <div
        v-for="i in 3"
        :key="`role-${i}`"
        class="roles-nav-item admin-roles-skeleton-nav-item"
      >
        <AdminSkeleton variant="text" :width="navName(i)" height="0.875rem" />
        <AdminSkeleton variant="text" :width="navSlug(i)" height="0.7rem" />
      </div>
    </aside>

    <section class="roles-detail">
      <div class="admin-panel">
        <div class="admin-roles-skeleton-meta">
          <div class="admin-form-field">
            <AdminSkeleton variant="label" width="4.5rem" />
            <AdminSkeleton variant="input" />
          </div>
          <div class="admin-form-field">
            <AdminSkeleton variant="label" width="3rem" />
            <AdminSkeleton variant="input" />
          </div>
          <div class="admin-form-field">
            <AdminSkeleton variant="label" width="5rem" />
            <AdminSkeleton variant="input" />
          </div>
        </div>
      </div>

      <div class="admin-panel admin-panel--flush">
        <table class="admin-table">
          <thead>
            <tr>
              <th><AdminSkeleton variant="text" width="5rem" /></th>
              <th v-for="a in 3" :key="`ah-${a}`">
                <AdminSkeleton variant="text" width="3rem" />
              </th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="r in 5" :key="`rr-${r}`">
              <td><AdminSkeleton variant="text" :width="rowLabel(r)" /></td>
              <td v-for="a in 3" :key="`rc-${r}-${a}`" class="admin-table-check">
                <AdminSkeleton variant="icon" width="1rem" height="1rem" />
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="admin-actions">
        <AdminSkeleton variant="button" width="4.5rem" />
        <AdminSkeleton variant="button" width="4rem" />
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { navName as navNameUtil, navSlug as navSlugUtil, rowLabel as rowLabelUtil } from './utils'

const ctx: Record<string, any> = {
  navName,
  navSlug,
  rowLabel,
}

function navName(i: number) {
  return navNameUtil(ctx, i)
}

function navSlug(i: number) {
  return navSlugUtil(ctx, i)
}

function rowLabel(i: number) {
  return rowLabelUtil(ctx, i)
}
</script>

<style lang="scss">
@use './index';
</style>
