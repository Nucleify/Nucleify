export type SettingsSkeletonField = {
  label: string
  variant?: 'text' | 'button' | 'chip'
  width?: string
  height?: string
}

export type SettingsSkeletonPanel = {
  title: string
  titleWidth: string
  fields: SettingsSkeletonField[]
}
