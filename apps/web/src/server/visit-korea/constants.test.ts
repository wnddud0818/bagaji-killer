import { describe, expect, it } from 'vitest'
import {
  getBusanSignguCode,
  getCrowdTargetByArea,
  normalizePlaceName,
  parseDistrictFromAddress,
} from './constants'

describe('visit-korea constants helpers', () => {
  it('matches Busan district aliases to signgu codes', () => {
    expect(getBusanSignguCode('해운대')).toBe('26350')
    expect(getBusanSignguCode('광안리')).toBe('26500')
    expect(getBusanSignguCode('부산광역시 중구 남포동')).toBe('26110')
  })

  it('finds a crowd target from area labels', () => {
    expect(getCrowdTargetByArea('해운대해수욕장')).toMatchObject({
      areaLabel: '해운대해수욕장',
      attractionName: '해운대해수욕장',
    })
    expect(getCrowdTargetByArea('해운대 포차거리')).toMatchObject({
      attractionName: '해운대해수욕장',
      district: '해운대구',
    })
  })

  it('normalizes place names and parses Busan districts from addresses', () => {
    expect(normalizePlaceName(' BIFF광장 (맛집)! ')).toBe('biff광장맛집')
    expect(parseDistrictFromAddress('부산광역시 수영구 광안해변로 219')).toBe('수영구')
  })
})
