import { defineEventHandler } from 'h3'
import { handleApiGatewayEvent } from '../gateway_dispatch_event'

/** Bare `/api`: `api/[...slug].ts` does not match it, so the `/[lang]` page would. */
export default defineEventHandler(handleApiGatewayEvent)
