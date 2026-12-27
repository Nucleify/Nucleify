export function formatLeadAge(createdAt: string, now = new Date()): string {
  const minutes = Math.max(
    0,
    Math.floor((now.getTime() - new Date(createdAt).getTime()) / 60_000)
  )
  if (minutes < 60) return `${minutes} min ago`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours} h ago`
  return `${Math.floor(hours / 24)} d ago`
}
