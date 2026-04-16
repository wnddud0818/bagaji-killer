import type { Category } from './category'

export const TrustBadgeKind = {
  HONEST_SCALE: 'HONEST_SCALE',
  HONEST_STORE: 'HONEST_STORE',
  FAIR_PRICE: 'FAIR_PRICE',
  VERIFIED_LODGING: 'VERIFIED_LODGING',
} as const

export type TrustBadgeKind = (typeof TrustBadgeKind)[keyof typeof TrustBadgeKind]

export const TRUST_BADGE_META = {
  [TrustBadgeKind.HONEST_SCALE]: {
    label: '양심저울',
    description: '무게 측정이 투명하게 확인된 수산물 매장',
    iconKey: 'scale',
    color: '#3B82F6',
  },
  [TrustBadgeKind.HONEST_STORE]: {
    label: '양심가게',
    description: '메뉴판 가격이 투명하게 공개된 노점/먹거리',
    iconKey: 'heart',
    color: '#22C55E',
  },
  [TrustBadgeKind.FAIR_PRICE]: {
    label: '공정가격',
    description: '표준 요금대를 준수하는 인증 매장',
    iconKey: 'check-circle',
    color: '#8B5CF6',
  },
  [TrustBadgeKind.VERIFIED_LODGING]: {
    label: '안심숙소',
    description: '성수기 요금 기준을 준수하는 숙소',
    iconKey: 'shield',
    color: '#F59E0B',
  },
} as const

export interface VenueSummary {
  id: string
  name: string
  category: Category
  address: string
  district: string
  area?: string
  lat: number
  lng: number
  trustBadge?: TrustBadgeKind
  reportCount: number
  avgPrice?: number
  lastReportedAt?: string
  officialSource?: string
  officialContentId?: string
  officialContentTypeId?: number
  officialTitle?: string
  officialImage?: string
  officialThumbnail?: string
  officialOverview?: string
  officialHomepage?: string
  officialTel?: string
}

export function getTrustBadgeMeta(badge: TrustBadgeKind) {
  return TRUST_BADGE_META[badge]
}

/** 구 이름에서 약칭 추출 (예: '해운대구' → '해운대') */
export function shortenDistrict(district: string): string {
  return district.replace(/[구군]/g, '')
}
