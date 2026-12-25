<template>
  <fieldset class="admin-field-group">
    <legend v-if="label" class="admin-form-label">{{ label }}</legend>
    <p v-if="description" class="admin-form-hint">{{ description }}</p>
    <slot />
  </fieldset>
</template>

<script setup lang="ts">
defineProps<{
  label?: string
  description?: string
}>()
</script>

<style lang="scss">
.admin-field-group {
  display: flex;
  flex-direction: column;
  gap: 0.85rem;
  margin: 0;
  padding: 1rem;
  border: 1px solid var(--admin-border);
  background: var(--admin-surface-2);

  legend {
    padding: 0 0.35rem;
  }
}
</style>
