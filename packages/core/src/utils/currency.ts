/**
 * 원화 포맷 유틸리티
 */

/** 원화 포맷 (예: 15,000원) */
export function formatKRW(amount: number, withUnit = true): string {
  const formatted = new Intl.NumberFormat('ko-KR').format(amount)
  return withUnit ? `${formatted}원` : formatted
}

/** 가격 범위 포맷 (예: 15,000~18,000원) */
export function formatPriceRange(low: number, high: number): string {
  return `${formatKRW(low, false)}~${formatKRW(high)}`
}

/** 가격 편차 포맷 (예: +20%, -10%) */
export function formatDeviation(pct: number): string {
  const sign = pct > 0 ? '+' : ''
  return `${sign}${pct}%`
}

/** 원 단위 반올림 (예: 5000 단위) */
export function roundToNearest(amount: number, nearest: number): number {
  return Math.round(amount / nearest) * nearest
}
