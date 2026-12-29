export function ownerInitials(owner: string): string {
  if (!owner || owner === 'Unassigned') return '-'
  return owner
    .replace(/@.*$/, '')
    .split(/[\s._-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('')
}
