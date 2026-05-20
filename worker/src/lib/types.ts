export type ProjectStatus =
  | 'draft'
  | 'researching'
  | 'awaiting_approval'
  | 'building'
  | 'deploying'
  | 'live'
  | 'failed'

export type TaskType = 'research' | 'approval' | 'build' | 'deploy'
export type TaskStatus = 'pending' | 'running' | 'completed' | 'failed'

export interface ResearchOutput {
  brand: {
    name: string
    tagline: string
    description: string
    primary_color: string
    features: Array<{ title: string; description: string }>
    pricing: Array<{ name: string; price: number; features: string[] }>
    cta_text: string
  }
  market: {
    tam: string
    competitors: string[]
    target_audience: string
    differentiator: string
  }
  feasibility: {
    score: number
    verdict: string
    effort: string
    risks: string[]
  }
}

export interface Project {
  id: string
  user_id: string
  idea_text: string
  status: ProjectStatus
  research: ResearchOutput | null
  template: string
  deploy_url: string | null
  error: string | null
  created_at: string
  updated_at: string
}
