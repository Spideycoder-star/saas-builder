import { type Env } from './lib/supabase'
import {
  createProject,
  getProjects,
  getProject,
  approveProject,
  getTasks,
  serveSite,
} from './routes/projects'

type RouteHandler = (
  request: Request,
  env: Env,
  ctx: ExecutionContext,
  params: Record<string, string>,
) => Response | Promise<Response>

interface Route {
  method: string
  pattern: RegExp
  paramNames: string[]
  handler: RouteHandler
}

function compileRoute(path: string): { pattern: RegExp; paramNames: string[] } {
  const paramNames: string[] = []
  const pattern = path.replace(/:([a-zA-Z_]+)/g, (_, name) => {
    paramNames.push(name)
    return '([^/]+)'
  })
  return { pattern: new RegExp(`^${pattern}$`), paramNames }
}

function matchRoute(
  method: string,
  url: URL,
  routes: Route[],
): { handler: RouteHandler; params: Record<string, string> } | null {
  const pathname = url.pathname.replace(/\/$/, '') || '/'

  for (const route of routes) {
    if (route.method !== '*' && route.method !== method) continue
    const match = pathname.match(route.pattern)
    if (match) {
      const params: Record<string, string> = {}
      route.paramNames.forEach((name, i) => {
        params[name] = decodeURIComponent(match[i + 1])
      })
      return { handler: route.handler, params }
    }
  }
  return null
}

const routes: Route[] = [
  {
    method: 'GET',
    ...compileRoute('/api/health'),
    handler: () => new Response(JSON.stringify({ status: 'ok' }), { headers: { 'Content-Type': 'application/json' } }),
  },
  { method: 'POST', ...compileRoute('/api/projects'), handler: createProject },
  { method: 'GET', ...compileRoute('/api/projects'), handler: getProjects },
  { method: 'GET', ...compileRoute('/api/projects/:id'), handler: getProject },
  { method: 'POST', ...compileRoute('/api/projects/:id/approve'), handler: approveProject },
  { method: 'GET', ...compileRoute('/api/projects/:id/tasks'), handler: getTasks },
  { method: 'GET', ...compileRoute('/sites/:id'), handler: serveSite },
]

function addCors(response: Response, origin: string): Response {
  response.headers.set('Access-Control-Allow-Origin', origin)
  response.headers.set('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
  response.headers.set('Access-Control-Allow-Headers', 'Content-Type, Authorization')
  return response
}

export default {
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url)
    const origin = request.headers.get('Origin') || '*'

    if (request.method === 'OPTIONS') {
      return addCors(new Response(null, { status: 204 }), origin)
    }

    const match = matchRoute(request.method, url, routes)

    if (!match) {
      return addCors(
        new Response(JSON.stringify({ error: 'Not found' }), {
          status: 404,
          headers: { 'Content-Type': 'application/json' },
        }),
        origin,
      )
    }

    try {
      const response = await match.handler(request, env, ctx, match.params)
      return addCors(response, origin)
    } catch (err) {
      console.error('Unhandled error:', err)
      const message = err instanceof Error ? err.message : 'Internal server error'
      return addCors(
        new Response(JSON.stringify({ error: message }), {
          status: 500,
          headers: { 'Content-Type': 'application/json' },
        }),
        origin,
      )
    }
  },
}
