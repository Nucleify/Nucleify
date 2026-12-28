import { activateScripts } from './activate_scripts'
import { mergeHead } from './merge_head'
import { swapRegion } from './swap_region'

export async function applyDocument(doc: Document): Promise<void> {
  const nextBody = doc.body
  if (!nextBody?.classList.contains('docs-body')) {
    throw new Error('not a docs page')
  }

  document.title = doc.title
  const lang = doc.documentElement.getAttribute('lang')
  if (lang) document.documentElement.setAttribute('lang', lang)
  mergeHead(doc.head)

  const canSpa =
    Boolean(document.querySelector('[data-spa-page]')) &&
    Boolean(nextBody.querySelector('[data-spa-page]'))

  if (canSpa) {
    document.body.className = nextBody.className
    const swapped: HTMLElement[] = []
    const chrome = swapRegion('[data-spa-chrome]', nextBody)
    const page = swapRegion('[data-spa-page]', nextBody)
    if (chrome) swapped.push(chrome)
    if (page) swapped.push(page)
    for (const node of swapped) {
      await activateScripts(node)
    }
    return
  }

  const imported = document.importNode(nextBody, true) as HTMLBodyElement
  document.body.replaceWith(imported)
  await activateScripts(document.body)
}
