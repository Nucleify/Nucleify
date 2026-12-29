import '../types'
import { bindCopy } from './bind_copy'

export function initDocsHomeCopy(): void {
  if (!window.__nucDocsHomeCopy) {
    window.__nucDocsHomeCopy = true
    document.addEventListener('astro:page-load', bindCopy)
    bindCopy()
  }
}
