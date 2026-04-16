import type { CrowdSnapshot } from '@/server/visit-korea/service'
import { cn } from '@/lib/utils'

interface CrowdStatusCardProps {
  snapshots: CrowdSnapshot[]
  title?: string
  emptyMessage?: string
  className?: string
}

const CROWD_STYLES = {
  여유: 'border-green-100 bg-green-50 text-green-700',
  보통: 'border-amber-100 bg-amber-50 text-amber-700',
  붐빔: 'border-red-100 bg-red-50 text-red-700',
} as const

export function CrowdStatusCard({
  snapshots,
  title = '공식 혼잡 참고',
  emptyMessage = '아직 공식 혼잡 정보가 없습니다.',
  className,
}: CrowdStatusCardProps) {
  return (
    <div className={cn('rounded-2xl border border-gray-100 bg-white p-5 shadow-sm', className)}>
      <div className="mb-3">
        <h2 className="text-base font-bold text-gray-900">{title}</h2>
        <p className="mt-1 text-sm text-gray-500">
          가격 기준은 아니지만, 붐비는 시기일수록 바가지 위험이 커질 수 있습니다.
        </p>
      </div>

      {snapshots.length > 0 ? (
        <div className="space-y-2">
          {snapshots.map((snapshot) => (
            <div
              key={`${snapshot.areaLabel}-${snapshot.date}`}
              className="flex items-center justify-between rounded-xl border border-gray-100 px-4 py-3"
            >
              <div>
                <p className="font-medium text-gray-900">{snapshot.areaLabel}</p>
                <p className="text-xs text-gray-500">
                  {snapshot.attractionName} · {snapshot.date}
                </p>
              </div>
              <div className="text-right">
                <span
                  className={cn(
                    'inline-flex rounded-full border px-2.5 py-1 text-xs font-semibold',
                    CROWD_STYLES[snapshot.label]
                  )}
                >
                  {snapshot.label}
                </span>
                <p className="mt-1 text-xs text-gray-400">집중률 {snapshot.rate.toFixed(0)}</p>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="rounded-xl border border-dashed border-gray-200 py-8 text-center text-sm text-gray-400">
          {emptyMessage}
        </div>
      )}
    </div>
  )
}
