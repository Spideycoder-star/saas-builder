import { getSupabase, type Env } from '../lib/supabase'
import { runResearch } from '../lib/groq'
import { generateSiteFiles } from '../lib/templates'
import type { ResearchOutput, TaskType, TaskStatus } from '../lib/types'

function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json' },
  })
}

function error(message: string, status = 400): Response {
  return json({ error: message }, status)
}

async function getUserId(request: Request, env: Env): Promise<string | null> {
  const auth = request.headers.get('Authorization')
  if (!auth?.startsWith('Bearer ')) return null

  const token = auth.slice(7)
  const supabase = getSupabase(env)
  const { data } = await supabase.auth.getUser(token)
  return data?.user?.id || null
}

// --- POST /api/projects ---
export async function createProject(
  request: Request,
  env: Env,
  ctx: ExecutionContext,
  _params: Record<string, string>,
): Promise<Response> {
  const userId = await getUserId(request, env)
  if (!userId) return error('Unauthorized', 401)

  const body = (await request.json()) as { idea_text?: string }
  if (!body.idea_text?.trim()) return error('idea_text is required')

  const supabase = getSupabase(env)

  const { data: project, error: insertError } = await supabase
    .from('projects')
    .insert({ user_id: userId, idea_text: body.idea_text.trim(), status: 'researching' })
    .select()
    .single()

  if (insertError || !project) {
    return error('Failed to create project', 500)
  }

  ctx.waitUntil(runResearchAsync(env, project.id, body.idea_text.trim()))
  return json(project, 201)
}

async function runResearchAsync(env: Env, projectId: string, ideaText: string) {
  const supabase = getSupabase(env)
  try {
    await createTaskRow(env, projectId, 'research')
    const research = await runResearch(ideaText, env.GROQ_API_KEY)
    await supabase
      .from('projects')
      .update({ research, status: 'awaiting_approval' })
      .eq('id', projectId)
    await completeTaskRow(env, projectId, 'research', research)
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Research failed'
    await supabase.from('projects').update({ status: 'failed', error: msg }).eq('id', projectId)
    await failTaskRow(env, projectId, 'research', msg)
  }
}

// --- GET /api/projects ---
export async function getProjects(
  request: Request,
  env: Env,
  _ctx: ExecutionContext,
  _params: Record<string, string>,
): Promise<Response> {
  const userId = await getUserId(request, env)
  if (!userId) return error('Unauthorized', 401)

  const supabase = getSupabase(env)
  const { data, error: err } = await supabase
    .from('projects')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })

  if (err) return error('Failed to fetch projects', 500)
  return json(data || [])
}

// --- GET /api/projects/:id ---
export async function getProject(
  request: Request,
  env: Env,
  _ctx: ExecutionContext,
  params: Record<string, string>,
): Promise<Response> {
  const userId = await getUserId(request, env)
  if (!userId) return error('Unauthorized', 401)

  const supabase = getSupabase(env)
  const { data, error: err } = await supabase
    .from('projects')
    .select('*')
    .eq('id', params.id)
    .eq('user_id', userId)
    .single()

  if (err || !data) return error('Project not found', 404)
  return json(data)
}

// --- POST /api/projects/:id/approve ---
export async function approveProject(
  request: Request,
  env: Env,
  ctx: ExecutionContext,
  params: Record<string, string>,
): Promise<Response> {
  const userId = await getUserId(request, env)
  if (!userId) return error('Unauthorized', 401)

  const supabase = getSupabase(env)

  const { data: project, error: fetchError } = await supabase
    .from('projects')
    .select('*')
    .eq('id', params.id)
    .eq('user_id', userId)
    .single()

  if (fetchError || !project) return error('Project not found', 404)
  if (project.status !== 'awaiting_approval') return error('Project is not awaiting approval', 400)
  if (!project.research) return error('No research data available', 400)

  await supabase.from('projects').update({ status: 'building' }).eq('id', params.id)

  ctx.waitUntil(
    buildAndDeployAsync(env, project.id, project.research as unknown as ResearchOutput),
  )

  const { data: updated } = await supabase.from('projects').select('*').eq('id', params.id).single()
  return json(updated)
}

async function buildAndDeployAsync(env: Env, projectId: string, research: ResearchOutput) {
  const supabase = getSupabase(env)

  try {
    await createTaskRow(env, projectId, 'build')
    const files = generateSiteFiles(research)
    const htmlContent = files.find((f) => f.path === 'index.html')?.content || ''
    await completeTaskRow(env, projectId, 'build', { filesGenerated: files.map((f) => f.path) })

    // Store HTML in research JSON and set deploy URL to point to our Worker
    const researchWithSite = {
      ...research,
      _site_html: htmlContent,
    }

    await createTaskRow(env, projectId, 'deploy')

    await supabase
      .from('projects')
      .update({
        status: 'live',
        research: researchWithSite,
        deploy_url: projectId, // frontend will construct full URL as /sites/{id}
      })
      .eq('id', projectId)

    await completeTaskRow(env, projectId, 'deploy', { url: `/sites/${projectId}` })
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Build failed'
    await supabase.from('projects').update({ status: 'failed', error: msg }).eq('id', projectId)
    await failTaskRow(env, projectId, 'deploy', msg)
  }
}

// --- GET /sites/:id (public, no auth) ---
export async function serveSite(
  _request: Request,
  env: Env,
  _ctx: ExecutionContext,
  params: Record<string, string>,
): Promise<Response> {
  const supabase = getSupabase(env)
  const { data, error: err } = await supabase
    .from('projects')
    .select('research, status')
    .eq('id', params.id)
    .single()

  if (err || !data || data.status !== 'live') {
    return new Response('Site not found', { status: 404 })
  }

  const research = data.research as unknown as Record<string, unknown>
  const html = research?.['_site_html'] as string | undefined

  if (!html) {
    return new Response('Site content not available', { status: 404 })
  }

  return new Response(html, {
    headers: { 'Content-Type': 'text/html; charset=utf-8' },
  })
}

// --- GET /api/projects/:id/tasks ---
export async function getTasks(
  request: Request,
  env: Env,
  _ctx: ExecutionContext,
  params: Record<string, string>,
): Promise<Response> {
  const userId = await getUserId(request, env)
  if (!userId) return error('Unauthorized', 401)

  const supabase = getSupabase(env)
  const { data, error: err } = await supabase
    .from('tasks')
    .select('*')
    .eq('project_id', params.id)
    .order('created_at', { ascending: true })

  if (err) return error('Failed to fetch tasks', 500)
  return json(data || [])
}

// --- Task helpers ---
async function createTaskRow(env: Env, projectId: string, type: TaskType) {
  await getSupabase(env).from('tasks').insert({
    project_id: projectId,
    type,
    status: 'running' as TaskStatus,
  })
}

async function completeTaskRow(env: Env, projectId: string, type: TaskType, output: unknown) {
  await getSupabase(env)
    .from('tasks')
    .update({ status: 'completed' as TaskStatus, output })
    .eq('project_id', projectId)
    .eq('type', type)
}

async function failTaskRow(env: Env, projectId: string, type: TaskType, errMsg: string) {
  await getSupabase(env)
    .from('tasks')
    .update({ status: 'failed' as TaskStatus, error: errMsg })
    .eq('project_id', projectId)
    .eq('type', type)
}
