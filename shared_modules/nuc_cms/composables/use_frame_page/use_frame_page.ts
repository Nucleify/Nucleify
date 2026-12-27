import { useState } from 'nuxt/app'

import type { FramePageConfig } from './types'

export function useFramePage() {
  return useState<FramePageConfig>('nuc-frame-page', () => ({
    sections: [],
    railAriaLabel: 'Sections',
    variant: 'auto',
    pending: false,
    template: 'rail',
    enableIris: true,
    showMenu: false,
    menuSlug: 'primary',
    showRail: true,
    showShear: true,
    showFooter: true,
    footerMenuSlug: '',
    footerTemplate: 'home',
  }))
}
