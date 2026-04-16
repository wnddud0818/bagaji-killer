import Image from 'next/image'
import { formatKRW } from '@core/utils/currency'
import { relativeTime } from '@core/utils/date'
import { cn } from '@/lib/utils'

interface MenuBoardItem {
  id: string
  itemName: string
  price: number
  area: string
  photoUrl?: string
  cashOnly: boolean
  noPriceBoard: boolean
  createdAt: string
}

interface StreetFoodMenuBoardProps {
  items: MenuBoardItem[]
  className?: string
}

export function StreetFoodMenuBoard({ items, className }: StreetFoodMenuBoardProps) {
  return (
    <div className={cn('rounded-2xl border border-gray-100 bg-white shadow-sm', className)}>
      <div className="border-b border-gray-50 p-4">
        <h2 className="flex items-center gap-2 font-bold text-gray-900">
          🍢 유저 메뉴판
        </h2>
        <p className="mt-0.5 text-xs text-gray-500">실제 결제한 가격을 공유합니다</p>
      </div>

      <div className="grid grid-cols-2 gap-3 p-4 sm:grid-cols-3">
        {items.map((item) => (
          <div key={item.id} className="overflow-hidden rounded-xl border border-gray-100">
            {/* 이미지 영역 */}
            <div className="relative aspect-square bg-gray-50">
              {item.photoUrl ? (
                <Image
                  src={item.photoUrl}
                  alt={item.itemName}
                  fill
                  className="object-cover"
                  sizes="(max-width: 640px) 50vw, 33vw"
                />
              ) : (
                <div className="flex h-full items-center justify-center text-3xl">🍢</div>
              )}
              {/* 경고 뱃지 */}
              {(item.cashOnly || item.noPriceBoard) && (
                <div className="absolute right-1.5 top-1.5 flex gap-1">
                  {item.cashOnly && (
                    <span className="rounded bg-red-500 px-1 py-0.5 text-[9px] font-bold text-white">
                      현금
                    </span>
                  )}
                  {item.noPriceBoard && (
                    <span className="rounded bg-orange-500 px-1 py-0.5 text-[9px] font-bold text-white">
                      가격표없음
                    </span>
                  )}
                </div>
              )}
            </div>

            {/* 정보 */}
            <div className="p-2.5">
              <p className="truncate text-sm font-semibold text-gray-900">{item.itemName}</p>
              <p className="text-sm font-bold text-red-500">{formatKRW(item.price)}</p>
              <div className="mt-1 flex items-center justify-between">
                <span className="text-[10px] text-gray-400">{item.area}</span>
                <span className="text-[10px] text-gray-400">{relativeTime(item.createdAt)}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
