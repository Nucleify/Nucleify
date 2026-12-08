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
      <header class="admin-panel__head">
        <AdminSkeleton variant="text" :width="panel.titleWidth" height="1rem" />
      </header>
      <div class="admin-form" style="max-width: none">
        <div
          v-for="(field, fi) in panel.fields"
          :key="`${panel.title}-${fi}`"
          class="admin-form__field"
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
const panels = [
  {
    title: 'Profile',
    titleWidth: '4rem',
    fields: [
      { label: '3rem', variant: 'text' as const, width: '12rem', height: '1rem' },
      { label: '5.5rem' },
      { label: '3.25rem' },
      { label: '4rem', variant: 'button' as const, width: '5rem' },
    ],
  },
  {
    title: 'Security',
    titleWidth: '4.5rem',
    fields: [
      { label: '6rem' },
      { label: '7rem', variant: 'button' as const, width: '8.5rem' },
    ],
  },
  {
    title: 'Preferences',
    titleWidth: '6rem',
    fields: [
      { label: '3.5rem', variant: 'chip' as const, width: '5rem' },
      { label: '4rem', variant: 'chip' as const, width: '6.5rem' },
    ],
  },
]
</script>
