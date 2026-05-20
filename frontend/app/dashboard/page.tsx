'use client'

import { useEffect, useState, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { getSupabase } from '@/lib/supabase'
import { getProject, getProjects, approveProject, getTasks } from '@/lib/api'
import { ProjectCard } from '@/components/dashboard/project-card'
import { WorkflowStatus } from '@/components/dashboard/workflow-status'
import { ResearchPanel } from '@/components/dashboard/research-panel'
import { ApprovalModal } from '@/components/dashboard/approval-modal'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { ArrowLeft, ExternalLink, Loader2, Plus } from 'lucide-react'
import type { Project, Task, ProjectStatus } from '@/types'

const statusLabels: Record<ProjectStatus, { label: string; variant: 'default' | 'success' | 'warning' | 'danger' | 'info' }> = {
  draft: { label: 'Draft', variant: 'default' },
  researching: { label: 'Researching', variant: 'info' },
  awaiting_approval: { label: 'Awaiting Approval', variant: 'warning' },
  building: { label: 'Building', variant: 'info' },
  deploying: { label: 'Deploying', variant: 'info' },
  live: { label: 'Live', variant: 'success' },
  failed: { label: 'Failed', variant: 'danger' },
}

function DashboardInner() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const projectId = searchParams.get('id')

  const [projects, setProjects] = useState<Project[]>([])
  const [project, setProject] = useState<Project | null>(null)
  const [tasks, setTasks] = useState<Task[]>([])
  const [loading, setLoading] = useState(true)
  const [approving, setApproving] = useState(false)

  useEffect(() => {
    init()
  }, [projectId])

  async function init() {
    const session = await getSupabase().auth.getSession()
    if (!session.data.session) {
      router.push('/')
      return
    }

    const token = session.data.session.access_token

    try {
      if (projectId) {
        const [projectData, tasksData] = await Promise.all([
          getProject(projectId, token),
          getTasks(projectId, token),
        ])
        setProject(projectData)
        setTasks(tasksData)
      } else {
        const data = await getProjects(token)
        setProjects(data)
      }
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  // Poll for updates when viewing a project detail
  useEffect(() => {
    if (!projectId || !project) return

    const activeStatuses: ProjectStatus[] = ['draft', 'researching', 'building', 'deploying']
    if (!activeStatuses.includes(project.status)) return

    const interval = setInterval(async () => {
      const session = await getSupabase().auth.getSession()
      if (!session.data.session) return

      try {
        const [projectData, tasksData] = await Promise.all([
          getProject(projectId, session.data.session.access_token),
          getTasks(projectId, session.data.session.access_token),
        ])
        setProject(projectData)
        setTasks(tasksData)
      } catch {}
    }, 5000)

    return () => clearInterval(interval)
  }, [projectId, project?.status])

  async function handleApprove() {
    setApproving(true)
    const session = await getSupabase().auth.getSession()
    if (!session.data.session || !projectId) return

    try {
      const updated = await approveProject(projectId, session.data.session.access_token)
      setProject(updated)
    } catch (err) {
      console.error(err)
    } finally {
      setApproving(false)
    }
  }

  // --- List View ---
  if (!projectId) {
    return (
      <div className="min-h-screen">
        <header className="border-b">
          <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4">
            <Link href="/" className="text-sm font-bold">SaaS Builder</Link>
            <Link href="/" className="text-sm text-muted-foreground hover:text-foreground">New Idea</Link>
          </div>
        </header>
        <main className="mx-auto max-w-6xl px-4 py-8">
          <div className="mb-8 flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold">Projects</h1>
              <p className="text-sm text-muted-foreground">Your SaaS ideas and their deployment status</p>
            </div>
            <Link href="/">
              <Button><Plus className="mr-2 h-4 w-4" />New Project</Button>
            </Link>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-20">
              <div className="h-8 w-8 animate-spin rounded-full border-4 border-border border-t-primary" />
            </div>
          ) : projects.length === 0 ? (
            <div className="rounded-xl border py-20 text-center">
              <p className="text-muted-foreground">No projects yet</p>
              <Link href="/"><Button variant="outline" className="mt-4">Create your first project</Button></Link>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {projects.map((p) => (
                <Link key={p.id} href={`/dashboard?id=${p.id}`}>
                  <ProjectCard project={p} />
                </Link>
              ))}
            </div>
          )}
        </main>
      </div>
    )
  }

  // --- Detail View ---
  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    )
  }

  if (!project) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-muted-foreground">Project not found</p>
      </div>
    )
  }

  const status = statusLabels[project.status]

  return (
    <div className="min-h-screen">
      <header className="border-b">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4">
          <div className="flex items-center gap-4">
            <Link href="/dashboard" className="text-sm text-muted-foreground hover:text-foreground">
              <ArrowLeft className="mr-1 inline h-4 w-4" />
              Back
            </Link>
            <span className="text-sm font-bold">
              {project.research?.brand.name || 'Loading...'}
            </span>
            <Badge variant={status.variant}>{status.label}</Badge>
          </div>
          {project.deploy_url && (
            <a href={`${process.env.NEXT_PUBLIC_API_URL}/sites/${project.deploy_url}`} target="_blank" rel="noopener noreferrer">
              <Button variant="outline" size="sm">
                <ExternalLink className="mr-2 h-4 w-4" />View Live
              </Button>
            </a>
          )}
        </div>
      </header>

      <main className="mx-auto grid max-w-6xl grid-cols-1 gap-8 px-4 py-8 lg:grid-cols-[300px_1fr]">
        <aside>
          <div className="rounded-xl border p-4">
            <h2 className="mb-4 text-sm font-medium">Progress</h2>
            <WorkflowStatus projectStatus={project.status} tasks={tasks} />
          </div>
          {project.error && (
            <div className="mt-4 rounded-xl border border-red-500/20 bg-red-500/5 p-4">
              <p className="text-xs font-medium text-red-500">Error</p>
              <p className="text-xs text-muted-foreground">{project.error}</p>
            </div>
          )}
        </aside>

        <div>
          <div className="mb-6">
            <h2 className="text-lg font-semibold">Original Idea</h2>
            <p className="text-sm text-muted-foreground">{project.idea_text}</p>
          </div>

          {project.research && <ResearchPanel research={project.research} />}

          {project.status === 'researching' && (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="mr-2 h-5 w-5 animate-spin" />
              <span className="text-sm text-muted-foreground">Researching your idea...</span>
            </div>
          )}

          {project.status === 'awaiting_approval' && (
            <ApprovalModal onApprove={handleApprove} loading={approving} />
          )}

          {project.deploy_url && (
            <div className="mt-6 rounded-xl border border-green-500/20 bg-green-500/5 p-6 text-center">
              <p className="text-lg font-semibold text-green-500">Deployed!</p>
              <a href={`${process.env.NEXT_PUBLIC_API_URL}/sites/${project.deploy_url}`} target="_blank" rel="noopener noreferrer"
                 className="mt-2 inline-flex items-center gap-1 text-sm text-blue-400 hover:underline">
                {`${process.env.NEXT_PUBLIC_API_URL}/sites/${project.deploy_url}`}
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          )}
        </div>
      </main>
    </div>
  )
}

export default function DashboardPage() {
  return (
    <Suspense fallback={
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-border border-t-primary" />
      </div>
    }>
      <DashboardInner />
    </Suspense>
  )
}
