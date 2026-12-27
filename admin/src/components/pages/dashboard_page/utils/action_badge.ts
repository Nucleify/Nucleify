export function actionBadge(action: string) {
  const a = action.toLowerCase()
  if (a.includes('publish')) return 'publish'
  if (a.includes('trash')) return 'trash'
  if (a.includes('save')) return 'save'
  return action.slice(0, 12)
}
