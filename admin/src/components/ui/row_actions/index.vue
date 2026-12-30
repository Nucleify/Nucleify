<template>
  <AdminOverflowMenu :actions="actions" label="⋯" compact />
</template>

<script setup lang="ts">
import type { Action } from '@admin'

defineProps<{
  actions: Action[]
}>()
</script>
