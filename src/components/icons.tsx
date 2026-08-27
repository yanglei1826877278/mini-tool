import type { SVGProps } from 'react'

type IconProps = SVGProps<SVGSVGElement>

export function ArrowIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" {...props}>
      <path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="1.8" />
    </svg>
  )
}

export function DownloadIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" {...props}>
      <path d="M12 3v12m0 0 5-5m-5 5-5-5M5 20h14" fill="none" stroke="currentColor" strokeWidth="1.8" />
    </svg>
  )
}

export function LinkIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" {...props}>
      <path d="M9.5 14.5l5-5M7.2 17.8l-1 1a3.5 3.5 0 01-5-5l3-3a3.5 3.5 0 015 0M16.8 6.2l1-1a3.5 3.5 0 015 5l-3 3a3.5 3.5 0 01-5 0" fill="none" stroke="currentColor" strokeWidth="1.8" />
    </svg>
  )
}

export function ResetIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" {...props}>
      <path d="M4 8V3m0 5h5M5.7 16.5a8 8 0 10.6-10.2L4 8" fill="none" stroke="currentColor" strokeWidth="1.8" />
    </svg>
  )
}

export function EyeMark(props: IconProps) {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true" {...props}>
      <path d="M4 24s7-11 20-11 20 11 20 11-7 11-20 11S4 24 4 24z" fill="none" stroke="currentColor" strokeWidth="2" />
      <circle cx="24" cy="24" r="6" fill="currentColor" />
    </svg>
  )
}

