export interface XzkLayout {
  horizontal: DrawRect
  vertical: DrawRect
  tipY: number
}

export interface DrawRect {
  x: number
  y: number
  width: number
  height: number
}

export function calculateXzkLayout(size: number): XzkLayout {
  return {
    horizontal: {
      x: size * 0.2,
      y: size * 0.06,
      width: size * 0.6,
      height: size * 0.77,
    },
    vertical: {
      x: size * 0.16,
      y: size * 0.1,
      width: size * 0.6,
      height: size * 0.8,
    },
    tipY: size * 0.92,
  }
}

