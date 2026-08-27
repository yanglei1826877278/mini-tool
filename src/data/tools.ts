export interface ToolDefinition {
  slug: string
  name: string
  eyebrow: string
  description: string
  href: '/tools/xzk'
  status: 'available' | 'coming-soon'
  accent: string
}

export const tools: ToolDefinition[] = [
  {
    slug: 'xzk',
    name: '斜着看生成器',
    eyebrow: 'OPTICAL / 001',
    description: '把两句话压进不同观看方向。一张图，藏下两种视角。',
    href: '/tools/xzk',
    status: 'available',
    accent: '#ff5c35',
  },
]

