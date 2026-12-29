<template>
  <span class="admin-badge" :class="toneClass">{{ display }}</span>
</template>

<script setup lang="ts">
import { useStatusPill } from './use_status_pill'

const props = withDefaults(
  defineProps<{
    status?: string
    label?: string
  }>(),
  {
    status: 'draft',
    label: '',
  }
)

const { display, toneClass } = useStatusPill(props)
</script>
