import type { TemplateFile } from './templates'

interface CloudflarePagesDeployment {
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
): Promise<CloudflarePagesDeployment> {
  const subdomain = projectName
    .toLowerCase()
    .replace(/[^a-z0-9-]/g, '-')
    .replace(/--+/g, '-')
    .slice(0, 40)

  const apiToken = env.CLOUDFLARE_API_TOKEN
  const accountId = env.CLOUDFLARE_ACCOUNT_ID
  const projectName_safe = env.CLOUDFLARE_PAGES_PROJECT

  // Create a multipart form with all files
  const formData = new FormData()

  // Add metadata
  formData.append(
    'metadata',
    JSON.stringify({
      subdomain,
      created_by: 'saas-builder',
    }),
  )

  // Add all files
  for (const file of files) {
    const blob = new Blob([file.content], { type: 'text/html' })
    formData.append('files', blob, file.path)
  }

  // Create a manifest
  formData.append(
    'manifest',
    JSON.stringify({
      main: 'index.html',
    }),
  )

  const response = await fetch(
    `https://api.cloudflare.com/client/v4/accounts/${accountId}/pages/projects/${projectName_safe}/deployments`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiToken}`,
      },
      body: formData,
    },
  )

  if (!response.ok) {
    const error = await response.text()
    throw new Error(`Cloudflare Pages deploy failed: ${response.status} - ${error}`)
  }

  const data = (await response.json()) as {
    success: boolean
    result: {
      id: string
      url: string
      status: string
    }
  }

  if (!data.success) {
    throw new Error('Cloudflare Pages deploy returned unsuccessful')
  }

  return {
    id: data.result.id,
    url: `https://${subdomain}.${projectName_safe}.pages.dev`,
    status: data.result.status,
  }
}

export async function ensurePagesProject(
  env: {
    CLOUDFLARE_API_TOKEN: string
    CLOUDFLARE_ACCOUNT_ID: string
    CLOUDFLARE_PAGES_PROJECT: string
  },
): Promise<void> {
  const response = await fetch(
    `https://api.cloudflare.com/client/v4/accounts/${env.CLOUDFLARE_ACCOUNT_ID}/pages/projects/${env.CLOUDFLARE_PAGES_PROJECT}`,
    {
      headers: {
        Authorization: `Bearer ${env.CLOUDFLARE_API_TOKEN}`,
      },
    },
  )

  if (response.ok) return // project exists

  // Create project
  const createRes = await fetch(
    `https://api.cloudflare.com/client/v4/accounts/${env.CLOUDFLARE_ACCOUNT_ID}/pages/projects`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${env.CLOUDFLARE_API_TOKEN}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        name: env.CLOUDFLARE_PAGES_PROJECT,
        production_branch: 'main',
      }),
    },
  )

  if (!createRes.ok) {
    const error = await createRes.text()
    throw new Error(`Failed to create Pages project: ${error}`)
  }
}
