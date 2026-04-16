'use client'

import { useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { PageShell } from '@/components/layout/PageShell'
import { getAllCategories, CATEGORY_META, type Category } from '@core/domain/category'
import { FairnessFlag } from '@core/domain/report'
import { cn } from '@/lib/utils'

const STEPS = ['카테고리', '위치', '상세정보', '증거', '제출'] as const
type Step = 0 | 1 | 2 | 3 | 4

export default function NewReportPage() {
  const searchParams = useSearchParams()
  const presetCategory = searchParams.get('category') as Category | null

  const [step, setStep] = useState<Step>(presetCategory ? 1 : 0)
  const [category, setCategory] = useState<Category | null>(presetCategory)
  const [itemName, setItemName] = useState('')
  const [price, setPrice] = useState('')
  const [fairness, setFairness] = useState<FairnessFlag>(FairnessFlag.SUSPICIOUS)
  const [comment, setComment] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const categories = getAllCategories()

  async function handleSubmit() {
    if (!category) return
    setIsSubmitting(true)
    try {
      // TODO: /api/reports POST
      await new Promise((r) => setTimeout(r, 1000))
      alert('제보가 접수되었습니다! 감사합니다.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <PageShell maxWidth="md">
      {/* 스텝 인디케이터 */}
      <div className="mb-6 flex items-center gap-1">
        {STEPS.map((label, i) => (
          <div key={label} className="flex items-center gap-1">
            <div
              className={cn(
                'flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold',
                i < step ? 'bg-red-500 text-white' :
                i === step ? 'bg-red-100 text-red-700' :
                'bg-gray-100 text-gray-400'
              )}
            >
              {i < step ? '✓' : i + 1}
            </div>
            {i < STEPS.length - 1 && (
              <div className={cn('h-0.5 w-6', i < step ? 'bg-red-500' : 'bg-gray-200')} />
            )}
          </div>
        ))}
        <span className="ml-2 text-sm text-gray-500">{STEPS[step]}</span>
      </div>

      {/* Step 0: 카테고리 선택 */}
      {step === 0 && (
        <div>
          <h1 className="mb-4 text-lg font-black text-gray-900">어떤 바가지인가요?</h1>
          <div className="grid grid-cols-2 gap-3">
            {categories.map((cat) => {
              const meta = CATEGORY_META[cat]
              const icons: Record<Category, string> = {
                TAXI: '🚖', SEAFOOD: '🐠', STREET_FOOD: '🍢', LODGING: '🏨',
              }
              return (
                <button
                  key={cat}
                  onClick={() => { setCategory(cat); setStep(1) }}
                  className="flex flex-col items-start gap-2 rounded-2xl border border-gray-100 bg-white p-4 text-left shadow-sm transition hover:border-red-200 hover:shadow-md"
                >
                  <span className="text-3xl">{icons[cat]}</span>
                  <div>
                    <p className="font-bold text-gray-900">{meta.shortLabel}</p>
                    <p className="mt-0.5 text-xs text-gray-500">{meta.description}</p>
                  </div>
                </button>
              )
            })}
          </div>
        </div>
      )}

      {/* Step 1: 위치 */}
      {step === 1 && (
        <div>
          <h1 className="mb-4 text-lg font-black text-gray-900">어디서 있었나요?</h1>
          <div className="space-y-3">
            <input
              type="text"
              placeholder="장소명 또는 주소 검색"
              className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-red-400 focus:ring-2 focus:ring-red-50"
            />
            <button className="w-full rounded-xl border border-gray-200 bg-gray-50 py-3 text-sm text-gray-600 transition hover:bg-gray-100">
              📍 현재 위치 사용
            </button>
            {/* TODO: 카카오맵 핀 선택 */}
            <div className="flex h-48 items-center justify-center rounded-xl border border-dashed border-gray-200 bg-gray-50 text-sm text-gray-400">
              지도에서 위치를 선택하세요 (카카오맵 연동)
            </div>
          </div>
          <div className="mt-4 flex gap-2">
            <button onClick={() => setStep(0)} className="flex-1 rounded-xl border border-gray-200 py-3 text-sm font-semibold text-gray-600 transition hover:bg-gray-50">이전</button>
            <button onClick={() => setStep(2)} className="flex-[2] rounded-xl bg-red-500 py-3 text-sm font-bold text-white transition hover:bg-red-600">다음</button>
          </div>
        </div>
      )}

      {/* Step 2: 상세정보 */}
      {step === 2 && (
        <div>
          <h1 className="mb-4 text-lg font-black text-gray-900">가격 정보를 입력하세요</h1>
          <div className="space-y-4">
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">품목명</label>
              <input
                type="text"
                placeholder="예: 광어회 1kg, 어묵꼬치, 기본요금"
                value={itemName}
                onChange={(e) => setItemName(e.target.value)}
                className="w-full rounded-xl border border-gray-200 px-4 py-2.5 outline-none focus:border-red-400 focus:ring-2 focus:ring-red-50"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">실제 지불 금액</label>
              <div className="relative">
                <input
                  type="number"
                  placeholder="0"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  className="w-full rounded-xl border border-gray-200 px-4 py-2.5 pr-8 outline-none focus:border-red-400 focus:ring-2 focus:ring-red-50"
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-gray-400">원</span>
              </div>
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">바가지 수준</label>
              <div className="flex gap-2">
                {[FairnessFlag.FAIR, FairnessFlag.SUSPICIOUS, FairnessFlag.RIPOFF].map((f) => {
                  const labels = { FAIR: '합리적', SUSPICIOUS: '의심', RIPOFF: '바가지' }
                  const colors = { FAIR: 'bg-green-500', SUSPICIOUS: 'bg-amber-500', RIPOFF: 'bg-red-500' }
                  return (
                    <button
                      key={f}
                      onClick={() => setFairness(f)}
                      className={cn(
                        'flex-1 rounded-xl py-2.5 text-sm font-bold text-white transition',
                        fairness === f ? colors[f] : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
                      )}
                    >
                      {labels[f]}
                    </button>
                  )
                })}
              </div>
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">한 줄 코멘트</label>
              <textarea
                placeholder="어떤 상황이었나요? (선택)"
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                rows={3}
                className="w-full resize-none rounded-xl border border-gray-200 px-4 py-2.5 outline-none focus:border-red-400 focus:ring-2 focus:ring-red-50"
              />
            </div>
          </div>
          <div className="mt-4 flex gap-2">
            <button onClick={() => setStep(1)} className="flex-1 rounded-xl border border-gray-200 py-3 text-sm font-semibold text-gray-600 transition hover:bg-gray-50">이전</button>
            <button onClick={() => setStep(3)} disabled={!itemName || !price} className="flex-[2] rounded-xl bg-red-500 py-3 text-sm font-bold text-white transition hover:bg-red-600 disabled:opacity-50">다음</button>
          </div>
        </div>
      )}

      {/* Step 3: 증거 */}
      {step === 3 && (
        <div>
          <h1 className="mb-2 text-lg font-black text-gray-900">증거를 첨부하세요</h1>
          <p className="mb-4 text-sm text-gray-500">영수증, 메뉴판, 미터기 사진으로 신뢰도가 높아집니다</p>
          <div className="flex h-40 items-center justify-center rounded-2xl border-2 border-dashed border-gray-200 bg-gray-50 text-center">
            <div>
              <p className="text-2xl">📷</p>
              <p className="mt-2 text-sm text-gray-500">사진을 드래그하거나 클릭해서 추가</p>
              <p className="text-xs text-gray-400">(선택, 최대 5장)</p>
            </div>
          </div>
          <div className="mt-4 flex gap-2">
            <button onClick={() => setStep(2)} className="flex-1 rounded-xl border border-gray-200 py-3 text-sm font-semibold text-gray-600 transition hover:bg-gray-50">이전</button>
            <button onClick={() => setStep(4)} className="flex-[2] rounded-xl bg-red-500 py-3 text-sm font-bold text-white transition hover:bg-red-600">다음 (건너뛰기)</button>
          </div>
        </div>
      )}

      {/* Step 4: 최종 확인 */}
      {step === 4 && (
        <div>
          <h1 className="mb-4 text-lg font-black text-gray-900">제보 내용을 확인하세요</h1>
          <div className="rounded-2xl border border-gray-100 bg-white p-4">
            <div className="space-y-2 text-sm">
              <div className="flex justify-between"><span className="text-gray-500">카테고리</span><span className="font-semibold">{category ? CATEGORY_META[category].label : '-'}</span></div>
              <div className="flex justify-between"><span className="text-gray-500">품목</span><span className="font-semibold">{itemName || '-'}</span></div>
              <div className="flex justify-between"><span className="text-gray-500">금액</span><span className="font-semibold">{price ? `${parseInt(price).toLocaleString()}원` : '-'}</span></div>
              <div className="flex justify-between"><span className="text-gray-500">판정</span><span className="font-semibold">{fairness}</span></div>
            </div>
          </div>
          <div className="mt-4 flex gap-2">
            <button onClick={() => setStep(3)} className="flex-1 rounded-xl border border-gray-200 py-3 text-sm font-semibold text-gray-600 transition hover:bg-gray-50">이전</button>
            <button
              onClick={handleSubmit}
              disabled={isSubmitting}
              className="flex-[2] rounded-xl bg-red-500 py-3 text-sm font-bold text-white transition hover:bg-red-600 disabled:opacity-50"
            >
              {isSubmitting ? '제출 중...' : '🚨 제보 제출'}
            </button>
          </div>
        </div>
      )}
    </PageShell>
  )
}
