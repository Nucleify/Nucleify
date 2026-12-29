import { activeSlideIndex } from '../../utils/frame_scroll/active_slide_index'
import { freezeScrollerForReorder } from '../../utils/frame_scroll/freeze_scroller_for_reorder'

export function captureSlideIndex(opts?: { softReorder?: boolean }): number {
  if (!import.meta.client) return 0
  const root = document.querySelector('.nuc-frame') as HTMLElement | null
  if (!root) return 0
  // Arm before sections mutate — Vue watchers run too late for IO leave.
  if (opts?.softReorder) root.dataset.softReorder = '1'
  freezeScrollerForReorder(root)
  return activeSlideIndex(root)
}
