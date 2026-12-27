export const GATEWAY_READY_RESPONSE = Object.freeze({
  data: { message: 'Supabase API gateway ready.' },
})

export const TEST_RESPONSE = Object.freeze({
  message: 'Hello World',
})

export const CONFIG_MISSING_ERROR = Object.freeze({
  statusCode: 503,
  statusMessage: 'Supabase is not configured.',
  data: {
    error:
      'Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in the monorepo .env (see web/.config/.env.example).',
  },
})
