import type { Ctx } from './context'

export function confirmAddLink(ctx: Ctx) {
  const label = ctx.draftLabel.value.trim()
  const href = ctx.draftHref.value.trim()
  if (!label) {
    ctx.toast.error('Enter a label for this link.')
    return
  }
  if (!href) {
    ctx.toast.error('Enter a URL for this link.')
    return
  }
  if (!ctx.isValidFooterHref(href)) {
    ctx.toast.error(
      'Use a full URL (https://…) or a site path starting with /.'
    )
    return
  }
  // Empty rows are stripped by normalizeFooterGlobalData — only persist filled links.
  ctx.patchActive({
    links: [...ctx.activeLinks.value, { label, href }],
  })
  ctx.toast.success('Link added.')
  ctx.closeAddLink()
}
