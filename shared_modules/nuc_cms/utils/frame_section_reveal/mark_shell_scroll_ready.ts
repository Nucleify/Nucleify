import { FRAME_SCROLL_READY } from './constants'

export function markShellScrollReady(root: HTMLElement): void {
  root.dataset.shellScrollReady = '1'
  root.dispatchEvent(new CustomEvent(FRAME_SCROLL_READY))
}
