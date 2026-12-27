/**
 * MEERA ENTERPRISE — Cloudflare Worker Entry Point
 * Routes /api/* to the D1 + R2 API handler, and serves Vite dist/ via Static Assets
 * for all storefront & /admin SPA routes.
 */
import { onRequest } from './functions/api/[[path]].js'

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url)

    if (url.pathname.startsWith('/api/')) {
      const subPath = url.pathname.slice('/api/'.length).replace(/\/+$/, '')
      const segments = subPath ? subPath.split('/') : []
      return onRequest({
        request,
        env,
        params: { path: segments },
        waitUntil: (p) => ctx.waitUntil(p),
      })
    }

    // Serve Vite SPA & static assets
    if (env.ASSETS) {
      return env.ASSETS.fetch(request)
    }

    return new Response('Assets binding missing', { status: 500 })
  },
}
