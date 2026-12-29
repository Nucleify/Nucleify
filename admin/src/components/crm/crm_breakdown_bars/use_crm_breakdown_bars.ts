import { computed } from 'vue'
import type { CrmBreakdownBarsProps } from './types'

export function useCrmBreakdownBars(props: CrmBreakdownBarsProps) {
  const max = computed(() =>
    Math.max(1, ...props.items.map((item) => item.count))
  )

  function barWidth(count: number) {
    return Math.round((count / max.value) * 100)
  }

  return { max, barWidth }
}
