import { sectionBindName } from './section_bind_name'
import type { CmsSectionEmitEntry } from './types'

export function emitEntry(
  type: string,
  webComponentKey: string
): CmsSectionEmitEntry {
  return {
    type,
    importPath: `../${webComponentKey}/index`,
    bind: sectionBindName(webComponentKey),
  }
}
