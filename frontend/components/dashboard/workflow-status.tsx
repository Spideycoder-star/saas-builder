import { clsx } from 'clsx'
import { Check, Loader2, X } from 'lucide-react'
import type { TaskType, TaskStatus, ProjectStatus } from '@/types'

interface Step {
  type: TaskType
  label: string
  description: string
}

const steps: Step[] = [
  { type: 'research', label: 'Market Research', description: 'AI analyzes your idea' },
  { type: 'approval', label: 'Your Approval', description: 'Review and approve' },
  { type: 'build', label: 'Building App', description: 'Generating your SaaS' },
  { type: 'deploy', label: 'Deploy', description: 'Going live on Cloudflare' },
]

function getStepState(
  index: number,
  projectStatus: ProjectStatus,
  tasks: { type: TaskType; status: TaskStatus }[],
): 'pending' | 'active' | 'completed' | 'failed' {
  const task = tasks.find((t) => t.type === steps[index].type)

  if (task?.status === 'completed') return 'completed'
  if (task?.status === 'failed') return 'failed'
  if (task?.status === 'running') return 'active'

  const typeOrder: ProjectStatus[] = ['draft', 'researching', 'awaiting_approval', 'building', 'deploying', 'live', 'failed']
  const currentIndex = typeOrder.indexOf(projectStatus)

  if (index < currentIndex) return 'completed'
  if (index === currentIndex) return 'active'
  return 'pending'
}

export function WorkflowStatus({
  projectStatus,
  tasks = [],
}: {
  projectStatus: ProjectStatus
  tasks: { type: TaskType; status: TaskStatus }[]
}) {
  return (
    <div className="space-y-0">
      {steps.map((step, i) => {
        const state = getStepState(i, projectStatus, tasks)

        return (
          <div key={step.type} className="relative flex gap-4 pb-8 last:pb-0">
            {i < steps.length - 1 && (
              <div
                className={clsx(
                  'step-line',
                  state === 'completed' && 'bg-green-500/50',
                )}
              />
            )}
            <div
              className={clsx(
                'step-circle',
                state === 'active' && 'active',
                state === 'completed' && 'completed',
                state === 'failed' && 'border-red-500 bg-red-500/10 text-red-500',
              )}
            >
              {state === 'completed' && <Check className="h-4 w-4" />}
              {state === 'active' && <Loader2 className="h-4 w-4 animate-spin" />}
              {state === 'failed' && <X className="h-4 w-4" />}
              {state === 'pending' && i + 1}
            </div>
            <div className="pt-1">
              <p className="text-sm font-medium">{step.label}</p>
              <p className="text-xs text-muted-foreground">{step.description}</p>
            </div>
          </div>
        )
      })}
    </div>
  )
}
