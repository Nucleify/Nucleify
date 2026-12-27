export function formatDay(day: string) {
  try {
    return new Date(`${day}T00:00:00Z`).toLocaleDateString(undefined, {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
    })
  } catch {
    return day
  }
}
