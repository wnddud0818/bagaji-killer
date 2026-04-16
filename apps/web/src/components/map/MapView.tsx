'use client'

import { useEffect, useRef, useState } from 'react'
import { loadKakaoMapSdk, type KakaoMap } from '@/lib/kakao-map-loader'
import { env } from '@/lib/env'
import { BUSAN_MAP_CENTER, BUSAN_MAP_ZOOM } from '@/lib/constants'

export interface MapMarkerData {
  id: string
  lat: number
  lng: number
  category?: string
  label?: string
  onClick?: () => void
}

export interface MapViewProps {
  center?: { lat: number; lng: number }
  level?: number
  markers?: MapMarkerData[]
  className?: string
  onMapReady?: (map: KakaoMap) => void
}

/**
 * 카카오맵 래퍼 컴포넌트
 * 서버/클라이언트 분리를 위해 'use client' 사용
 * MapView의 props 인터페이스는 React Native 포팅을 고려해 설계
 */
export function MapView({
  center = BUSAN_MAP_CENTER,
  level = BUSAN_MAP_ZOOM,
  markers = [],
  className,
  onMapReady,
}: MapViewProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const mapRef = useRef<KakaoMap | null>(null)
  const [isLoaded, setIsLoaded] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false

    async function initMap() {
      try {
        await loadKakaoMapSdk(env.NEXT_PUBLIC_KAKAO_MAP_APP_KEY)
        if (cancelled || !containerRef.current) return

        const { kakao } = window
        const mapCenter = new kakao.maps.LatLng(center.lat, center.lng)
        const map = new kakao.maps.Map(containerRef.current, {
          center: mapCenter,
          level,
        })
        mapRef.current = map
        setIsLoaded(true)
        onMapReady?.(map)
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message : '지도 로드 실패')
      }
    }

    initMap()
    return () => { cancelled = true }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // 마커 동기화
  useEffect(() => {
    if (!isLoaded || !mapRef.current) return
    const { kakao } = window
    const kakaoMarkers: ReturnType<typeof window.kakao.maps.Marker.prototype.setMap>[] = []

    markers.forEach((m) => {
      const pos = new kakao.maps.LatLng(m.lat, m.lng)
      const marker = new kakao.maps.Marker({ position: pos, map: mapRef.current! })
      if (m.onClick) {
        kakao.maps.event.addListener(marker, 'click', m.onClick)
      }
      kakaoMarkers.push(marker)
    })

    return () => {
      kakaoMarkers.forEach((marker) => {
        // @ts-expect-error — marker type
        marker.setMap?.(null)
      })
    }
  }, [isLoaded, markers])

  if (error) {
    return (
      <div className="flex h-full items-center justify-center bg-gray-50 text-sm text-gray-500">
        지도를 불러올 수 없습니다 ({error})
      </div>
    )
  }

  return (
    <div className={className ?? 'h-full w-full'} style={{ position: 'relative' }}>
      <div ref={containerRef} className="h-full w-full" />
      {!isLoaded && (
        <div className="absolute inset-0 flex items-center justify-center bg-gray-50">
          <span className="text-sm text-gray-400">지도 불러오는 중...</span>
        </div>
      )}
    </div>
  )
}
