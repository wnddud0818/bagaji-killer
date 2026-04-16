/** 부산 지도 기본 설정 */
export const BUSAN_MAP_CENTER = { lat: 35.1796, lng: 129.0756 } as const
export const BUSAN_MAP_ZOOM = 11

/** 부산 주요 지역 */
export const BUSAN_DISTRICTS = [
  '중구', '서구', '동구', '영도구', '부산진구', '동래구',
  '남구', '북구', '해운대구', '사하구', '금정구', '강서구',
  '연제구', '수영구', '사상구', '기장군',
] as const

export type BusanDistrict = (typeof BUSAN_DISTRICTS)[number]

/** 카테고리별 주요 지역 */
export const CATEGORY_AREAS = {
  TAXI: ['부산역', '김해공항', '해운대', '광안리', '서면', 'BIFF광장'],
  SEAFOOD: ['자갈치시장', '민락회타운', '기장시장', '부산공동어시장'],
  STREET_FOOD: ['BIFF광장', '해운대 포차거리', '영도', '광복동', '남포동'],
  LODGING: ['해운대해수욕장', '광안리해수욕장', '송정해수욕장', '불꽃축제 지역'],
} as const

/** 지도 마커 클러스터링 설정 */
export const MAP_CLUSTER_OPTIONS = {
  averageCenter: true,
  minLevel: 5,
} as const

/** 기본 검색 반경 (미터) */
export const DEFAULT_SEARCH_RADIUS_M = 3000

/** 제보 폼 최대 이미지 개수 */
export const MAX_EVIDENCE_FILES = 5

/** 이미지 최대 크기 (바이트) */
export const MAX_IMAGE_SIZE_BYTES = 10 * 1024 * 1024 // 10MB

/** 페이지네이션 기본값 */
export const DEFAULT_PAGE_SIZE = 20

/** 신뢰도 등급 임계값 */
export const TRUST_THRESHOLDS = {
  high: 60,
  medium: 30,
} as const
