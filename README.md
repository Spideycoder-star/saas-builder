# SaaS Builder

**Turn natural language startup ideas into deployed, customized SaaS landing pages — powered by AI, running on free-tier infrastructure.**

SaaS Builder is a lightweight, production-oriented platform that converts raw business ideas into market-researched, branded, and deployed SaaS landing pages. It uses a deterministic orchestration workflow with human approval checkpoints, ensuring reliability and control at every step.

---

## How It Works

```
User submits idea → AI market research → Human review & approve → Template customization → Deploy to Cloudflare Pages → Live URL
```

1. **Describe your idea** — Write a sentence about your SaaS concept
2. **AI analyzes** — Market size, competitors, feasibility, brand identity, pricing, and features are generated
3. **You review** — See the full research and approve or reject
4. **We build** — A customized landing page with your brand is generated from a parametrized template
5. **It goes live** — Deployed instantly to Cloudflare Pages with a unique URL

## Features

- **AI-powered market research** — TAM analysis, competitor landscape, feasibility scoring, and brand generation
- **Template customization** — Brand name, colors, tagline, features, and pricing are injected automatically
- **One-click deploy** — Deploy to Cloudflare Pages in under 30 seconds
- **Human-in-the-loop** — Review and approve every step before anything goes live
- **Zero cost** — Runs entirely on free-tier services (Cloudflare, Supabase, Groq)

## Architecture

```
┌─────────────┐     ┌──────────────────┐     ┌────────────────┐
│  Next.js    │────▶│  Cloudflare      │────▶│  Supabase      │
│  Frontend   │     │  Worker (API)    │     │  PostgreSQL    │
│  (Static)   │     │                  │     │  + Auth        │
└─────────────┘     ├──────────────────┤     └────────────────┘
                    │  Groq AI (Llama  │
                    │  3.3 70B)        │
                    ├──────────────────┤
                    │  Cloudflare      │
                    │  Pages Deploy    │
                    │  API             │
                    └──────────────────┘
```

### Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 14, React 18, TypeScript, Tailwind CSS |
| Backend | Cloudflare Workers, itty-router |
| Database | Supabase PostgreSQL |
| Auth | Supabase Auth (anonymous sessions) |
| AI | Groq API (Llama 3.3 70B) |
| Deployment | Cloudflare Pages Direct Upload API |
| Icons | Lucide React |

## Project Structure

```
saas-builder/
├── frontend/                 # Next.js static site
│   ├── app/                  # Pages & layouts
│   ├── components/           # UI & feature components
│   ├── lib/                  # Supabase client, API helpers
│   └── types/                # Shared TypeScript types
├── worker/                   # Cloudflare Worker API
│   └── src/
│       ├── routes/           # Request handlers
│       └── lib/              # AI, templates, deploy, Supabase
├── supabase/
│   └── schema.sql            # Database schema
├── package.json
└── README.md
```

## Getting Started

### Prerequisites

- Node.js 18+
- A Supabase account (free tier)
- A Groq API key (free tier)
- A Cloudflare account (free tier)

### Setup

1. **Clone the repository**

```bash
git clone https://github.com/yourusername/saas-builder.git
cd saas-builder
```

2. **Set up Supabase**

   - Create a project at [supabase.com](https://supabase.com)
   - Run the schema from `supabase/schema.sql` in the SQL Editor
   - Copy your project URL, anon key, and service_role key

3. **Get a Groq API key**

   - Sign up at [console.groq.com](https://console.groq.com)
   - Create an API key

4. **Configure environment variables**

```bash
# Frontend (frontend/.env.local)
cp frontend/.env.example frontend/.env.local
# Edit with your Supabase URL, anon key, and worker URL

# Worker (worker/.dev.vars)
cp worker/.dev.vars.example worker/.dev.vars
# Edit with all required keys
```

5. **Install dependencies**

```bash
cd worker && npm install
cd ../frontend && npm install
```

6. **Deploy the worker**

```bash
cd ../worker
npx wrangler deploy
```

   Set production secrets:

```bash
npx wrangler secret put SUPABASE_URL
npx wrangler secret put SUPABASE_SERVICE_KEY
npx wrangler secret put GROQ_API_KEY
npx wrangler secret put CLOUDFLARE_API_TOKEN
npx wrangler secret put CLOUDFLARE_ACCOUNT_ID
npx wrangler secret put CLOUDFLARE_PAGES_PROJECT
```

7. **Deploy the frontend**

```bash
cd ../frontend
npx next build
npx wrangler pages deploy out --project-name=saas-builder
```

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/api/health` | Health check |
| `POST` | `/api/projects` | Create a new project (triggers AI research) |
| `GET` | `/api/projects` | List user's projects |
| `GET` | `/api/projects/:id` | Get project details |
| `POST` | `/api/projects/:id/approve` | Approve research and trigger deploy |
| `GET` | `/api/projects/:id/tasks` | Get project task history |

## Workflow

1. User submits an idea via the landing page
2. Worker creates a project record in Supabase and starts asynchronous AI research
3. Research results (market analysis, brand config, features, pricing) are saved to the project
4. Frontend polls for updates and displays results
5. User reviews and approves or rejects the research
6. On approval, the worker generates a customized landing page from the brand config
7. The customized site is deployed to Cloudflare Pages via the Direct Upload API
8. The live URL is saved to the project and displayed in the dashboard

## Design Philosophy

- **Reliability over autonomy** — Deterministic workflows with explicit human approval
- **Low operational cost** — Runs entirely on free-tier services
- **Template-driven generation** — No AI-generated code; parametrized templates ensure consistent, reliable output
- **Stateless executors** — Task-based architecture with no persistent agents or background loops
- **Resumable workflows** — Progress is persisted after every step

## Limitations (v1)

- Generates landing pages only (not full applications with backends or databases)
- Single template variant (saas-landing)
- No custom domain support
- No team collaboration
- Cloudflare Pages free tier limited to 500 builds per month

## License

MIT License — see [LICENSE](LICENSE) for details.

---

Built with Next.js, Cloudflare Workers, Supabase, and Groq.
