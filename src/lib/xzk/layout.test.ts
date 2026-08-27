import { describe, expect, it } from 'vitest'
import { calculateXzkLayout } from './layout'
import { choosePerspectiveBackend } from './perspective'

describe('xzk layout', () => {
  it('scales the original composition ratios to the output size', () => {
    const layout = calculateXzkLayout(1200)
    expect(layout.horizontal).toEqual({ x: 240, y: 72, width: 720, height: 924 })
    expect(layout.vertical).toEqual({ x: 192, y: 120, width: 720, height: 960 })
    expect(layout.tipY).toBe(1104)
  })

  it('selects the canvas fallback when WebGL is unavailable', () => {
    expect(choosePerspectiveBackend(true)).toBe('webgl')
    expect(choosePerspectiveBackend(false)).toBe('canvas')
  })
})

