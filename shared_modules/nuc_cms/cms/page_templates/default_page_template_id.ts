import { DEFAULT_PAGE_TEMPLATE_ID } from './constants'
import { byId, templates } from './state'

export function defaultPageTemplateId(): string {
  return byId.has(DEFAULT_PAGE_TEMPLATE_ID)
    ? DEFAULT_PAGE_TEMPLATE_ID
    : (templates[0]?.id ?? DEFAULT_PAGE_TEMPLATE_ID)
}
