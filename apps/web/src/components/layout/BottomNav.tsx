'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'

const NAV_ITEMS = [
  { href: '/', label: '홈', icon: '🏠' },
  { href: '/map', label: '지도', icon: '🗺️' },
  { href: '/report/new', label: '제보', icon: '📢', isFab: true },
  { href: '/seafood', label: '시세', icon: '🐟' },
  { href: '/me', label: '내 정보', icon: '👤' },
] as const

export function BottomNav() {
  const pathname = usePathname()

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 border-t border-gray-100 bg-white md:hidden">
      <div className="flex h-16 items-center justify-around px-2">
        {NAV_ITEMS.map((item) => {
          const isActive = pathname === item.href
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex flex-col items-center gap-0.5',
                item.isFab
                  ? 'relative -top-4 flex h-14 w-14 items-center justify-center rounded-full bg-red-500 text-2xl text-white shadow-lg'
                  : 'min-w-[52px] rounded-lg px-2 py-1',
                !item.isFab && isActive ? 'text-red-500' : !item.isFab ? 'text-gray-500' : ''
              )}
            >
              <span className={item.isFab ? 'text-2xl' : 'text-xl'}>{item.icon}</span>
              {!item.isFab && (
                <span className={cn('text-[10px] font-medium', isActive && 'text-red-500')}>
                  {item.label}
                </span>
              )}
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
