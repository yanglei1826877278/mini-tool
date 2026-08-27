import type { XzkGeneratorConfig } from './types'

export const XZK_LIMITS = {
  horizontal: 40,
  vertical: 40,
  tip: 30,
} as const

export const XZK_DEFAULTS: XzkGeneratorConfig = {
  horizontal: '这句话，要斜着看',
  vertical: '换个方向，也能看见',
  tip: '从充电口方向斜着看',
}

export interface XzkSearch {
  horizontal?: string
  vertical?: string
  tip?: string
}

function readSearchText(value: unknown, maxLength: number): string | undefined {
  if (typeof value !== 'string') return undefined
  return value.slice(0, maxLength)
}

export function parseXzkSearch(search: Record<string, unknown>): XzkSearch {
  const horizontal = readSearchText(search.horizontal, XZK_LIMITS.horizontal)
  const vertical = readSearchText(search.vertical, XZK_LIMITS.vertical)
  const tip = readSearchText(search.tip, XZK_LIMITS.tip)

  return {
    ...(horizontal ? { horizontal } : {}),
    ...(vertical ? { vertical } : {}),
    ...(tip ? { tip } : {}),
  }
}

export function configFromSearch(search: XzkSearch): XzkGeneratorConfig {
  return {
    horizontal: search.horizontal?.trim() || XZK_DEFAULTS.horizontal,
    vertical: search.vertical?.trim() || XZK_DEFAULTS.vertical,
    tip: search.tip?.trim() || XZK_DEFAULTS.tip,
  }
}

export function normalizeXzkConfig(config: XzkGeneratorConfig): XzkGeneratorConfig {
  return {
    horizontal:
      config.horizontal.trim().slice(0, XZK_LIMITS.horizontal) ||
      XZK_DEFAULTS.horizontal,
    vertical: config.vertical.trim().slice(0, XZK_LIMITS.vertical),
    tip: config.tip.trim().slice(0, XZK_LIMITS.tip) || XZK_DEFAULTS.tip,
  }
}

