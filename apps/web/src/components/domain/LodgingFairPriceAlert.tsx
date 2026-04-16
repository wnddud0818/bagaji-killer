'use client'

import { useState } from 'react'
import { formatKRW } from '@core/utils/currency'
import { isBusanPeakSeason } from '@core/utils/date'
import { cn } from '@/lib/utils'

interface LodgingFairPriceAlertProps {
  className?: string
}

const AREAS = ['해운대', '광안리', '송정', '남포동'] as const

export function LodgingFairPriceAlert({ className }: LodgingFairPriceAlertProps) {
  const [area, setArea] = useState<string>('해운대')
  const [checkIn, setCheckIn] = useState('')
  const [checkOut, setCheckOut] = useState('')
  const [result, setResult] = useState<{
    fairMin: number
    fairMax: number
    season: string
    isPeak: boolean
  } | null>(null)

  function handleCheck() {
    if (!checkIn) return
    const date = new Date(checkIn)
    const isPeak = isBusanPeakSeason(date)

    // TODO: 실제로는 /api/lodging/fair-price API 조회
    setResult({
      fairMin: isPeak ? 150000 : 70000,
      fairMax: isPeak ? 300000 : 150000,
      season: isPeak ? '성수기' : '비수기',
      isPeak,
    })
  }

  return (
    <div className={cn('rounded-2xl border border-gray-100 bg-white p-5 shadow-sm', className)}>
      <h2 className="mb-4 flex items-center gap-2 text-base font-bold text-gray-900">
        🏨 숙박 공정 가격 확인
      </h2>

      <div className="space-y-3">
        {/* 지역 선택 */}
        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700">지역</label>
          <div className="flex gap-2 flex-wrap">
            {AREAS.map((a) => (
              <button
                key={a}
                onClick={() => setArea(a)}
                className={cn(
                  'rounded-full border px-3 py-1 text-sm transition',
                  area === a
                    ? 'border-purple-500 bg-purple-500 text-white'
                    : 'border-gray-200 text-gray-600 hover:border-gray-300'
                )}
              >
                {a}
              </button>
            ))}
          </div>
        </div>

        {/* 날짜 */}
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">체크인</label>
            <input
              type="date"
              value={checkIn}
              onChange={(e) => setCheckIn(e.target.value)}
              className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-purple-400 focus:ring-2 focus:ring-purple-50"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">체크아웃</label>
            <input
              type="date"
              value={checkOut}
              onChange={(e) => setCheckOut(e.target.value)}
              className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-purple-400 focus:ring-2 focus:ring-purple-50"
            />
          </div>
        </div>

        <button
          onClick={handleCheck}
          disabled={!checkIn}
          className="w-full rounded-lg bg-purple-500 py-2.5 text-sm font-bold text-white transition hover:bg-purple-600 disabled:opacity-50"
        >
          공정 가격 확인
        </button>
      </div>

      {result && (
        <div className={cn('mt-4 rounded-xl p-4', result.isPeak ? 'bg-red-50' : 'bg-green-50')}>
          <div className="flex items-center gap-2 mb-2">
            <span className={cn('rounded-full px-2 py-0.5 text-xs font-bold text-white', result.isPeak ? 'bg-red-500' : 'bg-green-500')}>
              {result.season}
            </span>
            <span className="text-sm font-semibold text-gray-700">{area}</span>
          </div>
          <p className="text-sm text-gray-500">스탠다드룸 1박 공정 가격</p>
          <p className="mt-1 text-2xl font-bold text-gray-900">
            {formatKRW(result.fairMin, false)} ~ {formatKRW(result.fairMax)}
          </p>
          <p className="mt-2 text-xs text-gray-500">
            이 범위를 크게 초과하면 바가지일 수 있습니다
          </p>
        </div>
      )}
    </div>
  )
}
