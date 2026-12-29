export interface CrmBreakdownBarItem {
  key: string
  label: string
  count: number
  sharePct?: number
  color?: string
  valueUsd?: number
}

export interface CrmBreakdownBarsProps {
  items: CrmBreakdownBarItem[]
  showShare?: boolean
  showValue?: boolean
  emptyLabel?: string
}
