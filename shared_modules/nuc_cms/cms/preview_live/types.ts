import type { PREVIEW_READY_TYPE, PREVIEW_UPDATE_TYPE } from './constants'
import type { PageSection } from '../validate_layout'

export type PreviewLivePayload = {
  sections: PageSection[]
  title?: string
  slug?: string
  template?: string
  enableIris?: boolean
  showMenu?: boolean
  menuSlug?: string
  showRail?: boolean
  showShear?: boolean
  showFooter?: boolean
  footerMenuSlug?: string
  footerTemplate?: string
}

export type PreviewReadyMessage = {
  type: typeof PREVIEW_READY_TYPE
}

export type PreviewUpdateMessage = {
  type: typeof PREVIEW_UPDATE_TYPE
  payload: PreviewLivePayload
}
