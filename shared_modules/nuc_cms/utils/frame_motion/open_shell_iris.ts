import { setIrisOrigin } from './set_iris_origin'
import { setIrisRadius } from './set_iris_radius'
import type { OpenShellIrisOptions } from './types'

/** Iris wipe 0→165% when `html.nuc-iris-boot`; otherwise open immediately. */
export function openShellIris(
  root: HTMLElement,
  cleanups: Array<() => void>,
  options: OpenShellIrisOptions = {}
): boolean {
  const compact = options.compact ?? false
  if (options.setOrigin !== false) setIrisOrigin(root, compact)

  const irisBoot = document.documentElement.classList.contains('nuc-iris-boot')
  if (irisBoot) {
    // Force a 0% paint with transition armed, then open (classic wipe).
    setIrisRadius(root, '0%')
    void root.offsetWidth
    const delay = options.delayMs ?? (compact ? 40 : 80)
    const irisOpenTimer = window.setTimeout(() => {
      setIrisRadius(root, '165%')
    }, delay)
    cleanups.push(() => window.clearTimeout(irisOpenTimer))
  } else {
    setIrisRadius(root, '165%')
  }
  return irisBoot
}
