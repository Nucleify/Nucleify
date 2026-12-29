<template>
  <div
    class="admin-settings-grid"
    aria-busy="true"
    aria-label="Loading settings"
  >
    <section
      v-for="panel in panels"
      :key="panel.title"
      class="admin-panel"
    >
      <header class="admin-panel-head">
        <AdminSkeleton variant="text" :width="panel.titleWidth" height="1rem" />
      </header>
      <div class="admin-form" style="max-width: none">
        <div
          v-for="(field, fi) in panel.fields"
          :key="`${panel.title}-${fi}`"
          class="admin-form-field"
        >
          <AdminSkeleton variant="label" :width="field.label" />
          <AdminSkeleton
            :variant="field.variant || 'input'"
            :width="field.width"
            :height="field.height"
          />
        </div>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { SETTINGS_SKELETON_PANELS as panels } from './constants'
</script>
