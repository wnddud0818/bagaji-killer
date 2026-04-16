/**
 * 부산 택시 요금 추정 순수 함수
 * 실제 요금 테이블은 DB에서 조회하고, 이 함수에 주입합니다.
 */

export interface TaxiFareTable {
  region: string
  baseFare: number          // 기본요금 (원)
  baseDistanceM: number     // 기본 거리 (미터)
  perMeterFare: number      // 미터당 요금 (원)
  perTimeFare: number       // 초당 시간 요금 (원)
  nightMultiplier: number   // 심야 할증 배율 (예: 1.2 = 20%)
  nightStartHour: number    // 심야 시작 시간 (24시 기준)
  nightEndHour: number      // 심야 종료 시간
}

export interface FareEstimateInput {
  distanceM: number       // 예상 거리 (미터)
  durationSec: number     // 예상 시간 (초)
  departAt: Date          // 출발 시간 (심야 할증 판단)
  table: TaxiFareTable
}

export interface FareEstimate {
  low: number    // 하한 요금
  high: number   // 상한 요금 (20% 여유)
  base: number   // 기본 산출 요금
  isNight: boolean
  nightSurcharge: number
}

/**
 * 택시 요금 추정
 * 거리·시간 기반 미터 요금 계산 + 심야 할증 적용
 */
export function estimateTaxiFare(input: FareEstimateInput): FareEstimate {
  const { distanceM, durationSec, departAt, table } = input
  const hour = departAt.getHours()

  const isNight =
    hour >= table.nightStartHour || hour < table.nightEndHour

  // 기본 요금 계산
  let base = table.baseFare
  const extraDistanceM = Math.max(0, distanceM - table.baseDistanceM)
  base += Math.ceil(extraDistanceM * table.perMeterFare)
  base += Math.ceil(durationSec * table.perTimeFare)

  const nightSurcharge = isNight
    ? Math.round(base * (table.nightMultiplier - 1))
    : 0
  const total = base + nightSurcharge

  return {
    base: total,
    low: Math.round(total * 0.95 / 100) * 100,   // 5% 하향, 100원 단위
    high: Math.round(total * 1.2 / 100) * 100,    // 20% 상향
    isNight,
    nightSurcharge,
  }
}

/**
 * 부산 표준 요금 테이블 (2024년 기준)
 * 실제 운영 시 DB에서 최신 값을 조회합니다.
 */
export const BUSAN_DEFAULT_FARE_TABLE: TaxiFareTable = {
  region: '부산',
  baseFare: 4000,
  baseDistanceM: 1600,
  perMeterFare: 0.1,       // 100m당 약 10원 → m당 0.1원
  perTimeFare: 0.033,      // 30초당 약 1원 → 초당 0.033원
  nightMultiplier: 1.2,
  nightStartHour: 23,
  nightEndHour: 4,
}
