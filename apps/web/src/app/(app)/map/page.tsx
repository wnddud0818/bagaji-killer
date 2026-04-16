'use client'

import { useState } from 'react'
import { MapView } from '@/components/map/MapView'
import { DomainFilterBar } from '@/components/map/DomainFilterBar'
import type { Category } from '@core/domain/category'
import { BUSAN_MAP_CENTER } from '@/lib/constants'

export default function MapPage() {
  const [selectedCategories, setSelectedCategories] = useState<Category[]>([])

  return (
    <div className="flex h-[calc(100dvh-3.5rem)] flex-col">
      {/* 필터 바 */}
      <div className="border-b border-gray-100 bg-white px-4">
        <DomainFilterBar
          selected={selectedCategories}
          onChange={setSelectedCategories}
        />
      </div>

      {/* 지도 */}
      <div className="flex-1">
        <MapView
          center={BUSAN_MAP_CENTER}
          level={11}
          className="h-full w-full"
          // TODO: 필터 조건에 맞는 제보 마커 표시
          markers={[]}
        />
      </div>
    </div>
  )
}
