import { settlePanelContents } from './settle_panel_contents'
import { settleSlidePanel } from './settle_slide_panel'

/** @deprecated Prefer settleSlidePanel for live reorder. */
export function settleVisibleShellPanels(root: HTMLElement): void {
  settleSlidePanel(root, 0)
  const scroller = root.querySelector<HTMLElement>('.nuc-scroller') ?? root
  const rootRect = scroller.getBoundingClientRect()
  if (rootRect.height <= 0) return
  const panels = scroller.querySelectorAll<HTMLElement>(':scope > .nuc-panel')
  for (let i = 1; i < panels.length; i++) {
    const panel = panels[i]!
    const rect = panel.getBoundingClientRect()
    const overlap =
      Math.min(rect.bottom, rootRect.bottom) - Math.max(rect.top, rootRect.top)
    const share = Math.max(0, overlap) / rootRect.height
    if (share < 0.12) continue
    settlePanelContents(panel)
  }
}
