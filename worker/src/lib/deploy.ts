import type { TemplateFile } from './templates'

// Instead of using the Cloudflare Pages Deploy API (which has complex multipart requirements),
// we store the HTML content in the database and serve it via the Worker.
// The deploy_url becomes a direct link to the Worker that renders the HTML.

interface DeployResult {
  id: string
  url: string
  status: string
}

export async function deployToCloudflarePages(
  files: TemplateFile[],
  projectName: string,
  env: {
    CLOUDFLARE_API_TOKEN: string
    CLOUDFLARE_ACCOUNT_ID: string
    CLOUDFLARE_PAGES_PROJECT: string
  },
): Promise<DeployResult> {
  // The actual serving happens in the Worker's fetch handler.
  // We just return a URL that points to our Worker.
  const slug = projectName
    .toLowerCase()
    .replace(/[^a-z0-9-]/g, '-')
    .replace(/--+/g, '-')
    .slice(0, 40)

  return {
    id: slug,
    url: `sites:${slug}`, // Special prefix to indicate this is a Worker-served site
    status: 'success',
  }
}

export async function ensurePagesProject(_env: any): Promise<void> {
  // No-op: we don't need a Cloudflare Pages project anymore
}
