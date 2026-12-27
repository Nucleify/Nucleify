import { settlePanelContents } from './settle_panel_contents'

/**
 * After a live section reorder, settle only the slide we stayed on.
 * Settling every intersecting panel fights iris / follow-scroll on slide 0.
 */
export function settleSlidePanel(root: HTMLElement, index: number): void {
  const scroller = root.querySelector<HTMLElement>('.nuc-scroller') ?? root
  const panels = scroller.querySelectorAll<HTMLElement>(':scope > .nuc-panel')
  if (!panels.length) return
  const panel = panels[Math.max(0, Math.min(index, panels.length - 1))]
  if (!panel) return
  settlePanelContents(panel)
}
