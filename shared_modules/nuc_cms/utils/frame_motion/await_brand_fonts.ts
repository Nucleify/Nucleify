/** Resolve when JetBrains Mono is ready, or after timeout (slow 3G). */
export async function awaitBrandFonts(timeoutMs = 1200): Promise<boolean> {
  if (typeof document === 'undefined' || !document.fonts?.load) return false
  try {
    let ready = false
    await Promise.race([
      Promise.all([
        document.fonts.load("700 4rem 'JetBrains Mono'"),
        document.fonts.load("600 4rem 'JetBrains Mono'"),
      ]).then(() => {
        ready = true
      }),
      new Promise<void>((resolve) => {
        window.setTimeout(resolve, timeoutMs)
      }),
    ])
    return ready
  } catch {
    return false
  }
}
