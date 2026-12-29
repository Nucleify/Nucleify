export function swapRegion(selector: string, nextRoot: ParentNode): HTMLElement | null {
  const current = document.querySelector(selector)
  const incoming = nextRoot.querySelector(selector)
  if (!current || !incoming) return null
  const imported = document.importNode(incoming, true) as HTMLElement
  current.replaceWith(imported)
  return imported
}
