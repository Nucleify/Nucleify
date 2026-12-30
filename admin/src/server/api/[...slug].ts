import { defineEventHandler } from 'h3'
import { handleApiGatewayEvent } from '../gateway_dispatch_event'

export default defineEventHandler(handleApiGatewayEvent)
