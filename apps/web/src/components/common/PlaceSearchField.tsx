'use client'

import { useEffect, useState } from 'react'
import { cn } from '@/lib/utils'

export interface PlaceSearchResult {
  id: string
  name: string
  address: string
  lat: number
  lng: number
  kakaoPlaceId?: string
}

interface PlaceSearchFieldProps {
  label: string
  placeholder: string
  value: PlaceSearchResult | null
  onSelect: (place: PlaceSearchResult) => void
  bias?: { lat: number; lng: number } | null
  className?: string
}

export function PlaceSearchField({
  label,
  placeholder,
  value,
  onSelect,
  bias,
  className,
}: PlaceSearchFieldProps) {
  const [query, setQuery] = useState(value?.name ?? '')
  const [results, setResults] = useState<PlaceSearchResult[]>([])
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    setQuery(value?.name ?? '')
  }, [value?.address, value?.id, value?.name])

  useEffect(() => {
    const trimmed = query.trim()
    if (trimmed.length < 2) {
      setResults([])
      return
    }

    const timeout = window.setTimeout(async () => {
      setIsLoading(true)
      try {
        const params = new URLSearchParams({ query: trimmed })
        if (bias) {
          params.set('lat', String(bias.lat))
          params.set('lng', String(bias.lng))
        }
        const res = await fetch(`/api/places/search?${params.toString()}`)
        if (!res.ok) throw new Error('search failed')
        const data = (await res.json()) as PlaceSearchResult[]
        setResults(data)
      } catch (error) {
        console.error(error)
        setResults([])
      } finally {
        setIsLoading(false)
      }
    }, 250)

    return () => window.clearTimeout(timeout)
  }, [bias, query])

  return (
    <div className={cn('space-y-2', className)}>
      <label className="block text-sm font-medium text-gray-700">{label}</label>
      <input
        type="text"
        placeholder={placeholder}
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-red-400 focus:ring-2 focus:ring-red-50"
      />

      {value && (
        <div className="rounded-xl border border-emerald-100 bg-emerald-50 px-3 py-2 text-sm text-emerald-800">
          <p className="font-semibold">{value.name}</p>
          <p className="mt-0.5 text-xs text-emerald-700">{value.address}</p>
        </div>
      )}

      {query.trim().length >= 2 && (
        <div className="rounded-xl border border-gray-100 bg-white shadow-sm">
          {isLoading ? (
            <p className="px-4 py-3 text-sm text-gray-400">검색 중...</p>
          ) : results.length > 0 ? (
            <ul className="divide-y divide-gray-100">
              {results.map((result) => (
                <li key={result.id}>
                  <button
                    type="button"
                    onClick={() => {
                      onSelect(result)
                      setQuery(result.name)
                      setResults([])
                    }}
                    className="w-full px-4 py-3 text-left transition hover:bg-gray-50"
                  >
                    <p className="font-medium text-gray-900">{result.name}</p>
                    <p className="mt-0.5 text-xs text-gray-500">{result.address}</p>
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="px-4 py-3 text-sm text-gray-400">검색 결과가 없습니다.</p>
          )}
        </div>
      )}
    </div>
  )
}
