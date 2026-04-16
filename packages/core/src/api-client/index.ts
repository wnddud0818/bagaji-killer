/**
 * 바가지킬러 API 클라이언트
 * Next.js나 React-DOM에 의존하지 않는 순수 fetch 래퍼
 */

export interface ApiClientConfig {
  baseUrl: string
  headers?: Record<string, string>
}

export class ApiError extends Error {
  constructor(
    public status: number,
    public statusText: string,
    message: string
  ) {
    super(message)
    this.name = 'ApiError'
  }
}

export async function apiFetch<T>(
  url: string,
  options?: RequestInit,
  config?: Partial<ApiClientConfig>
): Promise<T> {
  const baseUrl = config?.baseUrl ?? ''
  const res = await fetch(`${baseUrl}${url}`, {
    headers: {
      'Content-Type': 'application/json',
      ...config?.headers,
      ...options?.headers,
    },
    ...options,
  })

  if (!res.ok) {
    const text = await res.text().catch(() => res.statusText)
    throw new ApiError(res.status, res.statusText, text)
  }

  return res.json() as Promise<T>
}

export * from './reports'
export * from './venues'
