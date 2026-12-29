export type Ctx = {
  // Component state shared with extracted functions.
  [key: string]: any
}

export type DashboardWidgetFrameEmit = {
  (event: 'move', dir: -1 | 1): void
  (event: 'toggle-span'): void
  (event: 'toggle-hidden'): void
  (event: 'dragstart'): void
  (event: 'drop'): void
  (event: 'dragend'): void
}
