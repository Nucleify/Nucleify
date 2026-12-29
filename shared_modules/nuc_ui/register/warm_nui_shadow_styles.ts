import type { LitHost } from './types'
import { waitForStyledShadow } from './wait_for_styled_shadow'
import { withTimeout } from './with_timeout'

/**
 * Connect form-facing tags once off-screen so `styles.sync()` finishes before reveal.
 * Shares the module-level stylesheet cache with later real mounts.
 */
export async function warmNuiShadowStyles(): Promise<void> {
  if (typeof document === 'undefined') return
  // Only warm controls that cause CLS on first paint (skip dialog/toast/icon).
  const warmTags = [
    'nui-button',
    'nui-checkbox',
    'nui-input-text',
    'nui-select',
    'nui-textarea',
  ] as const

  const park = document.createElement('div')
  park.setAttribute('aria-hidden', 'true')
  park.style.cssText =
    'position:fixed;inset:0;width:0;height:0;overflow:hidden;visibility:hidden;pointer-events:none'
  document.documentElement.appendChild(park)

  const hosts = warmTags.map((tag) => {
    const el = document.createElement(tag) as LitHost
    park.appendChild(el)
    return el
  })

  try {
    await withTimeout(
      Promise.all(hosts.map((el) => waitForStyledShadow(el))),
      2000
    )
  } finally {
    park.remove()
  }
}
