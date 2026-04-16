import { apiFetch } from './index'
import type { VenueQueryInput } from '../schemas/venue.schema'
import type { VenueSummary } from '../domain/venue'

export async function fetchNearbyVenues(
  query: VenueQueryInput,
  baseUrl = ''
): Promise<VenueSummary[]> {
  const params = new URLSearchParams()
  for (const [k, v] of Object.entries(query)) {
    if (v !== undefined) params.set(k, String(v))
  }
  return apiFetch<VenueSummary[]>(`/api/venues/nearby?${params}`, undefined, { baseUrl })
}

export async function fetchVenue(id: string, baseUrl = ''): Promise<VenueSummary> {
  return apiFetch<VenueSummary>(`/api/venues/${id}`, undefined, { baseUrl })
}
