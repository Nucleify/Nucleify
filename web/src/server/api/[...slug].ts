import { defineEventHandler } from 'h3'

import { handleApiGatewayEvent } from '../nuc_server'

export default defineEventHandler(handleApiGatewayEvent)
