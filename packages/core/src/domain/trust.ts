/**
 * 신뢰도 점수 계산 순수 함수
 * 제보의 신뢰도를 0~100 범위로 산출합니다.
 */

export interface TrustInput {
  evidenceCount: number       // 첨부 증거(사진/영수증) 수
  trustVotes: number          // 신뢰 투표 수
  distrustVotes: number       // 불신 투표 수
  duplicateVotes: number      // 중복 신고 투표 수
  authorTrustScore: number    // 작성자 누적 신뢰 점수 (0~100)
  daysSinceReport: number     // 제보 후 경과 일수
}

/** 가중치 설정 */
const WEIGHTS = {
  evidence: 20,        // 증거당 최대 기여 점수
  maxEvidence: 3,      // 최대 인정 증거 수
  trust: 5,            // 신뢰 투표당 점수
  distrust: -8,        // 불신 투표당 점수
  duplicate: -15,      // 중복 신고당 페널티
  authorBase: 0.2,     // 작성자 신뢰도 기여 비율
  recencyHalfLifeDays: 180, // 신뢰도 반감기 (일)
} as const

/**
 * 신뢰도 점수를 0~100 범위로 계산합니다.
 */
export function computeTrust(input: TrustInput): number {
  const evidenceScore =
    Math.min(input.evidenceCount, WEIGHTS.maxEvidence) * WEIGHTS.evidence

  const voteScore =
    input.trustVotes * WEIGHTS.trust +
    input.distrustVotes * WEIGHTS.distrust +
    input.duplicateVotes * WEIGHTS.duplicate

  const authorScore = input.authorTrustScore * WEIGHTS.authorBase

  // 시간 경과에 따른 감쇄 (지수 함수)
  const recencyFactor = Math.pow(
    0.5,
    input.daysSinceReport / WEIGHTS.recencyHalfLifeDays
  )

  const raw = (evidenceScore + voteScore + authorScore) * recencyFactor
  return Math.max(0, Math.min(100, Math.round(raw)))
}

/** 신뢰도 점수 → 등급 */
export function getTrustGrade(score: number): 'low' | 'medium' | 'high' {
  if (score >= 60) return 'high'
  if (score >= 30) return 'medium'
  return 'low'
}

export const TRUST_GRADE_META = {
  high: { label: '신뢰', color: '#22C55E' },
  medium: { label: '보통', color: '#F59E0B' },
  low: { label: '낮음', color: '#9CA3AF' },
} as const
