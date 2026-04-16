'use client'

import Link from 'next/link'
import type { Route } from 'next'
import { useEffect, useMemo, useState } from 'react'
import { CATEGORY_META, type Category } from '@core/domain/category'
import { BUSAN_MAP_CENTER } from '@/lib/constants'
import { cn } from '@/lib/utils'
import { DomainFilterBar } from './DomainFilterBar'
import { MapView, type MapMarkerData } from './MapView'

interface MapMarkerResponse {
  id: string
  type: 'REPORT' | 'VENUE'
  category: Category
  lat: number
  lng: number
  title: string
  subtitle: string
  href: Route
  trustBadge?: string
  fairness?: string
}

export function MapScreen() {
  const [selectedCategories, setSelectedCategories] = useState<Category[]>([])
  const [center, setCenter] = useState<{ lat: number; lng: number }>(BUSAN_MAP_CENTER)
  const [markers, setMarkers] = useState<MapMarkerResponse[]>([])
  const [selectedMarker, setSelectedMarker] = useState<MapMarkerResponse | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    if (!navigator.geolocation) return

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setCenter({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        })
      },
      () => undefined,
      { enableHighAccuracy: true, timeout: 8000 }
    )
  }, [])

  useEffect(() => {
    let cancelled = false

    async function fetchMarkers() {
      setIsLoading(true)
      try {
        const params = new URLSearchParams({
          lat: String(center.lat),
          lng: String(center.lng),
          radiusM: '6000',
        })
        const response = await fetch(`/api/map/markers?${params.toString()}`)
        if (!response.ok) throw new Error('markers failed')

        const data = (await response.json()) as MapMarkerResponse[]
        if (!cancelled) {
          setMarkers(data)
        }
      } catch (error) {
        console.error(error)
        if (!cancelled) {
          setMarkers([])
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false)
        }
      }
    }

    void fetchMarkers()

    return () => {
      cancelled = true
    }
  }, [center.lat, center.lng])

  const filteredMarkers = useMemo(() => {
    if (selectedCategories.length === 0) return markers
    return markers.filter((marker) => selectedCategories.includes(marker.category))
  }, [markers, selectedCategories])

  const mapMarkers: MapMarkerData[] = useMemo(
    () =>
      filteredMarkers.map((marker) => ({
        id: marker.id,
        lat: marker.lat,
        lng: marker.lng,
        label: marker.title,
        description: marker.subtitle,
        category: marker.category,
        color:
          marker.type === 'REPORT'
            ? CATEGORY_META[marker.category].color
            : '#111827',
        onClick: () => setSelectedMarker(marker),
      })),
    [filteredMarkers]
  )

  return (
    <div className="relative flex h-[calc(100dvh-3.5rem)] flex-col">
      <div className="border-b border-gray-100 bg-white px-4">
        <DomainFilterBar selected={selectedCategories} onChange={setSelectedCategories} />
        <p className="pb-2 text-xs text-gray-400">
          ● 검정 마커는 업소, 컬러 마커는 실제 사용자 제보입니다.
        </p>
      </div>

      <div className="relative flex-1">
        <MapView center={center} level={5} className="h-full w-full" markers={mapMarkers} />

        {isLoading && (
          <div className="absolute left-1/2 top-4 -translate-x-1/2 rounded-full bg-white/95 px-4 py-2 text-sm text-gray-500 shadow-sm">
            주변 마커를 불러오는 중...
          </div>
        )}
      </div>

      {selectedMarker && (
        <div className="absolute bottom-20 left-4 right-4 z-30 rounded-2xl border border-gray-100 bg-white p-4 shadow-xl md:bottom-6 md:left-auto md:right-6 md:w-[360px]">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
                {selectedMarker.type === 'REPORT' ? '사용자 제보' : '업소 정보'}
              </p>
              <h2 className="mt-1 text-lg font-bold text-gray-900">{selectedMarker.title}</h2>
              <p className="mt-1 text-sm text-gray-500">{selectedMarker.subtitle}</p>
            </div>
            <button
              type="button"
              onClick={() => setSelectedMarker(null)}
              className="rounded-full p-2 text-gray-400 transition hover:bg-gray-50 hover:text-gray-600"
            >
              ✕
            </button>
          </div>

          <div className="mt-4 flex items-center justify-between gap-2">
            <span
              className={cn(
                'rounded-full px-2.5 py-1 text-xs font-semibold text-white',
                selectedMarker.type === 'REPORT' ? '' : 'bg-gray-900'
              )}
              style={
                selectedMarker.type === 'REPORT'
                  ? { backgroundColor: CATEGORY_META[selectedMarker.category].color }
                  : undefined
              }
            >
              {CATEGORY_META[selectedMarker.category].shortLabel}
            </span>
            <Link
              href={selectedMarker.href}
              className="rounded-xl bg-red-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-600"
            >
              자세히 보기
            </Link>
          </div>
        </div>
      )}
    </div>
  )
}
