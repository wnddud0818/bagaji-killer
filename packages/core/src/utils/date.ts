/**
 * 날짜/시간 유틸리티
 */

/** ISO 날짜 문자열 → 상대 시간 (예: '3시간 전') */
export function relativeTime(isoString: string): string {
  const diff = Date.now() - new Date(isoString).getTime()
  const seconds = Math.floor(diff / 1000)
  const minutes = Math.floor(seconds / 60)
  const hours = Math.floor(minutes / 60)
  const days = Math.floor(hours / 24)
  const weeks = Math.floor(days / 7)
  const months = Math.floor(days / 30)

  if (seconds < 60) return '방금 전'
  if (minutes < 60) return `${minutes}분 전`
  if (hours < 24) return `${hours}시간 전`
  if (days < 7) return `${days}일 전`
  if (weeks < 4) return `${weeks}주 전`
  if (months < 12) return `${months}개월 전`
  return `${Math.floor(months / 12)}년 전`
}

/** Date → 'YYYY-MM-DD' */
export function toDateString(date: Date): string {
  return date.toISOString().split('T')[0] ?? ''
}

/** 심야 시간 여부 (23:00~04:00) */
export function isNightTime(date: Date): boolean {
  const hour = date.getHours()
  return hour >= 23 || hour < 4
}

/** 부산 성수기 여부 (7~8월, 불꽃축제 주변) */
export function isBusanPeakSeason(date: Date): boolean {
  const month = date.getMonth() + 1 // 1-12
  // 여름 성수기: 7~8월
  if (month === 7 || month === 8) return true
  // 불꽃축제: 매년 10월 마지막 주 토요일 (근사치)
  if (month === 10) return true
  return false
}
