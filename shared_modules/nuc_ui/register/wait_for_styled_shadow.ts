import { isPendingShadow } from './is_pending_shadow'
import type { LitHost } from './types'
import { withTimeout } from './with_timeout'

export async function waitForStyledShadow(
  el: LitHost,
  deadlineMs = 1500
): Promise<void> {
  if (el.updateComplete) {
    await withTimeout(Promise.resolve(el.updateComplete), deadlineMs)
  }
  const deadline = performance.now() + deadlineMs
  while (performance.now() < deadline) {
    if (!isPendingShadow(el.shadowRoot)) return
    await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()))
  }
}
