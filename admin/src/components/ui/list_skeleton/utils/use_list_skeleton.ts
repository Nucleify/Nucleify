import { computed } from 'vue'
import { CELL_PRESETS, CHIP_PRESETS, HEADER_PRESETS } from '../constants'
import type { Ctx, ListSkeletonProps } from '../types'
import { cellWidths as cellWidthsUtil } from './cell_widths'

export function useListSkeleton(props: ListSkeletonProps) {
  const chipWidths = computed(() =>
    Array.from(
      { length: props.chipCount },
      (_, i) => CHIP_PRESETS[i % CHIP_PRESETS.length]!
    )
  )

  const headerWidths = computed(() =>
    Array.from(
      { length: props.columns },
      (_, i) => HEADER_PRESETS[i % HEADER_PRESETS.length]!
    )
  )

  const showToolbar = computed(
    () => props.searchable || props.chipCount > 0 || props.options
  )

  const ctx: Ctx = {
    props,
    CHIP_PRESETS,
    chipWidths,
    HEADER_PRESETS,
    headerWidths,
    CELL_PRESETS,
    showToolbar,
    cellWidths,
  }

  function cellWidths(rowIndex: number) {
    return cellWidthsUtil(ctx, rowIndex)
  }

  return { chipWidths, headerWidths, showToolbar, cellWidths }
}
