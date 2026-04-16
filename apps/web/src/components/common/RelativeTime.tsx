import { relativeTime } from '@core/utils/date'

interface RelativeTimeProps {
  isoString: string
  className?: string
}

export function RelativeTime({ isoString, className }: RelativeTimeProps) {
  return (
    <time dateTime={isoString} className={className} title={new Date(isoString).toLocaleString('ko-KR')}>
      {relativeTime(isoString)}
    </time>
  )
}
