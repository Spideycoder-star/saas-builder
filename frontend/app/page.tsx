import { Hero } from '@/components/landing/hero'
import { Features } from '@/components/landing/features'

export default function Home() {
  return (
    <>
      <Hero />
      <Features />
      <footer className="border-t py-6 text-center text-sm text-muted-foreground">
        <p>SaaS Builder — built with Next.js, Supabase, Groq & Cloudflare</p>
      </footer>
    </>
  )
}
