/** Adds Monday–Friday days, keeping the UTC time; public holidays are not modeled. */
export function replyDueAt(createdAt: string, businessDays = 1): Date {
  const due = new Date(createdAt)
  let remaining = Math.max(1, Math.round(businessDays))
  while (remaining > 0) {
    due.setUTCDate(due.getUTCDate() + 1)
    if (due.getUTCDay() !== 0 && due.getUTCDay() !== 6) remaining--
  }
  return due
}
