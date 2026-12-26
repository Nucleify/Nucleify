<template>
  <div class="admin-form-field">
    <label v-if="label" class="admin-form-label">{{ label }}</label>
    <p v-if="description" class="admin-form-hint">{{ description }}</p>
    <slot />
    <p v-if="error" class="admin-form-error">{{ error }}</p>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  label?: string
  description?: string
  error?: string
}>()
</script>

<style lang="scss">
@use './index';
</style>
