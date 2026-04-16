import { formatKRW } from '@core/utils/currency'
import { cn } from '@/lib/utils'

interface SeafoodPriceRow {
  itemName: string
  marketArea: string
  unit: string
  lowPrice: number
  highPrice: number
  medianPrice: number
}

interface SeafoodDailyPriceTableProps {
  prices: SeafoodPriceRow[]
  date?: string
  className?: string
}

export function SeafoodDailyPriceTable({ prices, date, className }: SeafoodDailyPriceTableProps) {
  const markets = [...new Set(prices.map((p) => p.marketArea))]

  return (
    <div className={cn('rounded-2xl border border-gray-100 bg-white shadow-sm', className)}>
      <div className="flex items-center justify-between border-b border-gray-50 p-4">
        <h2 className="flex items-center gap-2 font-bold text-gray-900">
          🐟 당일 수산물 시세
        </h2>
        {date && <span className="text-xs text-gray-400">{date} 기준</span>}
      </div>

      {markets.map((market) => {
        const marketPrices = prices.filter((p) => p.marketArea === market)
        return (
          <div key={market}>
            <div className="bg-blue-50 px-4 py-2">
              <span className="text-xs font-semibold text-blue-700">{market}</span>
            </div>
            <div className="divide-y divide-gray-50">
              {marketPrices.map((row) => (
                <div key={`${row.itemName}-${row.marketArea}`} className="flex items-center px-4 py-3">
                  <div className="flex-1">
                    <span className="font-medium text-gray-900">{row.itemName}</span>
                    <span className="ml-1 text-xs text-gray-400">/ {row.unit}</span>
                  </div>
                  <div className="text-right">
                    <div className="font-bold text-gray-900">{formatKRW(row.medianPrice)}</div>
                    <div className="text-xs text-gray-400">
                      {formatKRW(row.lowPrice, false)} ~ {formatKRW(row.highPrice)}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )
      })}

      <div className="px-4 py-3 text-xs text-gray-400">
        ※ 유저 제보 기반 참고 시세입니다. 실제 가격과 다를 수 있습니다.
      </div>
    </div>
  )
}
