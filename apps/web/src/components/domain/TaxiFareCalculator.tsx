'use client'

import { useState } from 'react'
import { formatPriceRange } from '@core/utils/currency'
import { isNightTime } from '@core/utils/date'
import { PlaceSearchField, type PlaceSearchResult } from '@/components/common/PlaceSearchField'

interface TaxiEstimateResult {
  low: number
  high: number
  base: number
  isNight: boolean
  nightSurcharge: number
  distanceM: number
  durationSec: number
  routeTaxiFare?: number
}

interface TaxiFareCalculatorProps {
  className?: string
}

function formatDuration(durationSec: number) {
  const minutes = Math.max(1, Math.round(durationSec / 60))
  return `${minutes}분`
}

function formatDistance(distanceM: number) {
  return distanceM >= 1000
    ? `${(distanceM / 1000).toFixed(1)}km`
    : `${Math.round(distanceM)}m`
}

export function TaxiFareCalculator({ className }: TaxiFareCalculatorProps) {
  const [fromPlace, setFromPlace] = useState<PlaceSearchResult | null>(null)
  const [toPlace, setToPlace] = useState<PlaceSearchResult | null>(null)
  const [result, setResult] = useState<TaxiEstimateResult | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleEstimate() {
    if (!fromPlace || !toPlace) return

    setIsLoading(true)
    setError(null)

    try {
      const params = new URLSearchParams({
        fromLat: String(fromPlace.lat),
        fromLng: String(fromPlace.lng),
        toLat: String(toPlace.lat),
        toLng: String(toPlace.lng),
        departAt: new Date().toISOString(),
      })

      const response = await fetch(`/api/taxi/estimate?${params.toString()}`, {
        cache: 'no-store',
      })

      if (!response.ok) {
        throw new Error('택시 경로를 계산하지 못했습니다')
      }

      const data = (await response.json()) as TaxiEstimateResult
      setResult(data)
    } catch (fetchError) {
      console.error(fetchError)
      setResult(null)
      setError('실제 경로를 계산하지 못했습니다. 잠시 후 다시 시도해주세요.')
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

        <div className="space-y-4">
          <PlaceSearchField
            label="출발지"
            placeholder="예: 부산역, 김해공항"
            value={fromPlace}
            onSelect={(place) => {
              setFromPlace(place)
              setResult(null)
            }}
          />

          <PlaceSearchField
            label="목적지"
            placeholder="예: 해운대, 광안리"
            value={toPlace}
            onSelect={(place) => {
              setToPlace(place)
              setResult(null)
            }}
            bias={fromPlace ? { lat: fromPlace.lat, lng: fromPlace.lng } : null}
          />

          <button
            onClick={handleEstimate}
            disabled={!fromPlace || !toPlace || isLoading}
            className="w-full rounded-lg bg-amber-500 py-2.5 text-sm font-bold text-white transition hover:bg-amber-600 disabled:opacity-50"
          >
            {isLoading ? '실제 경로 계산 중...' : '요금 계산하기'}
          </button>
        </div>

        {error && (
          <div className="mt-4 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {result && (
          <div className="mt-4 rounded-xl bg-amber-50 p-4">
            <div className="text-center">
              <p className="text-sm text-gray-500">예상 요금</p>
              <p className="mt-1 text-3xl font-bold text-amber-600">
                {formatPriceRange(result.low, result.high)}
              </p>
              <p className="mt-2 text-sm text-gray-500">
                실제 경로 {formatDistance(result.distanceM)} · 약 {formatDuration(result.durationSec)}
              </p>
              {result.routeTaxiFare ? (
                <p className="mt-1 text-xs text-amber-700">
                  카카오 경로 기준 예상 택시비 {result.routeTaxiFare.toLocaleString()}원
                </p>
              ) : null}
              {result.isNight && (
                <p className="mt-1 text-xs text-amber-600">
                  심야 할증 {result.nightSurcharge.toLocaleString()}원 포함
                </p>
              )}
            </div>
            <p className="mt-3 text-center text-xs text-gray-400">
              ※ 도로 상황과 승객 호출 위치에 따라 실제 요금은 달라질 수 있습니다.
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
