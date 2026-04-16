import { formatDistance } from '@core/utils/geo'

interface DistanceLabelProps {
  meters: number
  className?: string
}

export function DistanceLabel({ meters, className }: DistanceLabelProps) {
  return <span className={className}>{formatDistance(meters)}</span>
}
