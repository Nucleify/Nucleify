export function shadowCssText(root: ShadowRoot): string {
  try {
    return root.adoptedStyleSheets
      .flatMap((sheet) =>
        Array.from(sheet.cssRules).map((rule) => rule.cssText)
      )
      .join('')
  } catch {
    return ''
  }
}
