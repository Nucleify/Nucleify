<template>
  <p v-if="!items.length" class="admin-muted">{{ emptyLabel }}</p>
  <ul v-else class="crm-bars">
    <li v-for="item in items" :key="item.key" class="crm-bar">
      <span>{{ item.label }}</span>
      <span class="crm-bar-value">
        {{ item.count }}
        <template v-if="showShare"> · {{ item.sharePct }}%</template>
        <template v-if="showValue && item.valueUsd">
          · {{ formatCrmUsd(item.valueUsd) }}
        </template>
      </span>
      <span class="crm-bar-track" aria-hidden="true">
        <span
          class="crm-bar-fill"
          :style="{
            width: `${barWidth(item.count)}%`,
            background: item.color || 'var(--admin-muted)',
          }"
        />
      </span>
    </li>
  </ul>
</template>

<script setup lang="ts">
import { formatCrmUsd } from 'nuc_crm'

export interface CrmBreakdownBarItem {
  key: string
  label: string
  count: number
  sharePct?: number
  color?: string
  valueUsd?: number
}

const props = withDefaults(
  defineProps<{
    items: CrmBreakdownBarItem[]
    showShare?: boolean
    showValue?: boolean
    emptyLabel?: string
  }>(),
  {
    showShare: true,
    showValue: false,
    emptyLabel: 'No data yet.',
  }
)

const max = computed(() =>
  Math.max(1, ...props.items.map((item) => item.count))
)

function barWidth(count: number) {
  return Math.round((count / max.value) * 100)
}
</script>
