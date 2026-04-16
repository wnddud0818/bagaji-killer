import { FAIRNESS_META, type FairnessFlag } from '@core/domain/report'
import { formatKRW, formatDeviation } from '@core/utils/currency'
import { calcPriceDeviation } from '@core/domain/report'
import { relativeTime } from '@core/utils/date'
import { cn } from '@/lib/utils'

interface PriceCardProps {
  itemName: string
  price: number
  expectedPrice?: number
  fairness: FairnessFlag
  venueName?: string
  comment?: string
  createdAt: string
  evidenceCount?: number
  trustScore?: number
  className?: string
}

export function PriceCard({
  itemName,
  price,
  expectedPrice,
  fairness,
  venueName,
  comment,
  createdAt,
  evidenceCount = 0,
  trustScore,
  className,
}: PriceCardProps) {
  const meta = FAIRNESS_META[fairness]
  const deviation = expectedPrice ? calcPriceDeviation(price, expectedPrice) : null

  return (
    <div className={cn('rounded-xl border border-gray-100 bg-white p-4 shadow-sm', className)}>
      {/* 상단: 품목 + 신뢰 뱃지 */}
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1">
          <span className="font-semibold text-gray-900">{itemName}</span>
          {venueName && (
            <span className="ml-2 text-sm text-gray-500">{venueName}</span>
          )}
        </div>
        <FairnessBadge fairness={fairness} />
      </div>

      {/* 가격 */}
      <div className="mt-3 flex items-baseline gap-2">
        <span className="text-2xl font-bold text-gray-900">{formatKRW(price)}</span>
        {expectedPrice && (
          <span className="text-sm text-gray-400">
            기준 {formatKRW(expectedPrice)}
          </span>
        )}
        {deviation !== null && (
          <span
            className={cn(
              'text-sm font-semibold',
              deviation > 0 ? 'text-red-500' : 'text-green-500'
            )}
          >
            {formatDeviation(deviation)}
          </span>
        )}
      </div>

      {/* 코멘트 */}
      {comment && (
        <p className="mt-2 text-sm text-gray-600">{comment}</p>
      )}

      {/* 하단 메타 */}
      <div className="mt-3 flex items-center gap-3 text-xs text-gray-400">
        <span>{relativeTime(createdAt)}</span>
        {evidenceCount > 0 && <span>📷 {evidenceCount}</span>}
        {trustScore !== undefined && (
          <span className="ml-auto font-medium" style={{ color: meta.color }}>
            신뢰 {trustScore}
          </span>
        )}
      </div>
    </div>
  )
}

function FairnessBadge({ fairness }: { fairness: FairnessFlag }) {
  const meta = FAIRNESS_META[fairness]
  return (
    <span
      className="shrink-0 rounded-full px-2.5 py-0.5 text-xs font-bold text-white"
      style={{ backgroundColor: meta.color }}
    >
      {meta.label}
    </span>
  )
}
