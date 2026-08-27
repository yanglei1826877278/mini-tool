import { normalizeXzkConfig } from './config'
import { calculateXzkLayout } from './layout'
import { warpPerspective } from './perspective'
import type {
  PerspectiveBackend,
  XzkGeneratorConfig,
  XzkRenderOptions,
} from './types'

const DEFAULT_SIZE = 1200
const DEFAULT_PERSPECTIVE = 0.1
const TEXT_TEXTURE_WIDTH = 2000
const TEXT_FONT_SIZE = 1000
const FONT_FAMILY = '"Microsoft YaHei", "PingFang SC", "Noto Sans CJK SC", sans-serif'

let lastBackend: PerspectiveBackend = 'canvas'

function createTextCanvas(text: string): HTMLCanvasElement {
  const canvas = document.createElement('canvas')
  const measuringContext = canvas.getContext('2d')
  if (!measuringContext) throw new Error('浏览器无法创建文字画布。')

  measuringContext.font = `900 ${TEXT_FONT_SIZE}px ${FONT_FAMILY}`
  const metrics = measuringContext.measureText(text)
  const ascent = Math.ceil(metrics.actualBoundingBoxAscent || TEXT_FONT_SIZE)
  const descent = Math.ceil(metrics.actualBoundingBoxDescent || TEXT_FONT_SIZE * 0.2)
  const padding = Math.ceil(TEXT_FONT_SIZE * 0.04)

  canvas.width = TEXT_TEXTURE_WIDTH
  canvas.height = ascent + descent + padding * 2

  const context = canvas.getContext('2d')
  if (!context) throw new Error('浏览器无法创建文字画布。')
  context.font = `900 ${TEXT_FONT_SIZE}px ${FONT_FAMILY}`
  context.textBaseline = 'alphabetic'
  context.textAlign = 'left'
  context.fillStyle = '#11110e'
  context.lineCap = 'round'
  context.lineJoin = 'round'
  context.fillText(text, 0, padding + ascent, TEXT_TEXTURE_WIDTH)

  return canvas
}

function canvasToBlob(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob)
      else reject(new Error('PNG 编码失败，请稍后重试。'))
    }, 'image/png')
  })
}

export function getLastPerspectiveBackend(): PerspectiveBackend {
  return lastBackend
}

export async function renderXzkImage(
  input: XzkGeneratorConfig,
  options: XzkRenderOptions = {},
): Promise<Blob> {
  const size = Math.round(options.size ?? DEFAULT_SIZE)
  const perspective = options.perspective ?? DEFAULT_PERSPECTIVE
  if (size < 320 || size > 4096) throw new RangeError('输出尺寸必须在 320 到 4096 之间。')
  if (perspective < 0 || perspective >= 0.45) {
    throw new RangeError('透视强度必须在 0 到 0.45 之间。')
  }

  await document.fonts?.ready

  const config = normalizeXzkConfig(input)
  const layout = calculateXzkLayout(size)
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const context = canvas.getContext('2d')
  if (!context) throw new Error('浏览器无法创建输出画布。')

  context.fillStyle = '#ffffff'
  context.fillRect(0, 0, size, size)

  const horizontalWarp = warpPerspective(createTextCanvas(config.horizontal), perspective)
  lastBackend = horizontalWarp.backend
  context.drawImage(
    horizontalWarp.canvas,
    layout.horizontal.x,
    layout.horizontal.y,
    layout.horizontal.width,
    layout.horizontal.height,
  )

  if (config.vertical) {
    const verticalWarp = warpPerspective(createTextCanvas(config.vertical), perspective)
    lastBackend = verticalWarp.backend
    context.save()
    context.translate(size, 0)
    context.rotate(Math.PI / 2)
    context.drawImage(
      verticalWarp.canvas,
      layout.vertical.x,
      layout.vertical.y,
      layout.vertical.width,
      layout.vertical.height,
    )
    context.restore()
  }

  context.save()
  context.font = `900 ${size * 0.1}px ${FONT_FAMILY}`
  context.textBaseline = 'middle'
  context.textAlign = 'center'
  context.fillStyle = '#11110e'
  context.fillText(config.tip, size / 2, layout.tipY, size * 0.8)
  context.restore()

  return canvasToBlob(canvas)
}

