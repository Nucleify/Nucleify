/** Emit registry row for Next / Solid / Svelte public shells. */
export type CmsSectionEmitEntry = {
  type: string
  /** Path from shell `cms/` → section module (no extension). */
  importPath: string
  bind: string
}

export type CmsSectionLazyEntry = { type: string; importPath: string }
