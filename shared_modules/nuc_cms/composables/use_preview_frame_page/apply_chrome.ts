import type { FrameVariant, useFramePage } from '../use_frame_page'

export function applyChrome(
  frame: ReturnType<typeof useFramePage>,
  chrome: {
    enableIris: boolean
    showMenu: boolean
    menuSlug: string
    showRail: boolean
    showShear: boolean
    showFooter: boolean
    footerMenuSlug: string
    footerTemplate: string
    template: string
    variant: FrameVariant
  }
) {
  if (frame.value.enableIris !== chrome.enableIris) {
    frame.value.enableIris = chrome.enableIris
  }
  if (frame.value.showMenu !== chrome.showMenu) {
    frame.value.showMenu = chrome.showMenu
  }
  if (frame.value.menuSlug !== chrome.menuSlug) {
    frame.value.menuSlug = chrome.menuSlug
  }
  if (frame.value.showRail !== chrome.showRail) {
    frame.value.showRail = chrome.showRail
  }
  if (frame.value.showShear !== chrome.showShear) {
    frame.value.showShear = chrome.showShear
  }
  if (frame.value.showFooter !== chrome.showFooter) {
    frame.value.showFooter = chrome.showFooter
  }
  if (frame.value.footerMenuSlug !== chrome.footerMenuSlug) {
    frame.value.footerMenuSlug = chrome.footerMenuSlug
  }
  if (frame.value.footerTemplate !== chrome.footerTemplate) {
    frame.value.footerTemplate = chrome.footerTemplate
  }
  if (frame.value.template !== chrome.template) {
    frame.value.template = chrome.template
  }
  if (frame.value.variant !== chrome.variant) {
    frame.value.variant = chrome.variant
  }
  frame.value.pending = false
}
