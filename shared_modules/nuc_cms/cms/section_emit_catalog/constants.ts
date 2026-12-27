import { emitEntry } from './emit_entry'
import type { CmsSectionEmitEntry, CmsSectionLazyEntry } from './types'
import {
  defaultSectionWidgets,
  SOLID_SYNC_SECTION_TYPES,
} from '../default_section_widgets'

/** Derived from {@link defaultSectionWidgets} — do not hand-maintain a parallel list. */
export const CMS_SECTION_EMIT: CmsSectionEmitEntry[] =
  defaultSectionWidgets.map((w) => emitEntry(w.type, w.webComponentKey))

export const CMS_SECTION_EMIT_SOLID_SYNC: CmsSectionEmitEntry[] =
  CMS_SECTION_EMIT.filter((e) => SOLID_SYNC_SECTION_TYPES.has(e.type))

export const CMS_SECTION_EMIT_SOLID_LAZY: CmsSectionLazyEntry[] =
  CMS_SECTION_EMIT.filter((e) => !SOLID_SYNC_SECTION_TYPES.has(e.type)).map(
    ({ type, importPath }) => ({ type, importPath })
  )
