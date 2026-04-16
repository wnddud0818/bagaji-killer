import { env } from '@/lib/env'

interface KakaoAddressResult {
  address_name: string
  address_type: string
  x: string
  y: string
  address: { address_name: string } | null
  road_address: { address_name: string } | null
}

interface KakaoGeoResponse {
  documents: KakaoAddressResult[]
  meta: { total_count: number }
}

interface KakaoKeywordResult {
  id?: string
  place_name?: string
  address_name?: string
  road_address_name?: string
  x?: string
  y?: string
}

interface KakaoKeywordResponse {
  documents: KakaoKeywordResult[]
}

interface KakaoReverseGeocodeResult {
  address?: { address_name?: string } | null
  road_address?: { address_name?: string } | null
}

interface KakaoReverseGeocodeResponse {
  documents: KakaoReverseGeocodeResult[]
}

export interface KakaoPlaceSummary {
  id: string
  name: string
  address: string
  lat: number
  lng: number
  kakaoPlaceId?: string
}

function getKakaoAuthHeader() {
  return { Authorization: `KakaoAK ${env.KAKAO_REST_API_KEY}` }
}

/**
 * 주소 → 좌표 변환 (카카오 REST API)
 */
export async function geocodeAddress(
  address: string
): Promise<{ lat: number; lng: number; addressName: string } | null> {
  const url = `https://dapi.kakao.com/v2/local/search/address.json?query=${encodeURIComponent(address)}`

  const res = await fetch(url, {
    headers: getKakaoAuthHeader(),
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
  if (lat !== undefined && lng !== undefined) {
    params.set('x', String(lng))
    params.set('y', String(lat))
    params.set('sort', 'distance')
  }

  const url = `https://dapi.kakao.com/v2/local/search/keyword.json?${params}`
  const res = await fetch(url, {
    headers: getKakaoAuthHeader(),
    next: { revalidate: 60 },
  })

  if (!res.ok) return []

  const data = (await res.json()) as KakaoKeywordResponse
  return data.documents
    .filter((item) => item.place_name && item.x && item.y)
    .map((item) => ({
      id: item.id ?? `${item.place_name}:${item.y}:${item.x}`,
      name: item.place_name!,
      address: item.road_address_name ?? item.address_name ?? item.place_name!,
      lat: parseFloat(item.y!),
      lng: parseFloat(item.x!),
      kakaoPlaceId: item.id,
    })) satisfies KakaoPlaceSummary[]
}

export async function reverseGeocode(lat: number, lng: number) {
  const params = new URLSearchParams({
    x: String(lng),
    y: String(lat),
    input_coord: 'WGS84',
  })

  const url = `https://dapi.kakao.com/v2/local/geo/coord2address.json?${params}`
  const res = await fetch(url, {
    headers: getKakaoAuthHeader(),
    cache: 'no-store',
  })

  if (!res.ok) return null

  const data = (await res.json()) as KakaoReverseGeocodeResponse
  const first = data.documents[0]
  const address =
    first?.road_address?.address_name ?? first?.address?.address_name ?? undefined

  if (!address) return null

  return {
    lat,
    lng,
    address,
  }
}
