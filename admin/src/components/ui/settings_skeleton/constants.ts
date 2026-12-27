import type { SettingsSkeletonPanel } from './types'

export const SETTINGS_SKELETON_PANELS: SettingsSkeletonPanel[] = [
  {
    title: 'Profile',
    titleWidth: '4rem',
    fields: [
      {
        label: '3rem',
        variant: 'text' as const,
        width: '12rem',
        height: '1rem',
      },
      { label: '5.5rem' },
      { label: '3.25rem' },
      { label: '4rem', variant: 'button' as const, width: '5rem' },
    ],
  },
  {
    title: 'Security',
    titleWidth: '4.5rem',
    fields: [
      { label: '6rem' },
      { label: '7rem', variant: 'button' as const, width: '8.5rem' },
    ],
  },
  {
    title: 'Preferences',
    titleWidth: '6rem',
    fields: [
      { label: '3.5rem', variant: 'chip' as const, width: '5rem' },
      { label: '4rem', variant: 'chip' as const, width: '6.5rem' },
    ],
  },
]
