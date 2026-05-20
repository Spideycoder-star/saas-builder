import { createClient } from '@supabase/supabase-js'

let supabase: ReturnType<typeof createClient> | null = null

export function getSupabase(env: Env) {
  if (supabase) return supabase

  supabase = createClient(env.SUPABASE_URL, env.SUPABASE_SERVICE_KEY, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  })

  return supabase
}

export interface Env {
  SUPABASE_URL: string
  SUPABASE_SERVICE_KEY: string
  GROQ_API_KEY: string
  CLOUDFLARE_API_TOKEN: string
  CLOUDFLARE_ACCOUNT_ID: string
  CLOUDFLARE_PAGES_PROJECT: string
  ENVIRONMENT: string
}
