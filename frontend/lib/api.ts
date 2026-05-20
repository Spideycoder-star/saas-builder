import type { Project, ResearchOutput, Task } from '@/types'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8787'

async function fetchApi<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers,
    },
    ...options,
  })
  if (!res.ok) {
    const error = await res.text()
    throw new Error(error || `API error: ${res.status}`)
  }
  return res.json()
}

export async function createProject(ideaText: string, accessToken: string): Promise<Project> {
  return fetchApi('/api/projects', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${accessToken}`,
    },
    body: JSON.stringify({ idea_text: ideaText }),
  })
}

export async function getProject(id: string, accessToken: string): Promise<Project> {
  return fetchApi(`/api/projects/${id}`, {
    headers: { 'Authorization': `Bearer ${accessToken}` },
  })
}

export async function getProjects(accessToken: string): Promise<Project[]> {
  return fetchApi('/api/projects', {
    headers: { 'Authorization': `Bearer ${accessToken}` },
  })
}

export async function approveProject(id: string, accessToken: string): Promise<Project> {
  return fetchApi(`/api/projects/${id}/approve`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${accessToken}`,
    },
  })
}

export async function getTasks(projectId: string, accessToken: string): Promise<Task[]> {
  return fetchApi(`/api/projects/${projectId}/tasks`, {
    headers: { 'Authorization': `Bearer ${accessToken}` },
  })
}
