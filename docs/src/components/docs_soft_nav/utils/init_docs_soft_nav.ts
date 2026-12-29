import { cache } from '../state'
import type { SoftState } from '../types'
import { fetchPage } from './fetch_page'
import { normalizeKey } from './normalize_key'
import { sameOrigin } from './same_origin'
import { scriptKey } from './script_key'
import { shouldIntercept } from './should_intercept'
import { softNavigate } from './soft_navigate'
import { syncLang } from './sync_lang'
import { warmCache } from './warm_cache'

export function initDocsSoftNav(): void {
  if (!window.__nucDocsSoftNav) {
    window.__nucDocsSoftNav = true
    window.__nucDocsScripts = new Set()

    document.querySelectorAll('script').forEach((el) => {
      if (el.textContent?.includes('__nucDocsSoftNav')) return
      window.__nucDocsScripts!.add(scriptKey(el))
    })

    document.addEventListener(
      'click',
      (event) => {
        const el = event.target
        if (!(el instanceof Element)) return
        const anchor = el.closest('a')
        if (!(anchor instanceof HTMLAnchorElement)) return
        if (!shouldIntercept(anchor, event)) return
        event.preventDefault()
        event.stopImmediatePropagation()
        void softNavigate(anchor.href, true)
      },
      true,
    )

    // Hover / focus: prioritize that page if still warming.
    document.addEventListener(
      'pointerover',
      (event) => {
        const el = event.target
        if (!(el instanceof Element)) return
        const anchor = el.closest('a')
        if (!(anchor instanceof HTMLAnchorElement)) return
        if (!sameOrigin(anchor.href)) return
        void fetchPage(anchor.href).catch(() => {})
      },
      true,
    )

    window.addEventListener('popstate', () => {
      void softNavigate(location.href, false)
    })

    if (!(history.state as SoftState | null)?.softNav) {
      history.replaceState({ softNav: true } satisfies SoftState, '', location.href)
    }

    syncLang()
    document.addEventListener('astro:page-load', syncLang)

    // Seed current page + preload every docs route immediately.
    cache.set(normalizeKey(location.href), {
      html: '<!doctype html>' + document.documentElement.outerHTML,
      url: location.href,
    })
    const preloadEl = document.getElementById('nuc-docs-preload')
    const preloadHrefs: string[] = preloadEl?.textContent
      ? (JSON.parse(preloadEl.textContent) as string[])
      : []
    void warmCache(preloadHrefs)
  }
}
