import { FRAME_REPLAY_REVEAL } from './constants'

/** Replay entrance for the panel at slide index (section binders listen). */
export function playSlideEntrance(root: HTMLElement, index: number): boolean {
  const scroller = root.querySelector<HTMLElement>('.nuc-scroller') ?? root
  const panels = scroller.querySelectorAll<HTMLElement>(':scope > .nuc-panel')
  if (!panels.length) return false
  const panel = panels[Math.max(0, Math.min(index, panels.length - 1))]
  if (!panel) return false
  const ev = new CustomEvent(FRAME_REPLAY_REVEAL, {
    bubbles: false,
    cancelable: true,
  })
  panel.dispatchEvent(ev)
  return ev.defaultPrevented
}
