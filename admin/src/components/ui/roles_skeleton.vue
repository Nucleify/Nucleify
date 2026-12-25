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
function navName(i: number): string {
  return ['55%', '70%', '48%'][i - 1]!
}
function navSlug(i: number): string {
  return ['40%', '52%', '35%'][i - 1]!
}
function rowLabel(i: number): string {
  return ['42%', '58%', '36%', '50%', '44%'][i - 1]!
}
</script>

<style lang="scss">
.roles-layout {
  &.admin-roles-skeleton {
    display: grid;
    grid-template-columns: minmax(12rem, 16rem) minmax(0, 1fr);
    gap: 1rem;
    align-items: start;
  }
}

.admin-roles-skeleton {
  .roles {
    &-nav {
      & {
        display: flex;
        flex-direction: column;
        overflow: hidden;
      }

      &-item {
        display: flex;
        flex-direction: column;
        align-items: flex-start;
        gap: 0.15rem;
        width: 100%;
        padding: 0.75rem 0.85rem;
        border: 0;
        border-bottom: 1px solid var(--admin-border);
        background: transparent;
        pointer-events: none;
        cursor: default;
      }

      &-item:last-child {
        border-bottom: 0;
      }
    }

    &-detail {
      display: flex;
      flex-direction: column;
      gap: 1rem;
      min-width: 0;
    }
  }

  &-meta {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 0.75rem 1rem;

    .admin-form-field {
      max-width: none;
    }
  }
}

@media (max-width: 900px) {
  .roles-layout {
    &.admin-roles-skeleton {
      grid-template-columns: 1fr;
    }
  }

  .admin-roles-skeleton {
    &-meta {
      grid-template-columns: 1fr;
    }
  }
}
</style>

