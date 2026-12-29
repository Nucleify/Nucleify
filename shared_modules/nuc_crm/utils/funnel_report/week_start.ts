/** Monday (UTC) of the week a lead arrived, as YYYY-MM-DD. */
export function weekStart(iso: string): string {
  const date = new Date(iso)
  const offset = (date.getUTCDay() + 6) % 7
  date.setUTCDate(date.getUTCDate() - offset)
  return date.toISOString().slice(0, 10)
}
