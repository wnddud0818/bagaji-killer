'use client'

import { useState } from 'react'
import { formatKRW } from '@core/utils/currency'
import { cn } from '@/lib/utils'

interface LodgingFairPriceAlertProps {
  className?: string
}

const AREAS = ['해운대', '광안리', '송정', '남포동'] as const
const ROOM_TYPES = ['스탠다드', '디럭스', '패밀리'] as const

export function LodgingFairPriceAlert({ className }: LodgingFairPriceAlertProps) {
  const [area, setArea] = useState<string>('해운대')
  const [checkIn, setCheckIn] = useState('')
  const [checkOut, setCheckOut] = useState('')
  const [roomType, setRoomType] = useState<string>('스탠다드')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [result, setResult] = useState<{
    fairMin: number
    fairMax: number
    season: string
    isPeak: boolean
  } | null>(null)

  async function handleCheck() {
    if (!checkIn) return

    setIsLoading(true)
    setError(null)

    try {
      const params = new URLSearchParams({
        area,
        checkIn,
        roomType,
      })

      if (checkOut) {
        params.set('checkOut', checkOut)
      }

      const response = await fetch(`/api/lodging/fair-price?${params.toString()}`, {
        cache: 'no-store',
      })

      if (!response.ok) {
        const payload = (await response.json().catch(() => null)) as { error?: string } | null
        throw new Error(payload?.error ?? '숙박 공정 가격을 찾을 수 없습니다')
      }

      const data = (await response.json()) as {
        fairMin: number
        fairMax: number
        season: string
        isPeak: boolean
      }

      setResult(data)
    } catch (fetchError) {
      console.error(fetchError)
      setResult(null)
      setError(
        fetchError instanceof Error
          ? fetchError.message
          : '숙박 공정 가격 조회에 실패했습니다'
      )
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className={cn('rounded-2xl border border-gray-100 bg-white p-5 shadow-sm', className)}>
      <h2 className="mb-4 flex items-center gap-2 text-base font-bold text-gray-900">
        🏨 숙박 공정 가격 확인
      </h2>

      <div className="space-y-3">
        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700">지역</label>
          <div className="flex flex-wrap gap-2">
            {AREAS.map((value) => (
              <button
                key={value}
                onClick={() => setArea(value)}
                className={cn(
                  'rounded-full border px-3 py-1 text-sm transition',
                  area === value
                    ? 'border-purple-500 bg-purple-500 text-white'
                    : 'border-gray-200 text-gray-600 hover:border-gray-300'
                )}
              >
                {value}
              </button>
            ))}
          </div>
        </div>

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

        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700">객실 유형</label>
          <select
            value={roomType}
            onChange={(e) => setRoomType(e.target.value)}
            className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-purple-400 focus:ring-2 focus:ring-purple-50"
          >
            {ROOM_TYPES.map((value) => (
              <option key={value} value={value}>
                {value}
              </option>
            ))}
          </select>
        </div>

        <button
          onClick={handleCheck}
          disabled={!checkIn || isLoading}
          className="w-full rounded-lg bg-purple-500 py-2.5 text-sm font-bold text-white transition hover:bg-purple-600 disabled:opacity-50"
        >
          {isLoading ? '공정 가격 조회 중...' : '공정 가격 확인'}
        </button>
      </div>

      {error && (
        <div className="mt-4 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {result && (
        <div className={cn('mt-4 rounded-xl p-4', result.isPeak ? 'bg-red-50' : 'bg-green-50')}>
          <div className="mb-2 flex items-center gap-2">
            <span
              className={cn(
                'rounded-full px-2 py-0.5 text-xs font-bold text-white',
                result.isPeak ? 'bg-red-500' : 'bg-green-500'
              )}
            >
              {result.season}
            </span>
            <span className="text-sm font-semibold text-gray-700">
              {area} · {roomType}
            </span>
          </div>
          <p className="text-sm text-gray-500">1박 공정 가격 가이드</p>
          <p className="mt-1 text-2xl font-bold text-gray-900">
            {formatKRW(result.fairMin, false)} ~ {formatKRW(result.fairMax)}
          </p>
          <p className="mt-2 text-xs text-gray-500">
            이 범위를 크게 초과하면 바가지 가능성이 있습니다.
          </p>
        </div>
      )}
    </div>
  )
}
