export type DonutArc = {
  id: string
  label: string
  d: string
  color: string
}

export type ArcInput = {
  id: string
  label: string
  color: string
  sweep: number
}

export type WebShareSlice = { id: string; label: string; pct: number }

export type WebShareGroup = {
  id: string
  label: string
  color: string
  sliceIds: readonly string[]
}
