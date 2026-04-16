import Image from 'next/image'
import type { OfficialPlaceSummary } from '@/server/visit-korea/service'
import { cn } from '@/lib/utils'

interface OfficialPlaceCardProps {
  place: OfficialPlaceSummary
  badgeLabel?: string
  className?: string
}

export function OfficialPlaceCard({
  place,
  badgeLabel = '공식 관광정보',
  className,
}: OfficialPlaceCardProps) {
  return (
    <div
      className={cn(
        'overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm',
        className
      )}
    >
      <div className="relative aspect-[4/3] bg-gray-50">
        {place.image ? (
          <Image
            src={place.image}
            alt={place.title}
            fill
            className="object-cover"
            sizes="(max-width: 768px) 100vw, 33vw"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-4xl">🏝️</div>
        )}
        <span className="absolute left-3 top-3 rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-semibold text-gray-700 shadow-sm">
          {badgeLabel}
        </span>
      </div>

      <div className="space-y-2 p-4">
        <div>
          <h3 className="line-clamp-1 font-semibold text-gray-900">{place.title}</h3>
          {place.address && (
            <p className="mt-1 line-clamp-2 text-sm text-gray-500">{place.address}</p>
          )}
        </div>

        {place.overview && <p className="line-clamp-3 text-sm text-gray-600">{place.overview}</p>}

        <div className="flex flex-wrap gap-2 text-xs text-gray-400">
          {place.district && (
            <span className="rounded-full bg-gray-50 px-2 py-1 text-gray-500">
              {place.district}
            </span>
          )}
          {place.tel && (
            <span className="rounded-full bg-gray-50 px-2 py-1 text-gray-500">{place.tel}</span>
          )}
        </div>
      </div>
    </div>
  )
}
