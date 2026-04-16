export const VISIT_KOREA_BASE_URL = 'https://apis.data.go.kr/B551011'
export const VISIT_KOREA_APP_NAME = 'BagajiKiller'

export const BUSAN_LDONG_REGN_CD = '26'
export const BUSAN_AREA_CD = '26'

export const VISIT_KOREA_CONTENT_TYPE = {
  TOURIST_SPOT: 12,
  CULTURE: 14,
  FESTIVAL: 15,
  LEISURE: 28,
  LODGING: 32,
  SHOPPING: 38,
  FOOD: 39,
} as const

export type VisitKoreaContentType =
  (typeof VISIT_KOREA_CONTENT_TYPE)[keyof typeof VISIT_KOREA_CONTENT_TYPE]

export const BUSAN_SIGNGU_CODE_BY_DISTRICT = {
  중구: '26110',
  서구: '26140',
  동구: '26170',
  영도구: '26200',
  부산진구: '26230',
  동래구: '26260',
  남구: '26290',
  북구: '26320',
  해운대구: '26350',
  사하구: '26380',
  금정구: '26410',
  강서구: '26440',
  연제구: '26470',
  수영구: '26500',
  사상구: '26530',
  기장군: '26710',
} as const

const BUSAN_DISTRICT_ALIAS: Record<string, keyof typeof BUSAN_SIGNGU_CODE_BY_DISTRICT> = {
  해운대: '해운대구',
  광안리: '수영구',
  송정: '해운대구',
  남포동: '중구',
  BIFF광장: '중구',
  영도: '영도구',
  자갈치시장: '중구',
  민락회타운: '수영구',
  기장시장: '기장군',
  기장전통시장: '기장군',
  부산역: '동구',
  김해공항: '강서구',
  해운대해수욕장: '해운대구',
}

export const BUSAN_CROWD_TARGETS = [
  { areaLabel: '해운대', attractionName: '해운대해수욕장', district: '해운대구' },
  { areaLabel: '광안리', attractionName: '광안리해수욕장', district: '수영구' },
  { areaLabel: '송정', attractionName: '송정해수욕장', district: '해운대구' },
  { areaLabel: '남포동', attractionName: 'BIFF광장', district: '중구' },
  { areaLabel: 'BIFF광장', attractionName: 'BIFF광장', district: '중구' },
  { areaLabel: '자갈치시장', attractionName: '자갈치시장', district: '중구' },
  { areaLabel: '민락회타운', attractionName: '민락수변공원', district: '수영구' },
  { areaLabel: '기장시장', attractionName: '기장전통시장', district: '기장군' },
  { areaLabel: '기장전통시장', attractionName: '기장전통시장', district: '기장군' },
  { areaLabel: '부산역', attractionName: '부산역', district: '동구' },
  { areaLabel: '김해공항', attractionName: '김해국제공항', district: '강서구' },
  { areaLabel: '해운대 포차거리', attractionName: '해운대해수욕장', district: '해운대구' },
  { areaLabel: '해운대해수욕장', attractionName: '해운대해수욕장', district: '해운대구' },
]

export function getBusanSignguCode(input?: string | null) {
  if (!input) return undefined

  const normalized = input.replace(/\s/g, '')

  for (const [district, code] of Object.entries(BUSAN_SIGNGU_CODE_BY_DISTRICT)) {
    const compactDistrict = district.replace(/\s/g, '')
    if (normalized.includes(compactDistrict) || compactDistrict.includes(normalized)) {
      return code
    }
  }

  for (const [alias, district] of Object.entries(BUSAN_DISTRICT_ALIAS)) {
    const compactAlias = alias.replace(/\s/g, '')
    if (normalized.includes(compactAlias) || compactAlias.includes(normalized)) {
      return BUSAN_SIGNGU_CODE_BY_DISTRICT[district]
    }
  }

  return undefined
}

export function getCrowdTargetByArea(input?: string | null) {
  if (!input) return null
  const normalized = input.replace(/\s/g, '')
  const exactMatch =
    BUSAN_CROWD_TARGETS.find((target) => target.areaLabel.replace(/\s/g, '') === normalized) ?? null

  if (exactMatch) return exactMatch

  return (
    BUSAN_CROWD_TARGETS.find((target) => {
      const areaLabel = target.areaLabel.replace(/\s/g, '')
      return normalized.includes(areaLabel) || areaLabel.includes(normalized)
    }) ?? null
  )
}

export function normalizePlaceName(value: string) {
  return value
    .toLowerCase()
    .replace(/\s+/g, '')
    .replace(/[()[\]{}'"`~!@#$%^&*+=|\\/:;,.?-]/g, '')
}

export function parseDistrictFromAddress(address?: string | null) {
  if (!address) return undefined

  const match = address.match(/부산(?:광역시)?\s+(\S+)/)
  return match?.[1]
}

export function currentYearDateRange() {
  const now = new Date()
  const start = `${now.getFullYear()}0101`
  const end = `${now.getFullYear()}1231`
  return { start, end }
}

export function currentYearMonth() {
  const now = new Date()
  return `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}`
}
