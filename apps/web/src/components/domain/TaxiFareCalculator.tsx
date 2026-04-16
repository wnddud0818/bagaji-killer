'use client'

import { useState } from 'react'
import { estimateTaxiFare, BUSAN_DEFAULT_FARE_TABLE } from '@core/domain/taxi-fare'
import { formatPriceRange } from '@core/utils/currency'
import { isNightTime } from '@core/utils/date'

interface TaxiFareCalculatorProps {
  className?: string
}

export function TaxiFareCalculator({ className }: TaxiFareCalculatorProps) {
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [result, setResult] = useState<ReturnType<typeof estimateTaxiFare> | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  async function handleEstimate() {
    if (!from || !to) return
    setIsLoading(true)
    try {
      // TODO: 실제로는 Kakao Directions API로 거리/시간 조회
      // 현재는 데모용 목 데이터 사용
      const MOCK_DISTANCE_M = 15000
      const MOCK_DURATION_SEC = 1200

      const estimate = estimateTaxiFare({
        distanceM: MOCK_DISTANCE_M,
        durationSec: MOCK_DURATION_SEC,
        departAt: new Date(),
        table: BUSAN_DEFAULT_FARE_TABLE,
      })
      setResult(estimate)
    } finally {
      setIsLoading(false)
    }
  }

  const now = new Date()
  const isNight = isNightTime(now)

  return (
    <div className={className}>
      <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
        <h2 className="mb-4 flex items-center gap-2 text-base font-bold text-gray-900">
          🚖 택시 예상 요금 계산기
          {isNight && (
            <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-700">
              심야 할증 중
            </span>
          )}
        </h2>

        <div className="space-y-3">
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">출발지</label>
            <input
              type="text"
              placeholder="예: 부산역, 김해공항"
              value={from}
              onChange={(e) => setFrom(e.target.value)}
              className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-50"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">목적지</label>
            <input
              type="text"
              placeholder="예: 해운대, 광안리"
              value={to}
              onChange={(e) => setTo(e.target.value)}
              className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-50"
            />
          </div>

          <button
            onClick={handleEstimate}
            disabled={!from || !to || isLoading}
            className="w-full rounded-lg bg-amber-500 py-2.5 text-sm font-bold text-white transition hover:bg-amber-600 disabled:opacity-50"
          >
            {isLoading ? '계산 중...' : '요금 계산하기'}
          </button>
        </div>

        {result && (
          <div className="mt-4 rounded-xl bg-amber-50 p-4">
            <div className="text-center">
              <p className="text-sm text-gray-500">예상 요금</p>
              <p className="mt-1 text-3xl font-bold text-amber-600">
                {formatPriceRange(result.low, result.high)}
              </p>
              {result.isNight && (
                <p className="mt-1 text-xs text-amber-600">
                  심야 할증 {result.nightSurcharge.toLocaleString()}원 포함
                </p>
              )}
            </div>
            <p className="mt-3 text-center text-xs text-gray-400">
              ※ 실제 교통 상황에 따라 다를 수 있습니다
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
