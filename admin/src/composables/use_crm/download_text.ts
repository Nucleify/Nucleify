export function downloadText(
  content: string,
  filename: string,
  type = 'text/plain'
): void {
  if (typeof document === 'undefined') return
  const url = URL.createObjectURL(new Blob([content], { type }))
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}
