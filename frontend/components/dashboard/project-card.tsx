import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { ExternalLink, Loader2 } from 'lucide-react'
import type { Project, ProjectStatus } from '@/types'

const statusLabels: Record<ProjectStatus, { label: string; variant: 'default' | 'success' | 'warning' | 'danger' | 'info' }> = {
  draft: { label: 'Draft', variant: 'default' },
  researching: { label: 'Researching', variant: 'info' },
  awaiting_approval: { label: 'Awaiting Approval', variant: 'warning' },
  building: { label: 'Building', variant: 'info' },
  deploying: { label: 'Deploying', variant: 'info' },
  live: { label: 'Live', variant: 'success' },
  failed: { label: 'Failed', variant: 'danger' },
}

export function ProjectCard({ project }: { project: Project }) {
  const status = statusLabels[project.status]

  return (
    <Card variant="interactive">
      <CardHeader className="flex-row items-center justify-between space-y-0">
        <CardTitle className="text-base">
          {project.research?.brand.name || 'Untitled Project'}
        </CardTitle>
        <Badge variant={status.variant}>{status.label}</Badge>
      </CardHeader>
      <CardContent>
        <p className="mb-3 line-clamp-2 text-sm text-muted-foreground">
          {project.idea_text}
        </p>
        <div className="flex items-center gap-4 text-xs text-muted-foreground">
          {project.deploy_url && (
            <a
              href={`${process.env.NEXT_PUBLIC_API_URL}/sites/${project.deploy_url}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-blue-400 hover:underline"
            >
              <ExternalLink className="h-3 w-3" />
              Live site
            </a>
          )}
          {project.status === 'researching' || project.status === 'building' || project.status === 'deploying' ? (
            <span className="inline-flex items-center gap-1">
              <Loader2 className="h-3 w-3 animate-spin" />
              In progress...
            </span>
          ) : null}
          <span>{new Date(project.created_at).toLocaleDateString()}</span>
        </div>
      </CardContent>
    </Card>
  )
}
