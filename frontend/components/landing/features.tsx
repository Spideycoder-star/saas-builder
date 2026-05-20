import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Lightbulb, Code, Rocket, BarChart3, Shield, Zap } from 'lucide-react'

const features = [
  {
    icon: Lightbulb,
    title: 'Submit any idea',
    description: 'Write a sentence about your SaaS idea. The AI handles the rest.',
  },
  {
    icon: BarChart3,
    title: 'Instant market research',
    description: 'Get TAM analysis, competitor landscape, and feasibility scoring.',
  },
  {
    icon: Code,
    title: 'Customized template',
    description: 'Your brand name, colors, features, and pricing injected automatically.',
  },
  {
    icon: Rocket,
    title: 'One-click deploy',
    description: 'Deploy to Cloudflare Pages with a live URL in under 30 seconds.',
  },
  {
    icon: Shield,
    title: 'You stay in control',
    description: 'Review and approve every step before anything goes live.',
  },
  {
    icon: Zap,
    title: 'Nearly zero cost',
    description: 'Built on free tiers. Each project costs less than a cent.',
  },
]

export function Features() {
  return (
    <section className="border-t py-24">
      <div className="mx-auto max-w-6xl px-4">
        <h2 className="mb-4 text-center text-3xl font-bold">
          How it works
        </h2>
        <p className="mb-12 text-center text-muted-foreground">
          Three steps from idea to live SaaS application.
        </p>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((feature) => (
            <Card key={feature.title} variant="interactive">
              <CardHeader>
                <feature.icon className="mb-2 h-10 w-10 text-blue-400" />
                <CardTitle>{feature.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  {feature.description}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  )
}
