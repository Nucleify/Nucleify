export function slugifyFileName(title: string, ext: 'html' | 'pdf'): string {
  const base = title
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\(pl\)/g, 'pl')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
  return `${base || 'document'}.${ext}`
}
