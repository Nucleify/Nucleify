export function taxonomyBadge(taxonomy: string): string {
  if (taxonomy === 'category') return 'Category'
  if (taxonomy === 'tag') return 'Tag'
  if (!taxonomy) return 'Term'
  return taxonomy.charAt(0).toUpperCase() + taxonomy.slice(1)
}
