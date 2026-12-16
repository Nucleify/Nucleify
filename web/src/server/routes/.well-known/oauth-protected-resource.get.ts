export default defineEventHandler((event) => {
  const origin = getRequestURL(event).origin

  setResponseHeader(event, 'Content-Type', 'application/json; charset=utf-8')
  setResponseHeader(event, 'Cache-Control', 'public, max-age=3600')

  return {
    resource: origin,
    authorization_servers: [origin],
    scopes_supported: ['read', 'write'],
  }
})
