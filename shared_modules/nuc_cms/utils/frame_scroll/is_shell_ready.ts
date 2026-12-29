/** Resolves when `.nuc-ready` is present (intro boot finished). */
export function isShellReady(root: HTMLElement): boolean {
  return root.classList.contains('nuc-ready')
}
