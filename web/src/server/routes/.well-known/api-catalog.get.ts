import { defineEventHandler, setResponseHeaders } from 'h3'

export default defineEventHandler((event) => {
  setResponseHeaders(event, {
    'Content-Type': 'application/linkset+json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Cache-Control': 'public, max-age=3600',
  })

  return JSON.stringify(
    {
      linkset: [
        {
          anchor: 'https://nucleify.io/api',
          'service-desc': [
            {
              href: 'https://nucleify.io/openapi.json',
              type: 'application/openapi+json',
            },
          ],
          'service-doc': [
            {
              href: 'https://docs.nucleify.io',
              type: 'text/html',
            },
          ],
          status: [
            {
              href: 'https://nucleify.io/api/health',
              type: 'application/json',
            },
          ],
        },
      ],
    },
    null,
    2
  )
})
