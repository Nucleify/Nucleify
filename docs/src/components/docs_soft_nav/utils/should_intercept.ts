import { sameOrigin } from './same_origin'

export function shouldIntercept(anchor: HTMLAnchorElement, event: MouseEvent): boolean {
  if (event.defaultPrevented) return false
  if (event.button !== 0) return false
  if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return false
  if (anchor.hasAttribute('download')) return false
  if (anchor.dataset.astroReload !== undefined) return false
  if (anchor.dataset.hardNav !== undefined) return false
  const target = anchor.getAttribute('target')
  if (target && target !== '_self') return false
  if (!anchor.href || !sameOrigin(anchor.href)) return false
  const url = new URL(anchor.href)
  if (url.pathname === location.pathname && url.search === location.search) {
    return false
  }
  return true
}
