import '../types'
import { bindToc } from './bind_toc'

export function initDocsToc(): void {
  if (!window.__nucDocsToc) {
    window.__nucDocsToc = true

    document.addEventListener('astro:page-load', bindToc)
    bindToc()
  }
}
