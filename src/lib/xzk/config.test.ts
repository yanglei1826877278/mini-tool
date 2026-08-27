import { describe, expect, it } from 'vitest'
import {
  XZK_DEFAULTS,
  configFromSearch,
  normalizeXzkConfig,
  parseXzkSearch,
} from './config'

describe('xzk config', () => {
  it('parses supported search values and ignores unknown values', () => {
    expect(
      parseXzkSearch({ horizontal: '横向', vertical: 123, tip: '提示', extra: 'x' }),
    ).toEqual({ horizontal: '横向', tip: '提示' })
  })

  it('limits search values to their public maximum lengths', () => {
    expect(parseXzkSearch({ horizontal: '字'.repeat(45) }).horizontal).toHaveLength(40)
    expect(parseXzkSearch({ tip: '字'.repeat(35) }).tip).toHaveLength(30)
  })

  it('uses defaults for missing text while allowing an empty vertical value', () => {
    expect(configFromSearch({})).toEqual(XZK_DEFAULTS)
    expect(normalizeXzkConfig({ horizontal: ' ', vertical: ' ', tip: ' ' })).toEqual({
      horizontal: XZK_DEFAULTS.horizontal,
      vertical: '',
      tip: XZK_DEFAULTS.tip,
    })
  })
})

