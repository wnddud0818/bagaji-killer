import { apiFetch } from './index'
import type { CreateReportInput, ReportQueryInput } from '../schemas/report.schema'
import type { ReportSummary } from '../domain/report'

export async function fetchReports(
  query: Partial<ReportQueryInput>,
  baseUrl = ''
): Promise<ReportSummary[]> {
  const params = new URLSearchParams()
  for (const [k, v] of Object.entries(query)) {
    if (v !== undefined) params.set(k, String(v))
  }
  return apiFetch<ReportSummary[]>(`/api/reports?${params}`, undefined, { baseUrl })
}

export async function createReport(
  data: CreateReportInput,
  baseUrl = ''
): Promise<{ id: string }> {
  return apiFetch<{ id: string }>(
    '/api/reports',
    { method: 'POST', body: JSON.stringify(data) },
    { baseUrl }
  )
}

export async function fetchReport(id: string, baseUrl = ''): Promise<ReportSummary> {
  return apiFetch<ReportSummary>(`/api/reports/${id}`, undefined, { baseUrl })
}
