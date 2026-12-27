import { isPlainObject } from './is_plain_object'

/** Admin edits the working copy: unpublished edits win over the live `data`. */
export function toAdminRow(
  row: Record<string, unknown>
): Record<string, unknown> {
  const { draft_data: draft, ...rest } = row
  const hasDraft = isPlainObject(draft)
  return { ...rest, data: hasDraft ? draft : rest.data, has_draft: hasDraft }
}
