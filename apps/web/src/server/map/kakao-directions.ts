import { env } from '@/lib/env'

interface KakaoDirectionsResponse {
  routes?: Array<{
    summary?: {
      distance?: number
      duration?: number
      fare?: {
        taxi?: number
      }
    }
  }>
}

export interface TaxiDirectionsSummary {
  distanceM: number
  durationSec: number
  taxiFare?: number
}

export async function getTaxiDirections(options: {
  fromLat: number
  fromLng: number
  toLat: number
  toLng: number
}) {
  if (!env.KAKAO_DIRECTIONS_API_KEY) {
    throw new Error('KAKAO_DIRECTIONS_API_KEY is missing')
  }

  const url = new URL('https://apis-navi.kakaomobility.com/v1/directions')
  url.searchParams.set('origin', `${options.fromLng},${options.fromLat}`)
  url.searchParams.set('destination', `${options.toLng},${options.toLat}`)
  url.searchParams.set('priority', 'RECOMMEND')
  url.searchParams.set('car_type', '1')
  url.searchParams.set('car_fuel', 'GASOLINE')

  const res = await fetch(url, {
    headers: {
      Authorization: `KakaoAK ${env.KAKAO_DIRECTIONS_API_KEY}`,
    },
    cache: 'no-store',
  })

  if (!res.ok) {
    throw new Error(`Directions request failed: ${res.status}`)
  }

  const data = (await res.json()) as KakaoDirectionsResponse
  const summary = data.routes?.[0]?.summary

  if (!summary?.distance || !summary.duration) {
    throw new Error('Directions summary is missing')
  }

  return {
    distanceM: summary.distance,
    durationSec: Math.max(1, Math.round(summary.duration / 1000)),
    taxiFare: summary.fare?.taxi,
  } satisfies TaxiDirectionsSummary
}
