import { describe, expect, it } from 'vitest'
import { CreateReportSchema } from './report.schema'
import { FairnessFlag } from '../domain/report'

describe('CreateReportSchema', () => {
  it('accepts a venue-linked taxi report without explicit coordinates', () => {
    const parsed = CreateReportSchema.safeParse({
      category: 'TAXI',
      venueId: 'busan-station-taxi',
      itemName: '부산역 → 해운대',
      price: 24000,
      fairness: FairnessFlag.SUSPICIOUS,
      occurredAt: new Date().toISOString(),
      payload: {
        fromAddress: '부산역',
        toAddress: '해운대해수욕장',
      },
    })

    expect(parsed.success).toBe(true)
  })

  it('rejects non-venue reports without a selected location', () => {
    const parsed = CreateReportSchema.safeParse({
      category: 'SEAFOOD',
      itemName: '광어 1kg',
      price: 50000,
      fairness: FairnessFlag.RIPOFF,
      occurredAt: new Date().toISOString(),
      payload: {
        claimedWeightG: 1000,
        marketArea: '자갈치시장',
        unit: 'kg',
        isLiveSeafood: true,
      },
    })

    expect(parsed.success).toBe(false)
  })
})
