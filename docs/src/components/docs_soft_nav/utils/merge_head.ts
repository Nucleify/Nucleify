export function mergeHead(nextHead: HTMLHeadElement): void {
  nextHead.querySelectorAll<HTMLLinkElement>('link[rel="stylesheet"]').forEach((link) => {
    if (
      [...document.head.querySelectorAll<HTMLLinkElement>('link[rel="stylesheet"]')].some(
        (c) => c.href === link.href,
      )
    ) {
      return
    }
    document.head.appendChild(document.importNode(link, true))
  })
  nextHead.querySelectorAll('style').forEach((style) => {
    const text = style.textContent ?? ''
    if ([...document.head.querySelectorAll('style')].some((s) => s.textContent === text)) {
      return
    }
    document.head.appendChild(document.importNode(style, true))
  })
}
