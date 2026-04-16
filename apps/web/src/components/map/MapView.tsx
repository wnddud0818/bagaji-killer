'use client'

import { useEffect, useRef, useState } from 'react'
import {
  loadKakaoMapSdk,
  type KakaoInfoWindow,
  type KakaoMap,
  type KakaoMarker,
  type KakaoMouseEvent,
} from '@/lib/kakao-map-loader'
import { env } from '@/lib/env'
import { BUSAN_MAP_CENTER, BUSAN_MAP_ZOOM } from '@/lib/constants'

export interface MapMarkerData {
  id: string
  lat: number
  lng: number
  category?: string
  label?: string
  description?: string
  color?: string
  onClick?: () => void
}

export interface MapViewProps {
  center?: { lat: number; lng: number }
  level?: number
  markers?: MapMarkerData[]
  className?: string
  onMapReady?: (map: KakaoMap) => void
  onMapClick?: (coords: { lat: number; lng: number }) => void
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
  onMapClick,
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
    return () => {
      cancelled = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (!isLoaded || !mapRef.current) return
    const { kakao } = window
    mapRef.current.setCenter(new kakao.maps.LatLng(center.lat, center.lng))
    mapRef.current.setLevel(level)
  }, [center, isLoaded, level])

  useEffect(() => {
    if (!isLoaded || !mapRef.current || !onMapClick) return

    const { kakao } = window
    const handleClick = (mouseEvent?: KakaoMouseEvent) => {
      if (!mouseEvent) return

      onMapClick({
        lat: mouseEvent.latLng.getLat(),
        lng: mouseEvent.latLng.getLng(),
      })
    }

    kakao.maps.event.addListener(mapRef.current, 'click', handleClick)

    return () => {
      kakao.maps.event.removeListener(mapRef.current, 'click', handleClick)
    }
  }, [isLoaded, onMapClick])

  // 마커 동기화
  useEffect(() => {
    if (!isLoaded || !mapRef.current) return
    const { kakao } = window
    const kakaoMarkers: KakaoMarker[] = []
    const infoWindows: KakaoInfoWindow[] = []

    function escapeHtml(value: string) {
      return value
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;')
    }

    function createMarkerImage(color: string) {
      const svg = `
        <svg xmlns="http://www.w3.org/2000/svg" width="34" height="44" viewBox="0 0 34 44">
          <path d="M17 0C7.611 0 0 7.611 0 17c0 12.75 17 27 17 27s17-14.25 17-27C34 7.611 26.389 0 17 0z" fill="${color}"/>
          <circle cx="17" cy="17" r="7" fill="white"/>
        </svg>
      `.trim()

      return new kakao.maps.MarkerImage(
        `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`,
        new kakao.maps.Size(34, 44),
        { offset: new kakao.maps.Point(17, 44) }
      )
    }

    markers.forEach((m) => {
      const pos = new kakao.maps.LatLng(m.lat, m.lng)
      const marker = new kakao.maps.Marker({
        position: pos,
        map: mapRef.current!,
        ...(m.color ? { image: createMarkerImage(m.color) } : {}),
      })

      if (m.label || m.description) {
        const infoWindow = new kakao.maps.InfoWindow({
          content: `
            <div style="padding:10px 12px;max-width:220px;">
              ${m.label ? `<div style="font-weight:700;color:#111827;">${escapeHtml(m.label)}</div>` : ''}
              ${m.description ? `<div style="margin-top:4px;font-size:12px;color:#6B7280;">${escapeHtml(m.description)}</div>` : ''}
            </div>
          `,
        })

        kakao.maps.event.addListener(marker, 'click', () => {
          infoWindow.open(mapRef.current!, marker)
          m.onClick?.()
        })
        infoWindows.push(infoWindow)
      } else if (m.onClick) {
        kakao.maps.event.addListener(marker, 'click', m.onClick)
      }

      kakaoMarkers.push(marker)
    })

    return () => {
      kakaoMarkers.forEach((marker) => {
        marker.setMap(null)
      })
      infoWindows.forEach((infoWindow) => infoWindow.close())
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
