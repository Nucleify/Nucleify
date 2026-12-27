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
import { CRM_BREAKDOWN_BARS_DEFAULTS } from './constants'
import type { CrmBreakdownBarsProps } from './types'
import { useCrmBreakdownBars } from './use_crm_breakdown_bars'

export type { CrmBreakdownBarItem } from './types'

const props = withDefaults(
  defineProps<CrmBreakdownBarsProps>(),
  CRM_BREAKDOWN_BARS_DEFAULTS
)

const { barWidth } = useCrmBreakdownBars(props)
</script>
