import { Link } from '@tanstack/react-router'
import { ArrowIcon } from './icons'

export function NotFound() {
  return (
    <section className="not-found page-frame">
      <p className="eyebrow">ERROR / 404</p>
      <h1>这个角度，<br />什么也没看见。</h1>
      <Link to="/" className="text-link">
        回到工具箱 <ArrowIcon />
      </Link>
    </section>
  )
}

