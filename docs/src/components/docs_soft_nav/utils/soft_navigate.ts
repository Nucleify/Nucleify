import { cache, softNavState } from '../state'
import type { SoftState } from '../types'
import { applyDocument } from './apply_document'
import { fetchPage } from './fetch_page'
import { normalizeKey } from './normalize_key'

export async function softNavigate(href: string, push: boolean): Promise<void> {
  const token = ++softNavState.navToken
  const key = normalizeKey(href)
  const cached = cache.get(key)
  const waiting = !cached

  if (waiting) {
    document.documentElement.dataset.softNav = 'loading'
  }

  try {
    const entry = cached ?? (await fetchPage(href))
    if (token !== softNavState.navToken) return

    const doc = new DOMParser().parseFromString(entry.html, 'text/html')
    await applyDocument(doc)
    if (token !== softNavState.navToken) return

    if (push) {
      history.pushState({ softNav: true } satisfies SoftState, '', entry.url)
    }

    document.dispatchEvent(new Event('astro:page-load'))
    const main = document.getElementById('docs-main')
    if (main) main.scrollTop = 0
    window.scrollTo(0, 0)
  } catch (error) {
    if ((error as Error)?.name === 'AbortError') return
    if (token !== softNavState.navToken) return
    location.href = href
  } finally {
    if (token === softNavState.navToken) {
      document.documentElement.removeAttribute('data-soft-nav')
    }
  }
}
