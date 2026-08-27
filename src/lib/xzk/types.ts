export interface XzkGeneratorConfig {
  horizontal: string
  vertical: string
  tip: string
}

export interface XzkRenderOptions {
  size?: number
  perspective?: number
}

export type PerspectiveBackend = 'webgl' | 'canvas'

