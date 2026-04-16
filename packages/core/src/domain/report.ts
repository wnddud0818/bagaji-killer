import type { Category } from './category'

export const FairnessFlag = {
  FAIR: 'FAIR',
  SUSPICIOUS: 'SUSPICIOUS',
  RIPOFF: 'RIPOFF',
} as const

export type FairnessFlag = (typeof FairnessFlag)[keyof typeof FairnessFlag]

export const FAIRNESS_META = {
  [FairnessFlag.FAIR]: {
    label: '합리적',
    color: '#22C55E',
    description: '정상 가격대입니다',
  },
  [FairnessFlag.SUSPICIOUS]: {
    label: '의심',
    color: '#F59E0B',
    description: '가격이 다소 높습니다',
  },
  [FairnessFlag.RIPOFF]: {
    label: '바가지',
    color: '#EF4444',
    description: '바가지 가격으로 의심됩니다',
  },
} as const

export const ReportStatus = {
  PENDING: 'PENDING',
  VERIFIED: 'VERIFIED',
  DISPUTED: 'DISPUTED',
  REJECTED: 'REJECTED',
} as const

export type ReportStatus = (typeof ReportStatus)[keyof typeof ReportStatus]

// 카테고리별 payload 타입
export interface TaxiPayload {
  fromAddress: string
  toAddress: string
  meterFare?: number
  routeDeviation?: boolean
  refusalReason?: string
  estimatedDistanceKm?: number
}

export interface SeafoodPayload {
  claimedWeightG: number
  actualWeightG?: number
  serviceFee?: number
  unit: 'kg' | '마리' | '접'
  marketArea: string
  isLiveSeafood: boolean
}

export interface StreetFoodPayload {
  cashOnlyForced: boolean
  noPriceBoard: boolean
  menuPhotoUrl?: string
}

export interface LodgingPayload {
  checkIn: string
  checkOut: string
  roomType: string
  seatFee?: number
  seasonMultiplier?: number
  bookingChannel?: string
}

export type CategoryPayload =
  | TaxiPayload
  | SeafoodPayload
  | StreetFoodPayload
  | LodgingPayload

export interface ReportSummary {
  id: string
  category: Category
  itemName: string
  price: number
  expectedPrice?: number
  fairness: FairnessFlag
  comment?: string
  occurredAt: string
  lat?: number
  lng?: number
  locationLabel?: string
  venueId?: string
  venueName?: string
  evidenceCount: number
  evidencePreviewUrls: string[]
  trustScore: number
  createdAt: string
}

export function getFairnessMeta(flag: FairnessFlag) {
  return FAIRNESS_META[flag]
}

/** 가격 차이 퍼센트 계산 (기준가 대비) */
export function calcPriceDeviation(price: number, expectedPrice: number): number {
  if (expectedPrice === 0) return 0
  return Math.round(((price - expectedPrice) / expectedPrice) * 100)
}

/** 가격 편차로 FairnessFlag 자동 추정 */
export function inferFairness(deviationPct: number): FairnessFlag {
  if (deviationPct <= 10) return FairnessFlag.FAIR
  if (deviationPct <= 50) return FairnessFlag.SUSPICIOUS
  return FairnessFlag.RIPOFF
}
