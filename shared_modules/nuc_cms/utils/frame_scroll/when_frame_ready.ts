import { isShellReady } from './is_shell_ready'

export function whenFrameReady(root: HTMLElement): Promise<void> {
  if (isShellReady(root)) return Promise.resolve()

  return new Promise((resolve) => {
    const done = () => {
      mo.disconnect()
      window.clearTimeout(safety)
      resolve()
    }
    const mo = new MutationObserver(() => {
      if (isShellReady(root)) done()
    })
    mo.observe(root, { attributes: true, attributeFilter: ['class'] })
    const safety = window.setTimeout(done, 4000)
  })
}
