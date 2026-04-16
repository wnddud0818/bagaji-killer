import Link from 'next/link'
import { CATEGORY_META, type Category } from '@core/domain/category'
import { cn } from '@/lib/utils'

interface DomainTileProps {
  category: Category
  reportCount?: number
  todayStat?: string
  className?: string
}

const DOMAIN_ICONS: Record<Category, string> = {
  TAXI: '🚖',
  SEAFOOD: '🐠',
  STREET_FOOD: '🍢',
  LODGING: '🏨',
}

export function DomainTile({ category, reportCount, todayStat, className }: DomainTileProps) {
  const meta = CATEGORY_META[category]

  return (
    <Link
      href={meta.href}
      className={cn(
        'group flex flex-col gap-3 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm transition hover:shadow-md',
        className
      )}
    >
      {/* 아이콘 배경 */}
      <div
        className="flex h-12 w-12 items-center justify-center rounded-xl text-2xl"
        style={{ backgroundColor: `${meta.color}20` }}
      >
        {DOMAIN_ICONS[category]}
      </div>

      {/* 텍스트 */}
      <div>
        <h3 className="font-bold text-gray-900">{meta.shortLabel}</h3>
        <p className="mt-0.5 text-xs text-gray-500">{meta.description}</p>
      </div>

      {/* 통계 */}
      {(reportCount !== undefined || todayStat) && (
        <div className="flex items-center justify-between border-t border-gray-50 pt-3">
          {reportCount !== undefined && (
            <span className="text-xs text-gray-400">제보 {reportCount.toLocaleString()}건</span>
          )}
          {todayStat && (
            <span className="text-xs font-medium" style={{ color: meta.color }}>
              {todayStat}
            </span>
          )}
        </div>
      )}
    </Link>
  )
}
