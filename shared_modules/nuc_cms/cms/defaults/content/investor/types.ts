export type NucInvestorSectionId =
  | 'intro'
  | 'thesis'
  | 'savings'
  | 'wedge'
  | 'surface'
  | 'ask'

export interface NucInvestorShellArc {
  id: string
  label: string
  d: string
  color: string
}
