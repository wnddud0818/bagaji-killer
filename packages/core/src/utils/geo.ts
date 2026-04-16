/** 지구 반지름 (미터) */
const EARTH_RADIUS_M = 6_371_000

/** 라디안 변환 */
function toRad(deg: number): number {
  return (deg * Math.PI) / 180
}

/**
 * Haversine 거리 계산 (미터)
 */
export function haversineDistanceM(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const dLat = toRad(lat2 - lat1)
  const dLng = toRad(lng2 - lng1)
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2
  return EARTH_RADIUS_M * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
}

/** 미터 → 사람이 읽기 좋은 거리 문자열 */
export function formatDistance(meters: number): string {
  if (meters < 1000) return `${Math.round(meters)}m`
  return `${(meters / 1000).toFixed(1)}km`
}

export interface BoundingBox {
  minLat: number
  maxLat: number
  minLng: number
  maxLng: number
}

/**
 * 중심점 + 반경으로 Bounding Box 계산
 */
export function calcBoundingBox(lat: number, lng: number, radiusM: number): BoundingBox {
  const latDelta = (radiusM / EARTH_RADIUS_M) * (180 / Math.PI)
  const lngDelta = latDelta / Math.cos(toRad(lat))
  return {
    minLat: lat - latDelta,
    maxLat: lat + latDelta,
    minLng: lng - lngDelta,
    maxLng: lng + lngDelta,
  }
}

/** 부산 중심 좌표 */
export const BUSAN_CENTER = { lat: 35.1796, lng: 129.0756 } as const

/** 부산 주요 지점 좌표 */
export const BUSAN_LANDMARKS = {
  busanStation: { lat: 35.1148, lng: 129.0422 },
  gimhaeAirport: { lat: 35.1796, lng: 128.9382 },
  haeundae: { lat: 35.1588, lng: 129.1603 },
  gwangalli: { lat: 35.1531, lng: 129.1186 },
  jagalchi: { lat: 35.0972, lng: 129.0297 },
  biffSquare: { lat: 35.1012, lng: 129.0214 },
  gijangMarket: { lat: 35.2477, lng: 129.2153 },
} as const
