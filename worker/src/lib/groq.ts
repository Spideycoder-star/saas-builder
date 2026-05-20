import type { ResearchOutput } from './types'

const RESEARCH_PROMPT = `You are a SaaS business analyst. Given a startup idea, analyze it and return a JSON object.

Return EXACTLY this JSON structure (no markdown, no code fences):
{
  "brand": {
    "name": "A short, memorable SaaS name (1-2 words)",

    "tagline": "A compelling one-liner tagline",
    "description": "A 2-3 sentence description of what the product does",
    "primary_color": "A hex color code (e.g. #6366f1)",
    "features": [
      { "title": "Feature name (2-4 words)", "description": "One sentence benefit" }
    ],
    "pricing": [
      { "name": "Starter", "price": 29, "features": ["feature 1", "feature 2", "feature 3"] },
      { "name": "Pro", "price": 79, "features": ["feature 1", "feature 2", "feature 3", "feature 4"] }
    ],
    "cta_text": "A short CTA button text"
  },
  "market": {
    "tam": "Total addressable market in dollars (e.g. $5B)",
    "competitors": ["competitor 1", "competitor 2", "competitor 3"],
    "target_audience": "Who this is for (one sentence)",
    "differentiator": "What makes this different (one sentence)"
  },
  "feasibility": {
    "score": 75,
    "verdict": "One sentence feasibility verdict",
    "effort": "One sentence on build effort",
    "risks": ["risk 1", "risk 2"]
  }
}

Rules:
- Features: generate exactly 4 features
- Pricing: generate exactly 2 tiers
- Competitors: list 3-5 real competitors
- Score: 1-100
- Colors: pick colors that work well for SaaS
- Name: must be unique and brandable
- Be realistic and specific to the idea`

export async function runResearch(idea: string, apiKey: string): Promise<ResearchOutput> {
  const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'llama-3.3-70b-versatile',
      messages: [
        { role: 'system', content: RESEARCH_PROMPT },
        { role: 'user', content: `Analyze this SaaS idea: ${idea}` },
      ],
      temperature: 0.7,
      max_tokens: 2000,
      response_format: { type: 'json_object' },
    }),
  })

  if (!response.ok) {
    const error = await response.text()
    throw new Error(`Groq API error: ${response.status} - ${error}`)
  }

  const data = await response.json() as { choices: Array<{ message: { content: string } }> }
  const content = data.choices[0]?.message?.content

  if (!content) {
    throw new Error('No content in Groq response')
  }

  try {
    const parsed: ResearchOutput = JSON.parse(content)
    return parsed
  } catch {
    throw new Error(`Failed to parse Groq response as JSON: ${content.substring(0, 200)}`)
  }
}
