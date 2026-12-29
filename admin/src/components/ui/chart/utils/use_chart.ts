import { onMounted, ref, watch } from 'vue'
import type { ChartProps, Ctx } from '../types'
import { apply as applyUtil } from './apply'

export function useChart(props: ChartProps) {
  const host = ref<HTMLElement | null>(null)

  const ctx: Ctx = {
    props,
    host,
    apply,
  }

  function apply() {
    return applyUtil(ctx)
  }

  watch(
    () => [props.type, props.data, props.options] as const,
    () => apply(),
    { deep: true }
  )

  onMounted(() => {
    apply()
  })

  return { host }
}
