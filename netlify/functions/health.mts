import type { Config } from '@netlify/functions'
import { MODEL, classifyError, verifyConnection } from '../lib/ai.mts'

// Reports "ready" only after the model has really answered. A success is shared for
// one minute so page views don't each cost a model call; failures are never cached.
export default async () => {
  try {
    await verifyConnection()
    return Response.json(
      { status: 'ready', model: MODEL, verifiedAt: new Date().toISOString() },
      {
        headers: {
          'Cache-Control': 'public, max-age=0, must-revalidate',
          'Netlify-CDN-Cache-Control': 'public, max-age=60, durable',
        },
      },
    )
  } catch (error) {
    const { code } = classifyError(error)
    console.error(`AI health check failed [${code}]`, error)
    return Response.json({ status: 'unavailable', error: code }, { status: 503, headers: { 'Cache-Control': 'no-store' } })
  }
}

export const config: Config = { path: '/api/health', method: 'GET' }
