'use client'

/**
 * 카카오맵 JavaScript SDK 동적 로더
 * 클라이언트 사이드 전용. 중복 로드 방지를 위해 Promise 캐시 사용.
 */

declare global {
  interface Window {
    kakao: {
      maps: {
        load: (callback: () => void) => void
        Map: new (container: HTMLElement, options: KakaoMapOptions) => KakaoMap
        LatLng: new (lat: number, lng: number) => KakaoLatLng
        Size: new (width: number, height: number) => KakaoSize
        Point: new (x: number, y: number) => KakaoPoint
        MarkerImage: new (
          src: string,
          size: KakaoSize,
          options?: { offset?: KakaoPoint }
        ) => KakaoMarkerImage
        Marker: new (options: {
          position: KakaoLatLng
          map?: KakaoMap
          image?: KakaoMarkerImage
        }) => KakaoMarker
        InfoWindow: new (options: { content: string; removable?: boolean }) => KakaoInfoWindow
        MarkerClusterer: new (options: {
          map: KakaoMap
          averageCenter?: boolean
          minLevel?: number
        }) => KakaoMarkerClusterer
        event: {
          addListener: (
            target: unknown,
            type: string,
            handler: (mouseEvent?: KakaoMouseEvent) => void
          ) => void
          removeListener: (
            target: unknown,
            type: string,
            handler: (mouseEvent?: KakaoMouseEvent) => void
          ) => void
        }
      }
    }
  }
}

export interface KakaoMapOptions {
  center: KakaoLatLng
  level: number
}
export interface KakaoLatLng {
  getLat: () => number
  getLng: () => number
}
export type KakaoSize = object
export type KakaoPoint = object
export type KakaoMarkerImage = object
export interface KakaoMap {
  setCenter: (latlng: KakaoLatLng) => void
  setLevel: (level: number) => void
  getCenter: () => KakaoLatLng
  getLevel: () => number
}
export interface KakaoMarker {
  setMap: (map: KakaoMap | null) => void
  getPosition: () => KakaoLatLng
}
export interface KakaoInfoWindow {
  open: (map: KakaoMap, marker: KakaoMarker) => void
  close: () => void
}
export interface KakaoMouseEvent {
  latLng: KakaoLatLng
}
export interface KakaoMarkerClusterer {
  addMarker: (marker: KakaoMarker) => void
  addMarkers: (markers: KakaoMarker[]) => void
  clear: () => void
}

let loadPromise: Promise<void> | null = null

export function loadKakaoMapSdk(appKey: string): Promise<void> {
  if (typeof window === 'undefined') return Promise.resolve()
  if (window.kakao?.maps && typeof window.kakao.maps.Map === 'function') {
    return Promise.resolve()
  }
  if (loadPromise) return loadPromise

  loadPromise = new Promise((resolve, reject) => {
    const script = document.createElement('script')
    script.src = `//dapi.kakao.com/v2/maps/sdk.js?appkey=${appKey}&libraries=services,clusterer&autoload=false`
    script.async = true
    script.onload = () => {
      window.kakao.maps.load(() => resolve())
    }
    script.onerror = () => reject(new Error('카카오맵 SDK 로드 실패'))
    document.head.appendChild(script)
  })

  return loadPromise
}
