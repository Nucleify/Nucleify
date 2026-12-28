export type ToastSeverityType = 'success' | 'info' | 'warn' | 'error'

export interface ToastInstance {
  add: (opts: {
    severity: ToastSeverityType
    summary: string
    life: number
  }) => void
}
