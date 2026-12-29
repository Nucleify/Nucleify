import { normalizeSnippet } from './normalize_snippet'
import { coalesceNumber, coalesceString, isPlainObject } from '../merge_props'

import {
  NUC_HOME_COMPILER_NODES,
  type NucHomeCompilerNode,
} from '../defaults/content/home'

/** Compiler emit nodes — CMS may store `snippet` as a multiline string. */
export function cmsHomeCompilerNodes(
  cms: Record<string, unknown>
): NucHomeCompilerNode[] {
  const raw = cms.nodes
  if (!Array.isArray(raw) || raw.length === 0) {
    return NUC_HOME_COMPILER_NODES.map((n) => ({
      ...n,
      snippet: [...n.snippet],
    }))
  }
  return raw.map((item, index) => {
    const fb = NUC_HOME_COMPILER_NODES[index] ?? NUC_HOME_COMPILER_NODES[0]!
    if (!isPlainObject(item)) {
      return { ...fb, snippet: [...fb.snippet] }
    }
    return {
      id: coalesceString(item.id, fb.id),
      label: coalesceString(item.label, fb.label),
      icon: coalesceString(item.icon, fb.icon),
      color: coalesceString(item.color, fb.color),
      command: coalesceString(item.command, fb.command),
      file: coalesceString(item.file, fb.file),
      snippet: normalizeSnippet(item.snippet, fb.snippet),
      x: coalesceNumber(item.x, fb.x),
      y: coalesceNumber(item.y, fb.y),
    }
  })
}
