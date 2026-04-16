import { formatKRW } from '@core/utils/currency'
import { cn } from '@/lib/utils'

interface KRWAmountProps {
  amount: number
  className?: string
  size?: 'sm' | 'md' | 'lg'
  showUnit?: boolean
}

export function KRWAmount({ amount, className, size = 'md', showUnit = true }: KRWAmountProps) {
  const sizeClass = { sm: 'text-sm', md: 'text-base', lg: 'text-xl font-bold' }[size]
  return (
    <span className={cn(sizeClass, className)}>
      {formatKRW(amount, showUnit)}
    </span>
  )
}
