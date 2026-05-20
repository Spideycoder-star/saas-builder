'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { getSupabase } from '@/lib/supabase'
import { Button } from '@/components/ui/button'
import { ArrowRight, Sparkles } from 'lucide-react'

export function Hero() {
  const [idea, setIdea] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const router = useRouter()

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!idea.trim() || loading) return

    setLoading(true)
    setError('')

    try {
      const supabase = getSupabase()
      let accessToken: string | undefined

      // Try to get existing session
      const { data: { session } } = await supabase.auth.getSession()
      
      if (session?.access_token) {
        accessToken = session.access_token
      } else {
        // Sign in anonymously
        const { data, error: signInError } = await supabase.auth.signInAnonymously()
        if (signInError) throw new Error(`Auth failed: ${signInError.message}`)
        accessToken = data.session?.access_token
      }

      if (!accessToken) throw new Error('Failed to get access token')

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/projects`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${accessToken}`,
          },
          body: JSON.stringify({ idea_text: idea }),
        },
      )

      if (!res.ok) {
        const errData = await res.text()
        throw new Error(errData || `Server error: ${res.status}`)
      }

      const project = await res.json()
      router.push(`/dashboard?id=${project.id}`)
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Something went wrong'
      setError(msg)
      console.error(err)
      setLoading(false)
    }
  }

  return (
    <section className="flex min-h-[calc(100vh-4rem)] items-center justify-center px-4">
      <div className="mx-auto max-w-3xl text-center">
        <div className="mb-6 inline-flex items-center gap-2 rounded-full border bg-secondary px-4 py-1.5 text-sm text-muted-foreground">
          <Sparkles className="h-4 w-4" />
          AI-powered SaaS generator
        </div>
        <h1 className="mb-4 text-4xl font-bold tracking-tight sm:text-6xl">
          Turn your idea into a
          <br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-400">
            deployed SaaS
          </span>
        </h1>
        <p className="mb-8 text-lg text-muted-foreground">
          Describe your startup idea. Get market research. Deploy a customized app.
          <br />
          All in under 2 minutes.
        </p>
        <form onSubmit={handleSubmit} className="mx-auto max-w-xl">
          <div className="flex gap-2">
            <input
              type="text"
              value={idea}
              onChange={(e) => setIdea(e.target.value)}
              placeholder="e.g. A SaaS that helps restaurants manage online orders..."
              className="flex h-12 flex-1 rounded-lg border border-input bg-background px-4 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              disabled={loading}
            />
            <Button type="submit" size="lg" disabled={loading || !idea.trim()}>
              {loading ? 'Building...' : 'Build'}
              {!loading && <ArrowRight className="ml-2 h-4 w-4" />}
            </Button>
          </div>
          {error && <p className="mt-3 text-sm text-red-500">{error}</p>}
        </form>
        <p className="mt-4 text-xs text-muted-foreground">
          No account needed. Free tier includes 3 projects.
        </p>
      </div>
    </section>
  )
}
