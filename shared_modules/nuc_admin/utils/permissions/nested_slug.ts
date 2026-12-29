export function nestedSlug(
  nested: { slug?: string } | { slug?: string }[] | null | undefined
): string | undefined {
  if (Array.isArray(nested)) return nested[0]?.slug
  return nested?.slug
}
