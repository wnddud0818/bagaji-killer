import { TRUST_BADGE_META, type TrustBadgeKind } from '@core/domain/venue'
import { cn } from '@/lib/utils'

const BADGE_ICONS: Record<TrustBadgeKind, string> = {
  HONEST_SCALE: '⚖️',
  HONEST_STORE: '💚',
  FAIR_PRICE: '✅',
  VERIFIED_LODGING: '🛡️',
}

interface TrustBadgeProps {
  kind: TrustBadgeKind
  size?: 'sm' | 'md'
  className?: string
}

export function TrustBadge({ kind, size = 'md', className }: TrustBadgeProps) {
  const meta = TRUST_BADGE_META[kind]
  const icon = BADGE_ICONS[kind]

  return (
    <span
      title={meta.description}
      className={cn(
        'inline-flex items-center gap-1 rounded-full border font-semibold',
        size === 'sm' ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-xs',
        className
      )}
      style={{ color: meta.color, borderColor: `${meta.color}40`, backgroundColor: `${meta.color}10` }}
    >
      {icon} {meta.label}
    </span>
  )
}
