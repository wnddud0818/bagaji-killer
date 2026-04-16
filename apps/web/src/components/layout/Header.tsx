import Link from 'next/link'
import { CATEGORY_META, getAllCategories } from '@core/domain/category'

export function Header() {
  const categories = getAllCategories()

  return (
    <header className="sticky top-0 z-50 border-b border-gray-100 bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4">
        {/* 로고 */}
        <Link href="/" className="flex items-center gap-2 font-bold text-gray-900">
          <span className="text-xl">🚨</span>
          <span className="text-lg tracking-tight">바가지킬러</span>
        </Link>

        {/* 도메인 네비게이션 (데스크톱) */}
        <nav className="hidden items-center gap-1 md:flex">
          {categories.map((cat) => {
            const meta = CATEGORY_META[cat]
            return (
              <Link
                key={cat}
                href={meta.href}
                className="rounded-lg px-3 py-1.5 text-sm font-medium text-gray-600 transition hover:bg-gray-50 hover:text-gray-900"
              >
                {meta.shortLabel}
              </Link>
            )
          })}
        </nav>

        {/* 우측 액션 */}
        <div className="flex items-center gap-2">
          <Link
            href="/report/new"
            className="rounded-lg bg-red-500 px-4 py-1.5 text-sm font-semibold text-white transition hover:bg-red-600"
          >
            제보하기
          </Link>
          <Link
            href="/me"
            className="hidden rounded-lg px-3 py-1.5 text-sm font-medium text-gray-600 hover:bg-gray-50 md:block"
          >
            내 정보
          </Link>
        </div>
      </div>
    </header>
  )
}
