import { FRAME_SCROLL_READY } from './constants'

export function whenFrameScrollReady(root: HTMLElement): Promise<void> {
  if (root.dataset.shellScrollReady === '1') return Promise.resolve()
  return new Promise((resolve) => {
    const onReady = () => {
      root.removeEventListener(FRAME_SCROLL_READY, onReady)
      resolve()
    }
    root.addEventListener(FRAME_SCROLL_READY, onReady)
  })
}
