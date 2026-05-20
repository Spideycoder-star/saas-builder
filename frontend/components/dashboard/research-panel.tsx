import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import type { ResearchOutput } from '@/types'

export function ResearchPanel({ research }: { research: ResearchOutput }) {
  const scoreColor =
    research.feasibility.score >= 70 ? 'success' : research.feasibility.score >= 40 ? 'warning' : 'danger'

  return (
    <div className="space-y-4">
      {/* Brand Info */}
      <Card>
        <CardHeader>
          <CardTitle>{research.brand.name}</CardTitle>
          <CardDescription>{research.brand.tagline}</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">{research.brand.description}</p>
        </CardContent>
      </Card>

      {/* Market Research */}
      <Card>
        <CardHeader>
          <CardTitle>Market Research</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div>
            <p className="text-xs text-muted-foreground">Total Addressable Market</p>
            <p className="font-medium">{research.market.tam}</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Target Audience</p>
            <p className="font-medium">{research.market.target_audience}</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Key Differentiator</p>
            <p className="font-medium">{research.market.differentiator}</p>
          </div>
          <div>
            <p className="mb-1 text-xs text-muted-foreground">Competitors</p>
            <div className="flex flex-wrap gap-1">
              {research.market.competitors.map((c) => (
                <Badge key={c} variant="default">{c}</Badge>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Feasibility */}
      <Card>
        <CardHeader>
          <CardTitle>Feasibility Score</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex items-center gap-2">
            <div className="h-2 flex-1 rounded-full bg-secondary">
              <div
                className={`h-full rounded-full transition-all ${
                  research.feasibility.score >= 70
                    ? 'bg-green-500'
                    : research.feasibility.score >= 40
                      ? 'bg-yellow-500'
                      : 'bg-red-500'
                }`}
                style={{ width: `${research.feasibility.score}%` }}
              />
            </div>
            <Badge variant={scoreColor}>{research.feasibility.score}/100</Badge>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Verdict</p>
            <p className="text-sm font-medium">{research.feasibility.verdict}</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Effort</p>
            <p className="text-sm">{research.feasibility.effort}</p>
          </div>
          {research.feasibility.risks.length > 0 && (
            <div>
              <p className="mb-1 text-xs text-muted-foreground">Risks</p>
              <ul className="list-inside list-disc space-y-1 text-sm text-muted-foreground">
                {research.feasibility.risks.map((risk, i) => (
                  <li key={i}>{risk}</li>
                ))}
              </ul>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Features Preview */}
      <Card>
        <CardHeader>
          <CardTitle>Generated Features</CardTitle>
          <CardDescription>These will be in your landing page</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-2 sm:grid-cols-2">
            {research.brand.features.map((f, i) => (
              <div key={i} className="rounded-lg border p-3">
                <p className="text-sm font-medium">{f.title}</p>
                <p className="text-xs text-muted-foreground">{f.description}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Pricing Preview */}
      <Card>
        <CardHeader>
          <CardTitle>Pricing Tiers</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-3 sm:grid-cols-2">
            {research.brand.pricing.map((tier, i) => (
              <div key={i} className="rounded-lg border p-4">
                <p className="font-medium">{tier.name}</p>
                <p className="mb-2 text-2xl font-bold">${tier.price}<span className="text-sm font-normal text-muted-foreground">/mo</span></p>
                <ul className="space-y-1">
                  {tier.features.map((f, j) => (
                    <li key={j} className="text-xs text-muted-foreground">✓ {f}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
