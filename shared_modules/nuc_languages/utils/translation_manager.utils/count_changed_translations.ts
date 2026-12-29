export function countChangedTranslations(
  editValues: Record<number, string>,
  originalValues: Record<number, string>
): number {
  return Object.entries(editValues).reduce(
    (count, [idStr, value]) =>
      value !== originalValues[Number(idStr)] ? count + 1 : count,
    0
  )
}
