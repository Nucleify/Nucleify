<template>
  <div
    class="admin-document-grid admin-document-skeleton"
    aria-busy="true"
    aria-label="Loading document"
  >
    <div class="admin-document-main">
      <div class="admin-form admin-document-skeleton-main-form">
        <div class="admin-form-field">
          <AdminSkeleton variant="label" width="2.75rem" />
          <AdminSkeleton variant="input" />
        </div>
      </div>

      <div v-if="sections" class="admin-layout-editor">
        <div class="admin-form-field">
          <AdminSkeleton variant="label" width="4.5rem" />
          <AdminSkeleton variant="text" width="16rem" height="0.75rem" />
        </div>
        <div class="admin-layout-editor-toolbar">
          <div class="admin-layout-editor-toolbar-secondary">
            <AdminSkeleton variant="button" width="100%" />
            <AdminSkeleton variant="button" width="100%" />
          </div>
          <div class="admin-layout-editor-toolbar-primary">
            <AdminSkeleton variant="button" width="100%" />
          </div>
        </div>
        <div class="admin-layout-editor-list">
          <div
            v-for="i in sectionCount"
            :key="`sec-${i}`"
            class="admin-layout-editor-row is-collapsed"
          >
            <div class="admin-layout-editor-handle" aria-hidden="true" />
            <div class="admin-layout-editor-body">
              <div class="admin-layout-editor-meta">
                <div class="admin-layout-editor-meta-main">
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

      <div v-else class="admin-form admin-document-skeleton-main-form">
        <div
          v-for="i in mainFields"
          :key="`mf-${i}`"
          class="admin-form-field"
        >
          <AdminSkeleton variant="label" :width="mainLabel(i)" />
          <AdminSkeleton
            variant="input"
            :height="i === mainFields ? '6rem' : undefined"
          />
        </div>
      </div>

      <div class="admin-form admin-document-skeleton-main-form">
        <div class="admin-form-field">
          <AdminSkeleton variant="label" width="5rem" />
          <AdminSkeleton variant="input" />
        </div>
        <div class="admin-form-field">
          <AdminSkeleton variant="label" width="7.5rem" />
          <AdminSkeleton variant="input" height="4.5rem" />
        </div>
      </div>
    </div>

    <aside class="admin-document-sidebar">
      <h2 class="admin-document-sidebar-title">Meta</h2>
      <div class="admin-form admin-document-sidebar-fields admin-document-skeleton-side-form">
        <div
          v-for="i in sideFields"
          :key="`sf-${i}`"
          class="admin-form-field"
        >
          <AdminSkeleton variant="label" :width="sideLabel(i)" />
          <AdminSkeleton variant="input" />
        </div>
        <div
          v-for="i in checkboxes"
          :key="`cb-${i}`"
          class="admin-document-skeleton-check"
        >
          <AdminSkeleton variant="icon" width="1rem" height="1rem" />
          <AdminSkeleton variant="text" :width="checkLabel(i)" />
        </div>
      </div>
    </aside>
  </div>
</template>

<script setup lang="ts">
import { sectionLabel as sectionLabelUtil, sectionType as sectionTypeUtil, mainLabel as mainLabelUtil, sideLabel as sideLabelUtil, checkLabel as checkLabelUtil } from './utils'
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

const ctx: Record<string, any> = {
  sectionLabel,
  sectionType,
  mainLabel,
  sideLabel,
  checkLabel,
}

function sectionLabel(i: number) {
  return sectionLabelUtil(ctx, i)
}

function sectionType(i: number) {
  return sectionTypeUtil(ctx, i)
}

function mainLabel(i: number) {
  return mainLabelUtil(ctx, i)
}

function sideLabel(i: number) {
  return sideLabelUtil(ctx, i)
}

function checkLabel(i: number) {
  return checkLabelUtil(ctx, i)
}
</script>

<style lang="scss">
@use './index';
</style>
