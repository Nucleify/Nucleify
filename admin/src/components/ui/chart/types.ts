export type Ctx = {
  // Component state shared with extracted functions.
  [key: string]: any
}

export interface ChartProps {
  type: 'bar' | 'line' | 'pie' | 'doughnut' | 'radar' | 'polarArea'
  data: Record<string, unknown> | null
  options: Record<string, unknown>
  height: string | number
  width: string | number
}
