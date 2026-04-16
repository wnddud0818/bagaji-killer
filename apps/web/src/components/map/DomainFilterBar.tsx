'use client'

import { CATEGORY_META, getAllCategories, type Category } from '@core/domain/category'
import { cn } from '@/lib/utils'

interface DomainFilterBarProps {
  selected: Category[]
  onChange: (selected: Category[]) => void
  className?: string
}

export function DomainFilterBar({ selected, onChange, className }: DomainFilterBarProps) {
  const categories = getAllCategories()

  function toggle(cat: Category) {
    if (selected.includes(cat)) {
      onChange(selected.filter((c) => c !== cat))
    } else {
      onChange([...selected, cat])
    }
  }

  return (
    <div className={cn('flex gap-2 overflow-x-auto py-2', className)}>
      {categories.map((cat) => {
        const meta = CATEGORY_META[cat]
        const isSelected = selected.includes(cat)
        return (
          <button
            key={cat}
            onClick={() => toggle(cat)}
            className={cn(
              'flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm font-medium transition',
              isSelected
                ? 'border-transparent text-white'
                : 'border-gray-200 bg-white text-gray-600 hover:border-gray-300'
            )}
            style={isSelected ? { backgroundColor: meta.color } : undefined}
          >
            {meta.shortLabel}
          </button>
        )
      })}
    </div>
  )
}
