<template>
  <div
    class="admin-document-grid admin-document-skeleton"
    aria-busy="true"
    aria-label="Loading document"
  >
    <div class="admin-document-main">
      <div class="admin-form admin-document-skeleton__main-form">
        <div class="admin-form__field">
          <AdminSkeleton variant="label" width="2.75rem" />
          <AdminSkeleton variant="input" />
        </div>
      </div>

      <div v-if="sections" class="admin-layout-editor">
        <div class="admin-form__field">
          <AdminSkeleton variant="label" width="4.5rem" />
          <AdminSkeleton variant="text" width="16rem" height="0.75rem" />
        </div>
        <div class="admin-layout-editor__toolbar">
          <div class="admin-layout-editor__toolbar-secondary">
            <AdminSkeleton variant="button" width="6.5rem" />
            <AdminSkeleton variant="button" width="5.75rem" />
          </div>
          <div class="admin-layout-editor__toolbar-primary">
            <AdminSkeleton variant="button" width="6.25rem" />
          </div>
        </div>
        <div class="admin-layout-editor__list">
          <div
            v-for="i in sectionCount"
            :key="`sec-${i}`"
            class="admin-layout-editor__row is-collapsed"
          >
            <div class="admin-layout-editor__handle" aria-hidden="true" />
            <div class="admin-layout-editor__body">
              <div class="admin-layout-editor__meta">
                <div class="admin-layout-editor__meta-main">
                  <AdminSkeleton
                    variant="chip"
                    width="var(--admin-control-h)"
                  />
                  <AdminSkeleton
                    variant="text"
                    :width="sectionLabel(i)"
                    height="0.875rem"
                  />
                  <AdminSkeleton
                    variant="text"
                    :width="sectionType(i)"
                    height="0.7rem"
                  />
                </div>
                <AdminSkeleton
                  variant="icon"
                  width="var(--admin-icon-btn)"
                  height="var(--admin-icon-btn)"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div v-else class="admin-form admin-document-skeleton__main-form">
        <div
          v-for="i in mainFields"
          :key="`mf-${i}`"
          class="admin-form__field"
        >
          <AdminSkeleton variant="label" :width="mainLabel(i)" />
          <AdminSkeleton
            variant="input"
            :height="i === mainFields ? '6rem' : undefined"
          />
        </div>
      </div>

      <div class="admin-form admin-document-skeleton__main-form">
        <div class="admin-form__field">
          <AdminSkeleton variant="label" width="5rem" />
          <AdminSkeleton variant="input" />
        </div>
        <div class="admin-form__field">
          <AdminSkeleton variant="label" width="7.5rem" />
          <AdminSkeleton variant="input" height="4.5rem" />
        </div>
      </div>
    </div>

    <aside class="admin-document-sidebar">
      <h2 class="admin-document-sidebar__title">Meta</h2>
      <div class="admin-form admin-document-sidebar__fields admin-document-skeleton__side-form">
        <div
          v-for="i in sideFields"
          :key="`sf-${i}`"
          class="admin-form__field"
        >
          <AdminSkeleton variant="label" :width="sideLabel(i)" />
          <AdminSkeleton variant="input" />
        </div>
        <div
          v-for="i in checkboxes"
          :key="`cb-${i}`"
          class="admin-document-skeleton__check"
        >
          <AdminSkeleton variant="icon" width="1rem" height="1rem" />
          <AdminSkeleton variant="text" :width="checkLabel(i)" />
        </div>
      </div>
    </aside>
  </div>
</template>

<script setup lang="ts">
withDefaults(
  defineProps<{
    /** Show layout-editor section rows (pages). */
    sections?: boolean
    sectionCount?: number
    mainFields?: number
    sideFields?: number
    checkboxes?: number
  }>(),
  {
    sections: true,
    sectionCount: 6,
    mainFields: 3,
    sideFields: 5,
    checkboxes: 5,
  }
)

function sectionLabel(i: number): string {
  return ['4.5rem', '3.25rem', '3.75rem', '4rem', '3.5rem', '5rem'][i - 1] || '4rem'
}
function sectionType(i: number): string {
  return ['7rem', '8.5rem', '6.5rem', '9rem', '7.5rem', '8rem'][i - 1] || '7rem'
}
function mainLabel(i: number): string {
  return ['3.5rem', '4rem', '5.5rem', '3rem'][i - 1] || '4rem'
}
function sideLabel(i: number): string {
  return ['2.75rem', '3.25rem', '3.5rem', '6rem', '5rem', '4rem'][i - 1] || '4rem'
}
function checkLabel(i: number): string {
  return ['8rem', '5.5rem', '5rem', '5.5rem', '5.75rem'][i - 1] || '6rem'
}
</script>

<style lang="scss">
.admin-document-skeleton__main-form {
  max-width: none;
  margin-bottom: 1.25rem;
}

.admin-document-skeleton__side-form {
  max-width: none;
  gap: 0.85rem;
}

.admin-document-skeleton__check {
  display: flex;
  align-items: center;
  gap: 0.55rem;
  min-height: var(--admin-control-h-sm);
}

.admin-document-skeleton .admin-layout-editor__meta {
  min-height: var(--admin-control-h);
}

.admin-document-skeleton .admin-layout-editor__handle {
  pointer-events: none;
}
</style>
