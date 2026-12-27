import { computed } from 'vue'
import { FOLDER_PRESETS } from '../constants'
import type { Ctx } from '../types'
import { nameWidth as nameWidthUtil } from './name_width'

export function useMediaSkeleton() {
  const folderWidths = computed(() =>
    Array.from(
      { length: 4 },
      (_, i) => FOLDER_PRESETS[i % FOLDER_PRESETS.length]!
    )
  )

  const ctx: Ctx = {
    FOLDER_PRESETS,
    folderWidths,
    nameWidth,
  }

  function nameWidth(i: number) {
    return nameWidthUtil(ctx, i)
  }

  return { folderWidths, nameWidth }
}
