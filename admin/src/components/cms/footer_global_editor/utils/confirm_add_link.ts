import type { Ctx } from '../types'

import { flashToast } from '@shared_modules'

export function confirmAddLink(ctx: Ctx) {
  const label = ctx.draftLabel.value.trim()
  const href = ctx.draftHref.value.trim()
  if (!label) {
    flashToast('Enter a label for this link.', 'error')
    return
  }
  if (!href) {
    flashToast('Enter a URL for this link.', 'error')
    return
  }
  if (!ctx.isValidFooterHref(href)) {
    flashToast('Use a full URL (https://…) or a site path starting with /.', 'error')
    return
  }
  // Empty rows are stripped by normalizeFooterGlobalData — only persist filled links.
  ctx.patchActive({
    links: [...ctx.activeLinks.value, { label, href }],
  })
  flashToast('Link added.', 'success')
  ctx.closeAddLink()
}
