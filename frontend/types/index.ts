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

export interface ResearchOutput {
  brand: BrandConfig
  market: MarketResearch
  feasibility: FeasibilityReport
}

export interface BrandConfig {
  name: string
  tagline: string
  description: string
  primary_color: string
  features: Feature[]
  pricing: PricingTier[]
  cta_text: string
}

export interface Feature {
  title: string
  description: string
}

export interface PricingTier {
  name: string
  price: number
  features: string[]
}

export interface MarketResearch {
  tam: string
  competitors: string[]
  target_audience: string
  differentiator: string
}

export interface FeasibilityReport {
  score: number
  verdict: string
  effort: string
  risks: string[]
}

export interface Task {
  id: string
  project_id: string
  type: TaskType
  status: TaskStatus
  output: unknown
  error: string | null
  created_at: string
  updated_at: string
}
