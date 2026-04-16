import { env } from '@/lib/env'

interface KakaoAddressResult {
  address_name: string
  address_type: string
  x: string  // lng
  y: string  // lat
  address: { address_name: string } | null
  road_address: { address_name: string } | null
}

interface KakaoGeoResponse {
  documents: KakaoAddressResult[]
  meta: { total_count: number }
}

/**
 * 주소 → 좌표 변환 (카카오 REST API)
 */
export async function geocodeAddress(
  address: string
): Promise<{ lat: number; lng: number; addressName: string } | null> {
  const url = `https://dapi.kakao.com/v2/local/search/address.json?query=${encodeURIComponent(address)}`

  const res = await fetch(url, {
    headers: { Authorization: `KakaoAK ${env.KAKAO_REST_API_KEY}` },
    next: { revalidate: 3600 },
  })

  if (!res.ok) return null

  const data = (await res.json()) as KakaoGeoResponse
  const first = data.documents[0]
  if (!first) return null

  return {
    lat: parseFloat(first.y),
    lng: parseFloat(first.x),
    addressName: first.address_name,
  }
}

/**
 * 키워드로 장소 검색 (카카오 REST API)
 */
export async function searchPlaces(keyword: string, lat?: number, lng?: number) {
  const params = new URLSearchParams({ query: keyword, size: '5' })
  if (lat && lng) {
    params.set('x', String(lng))
    params.set('y', String(lat))
    params.set('sort', 'distance')
  }

  const url = `https://dapi.kakao.com/v2/local/search/keyword.json?${params}`
  const res = await fetch(url, {
    headers: { Authorization: `KakaoAK ${env.KAKAO_REST_API_KEY}` },
    next: { revalidate: 60 },
  })

  if (!res.ok) return []

  const data = (await res.json()) as { documents: unknown[] }
  return data.documents
}
