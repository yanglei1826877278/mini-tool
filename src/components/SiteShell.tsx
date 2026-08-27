import { Link, Outlet } from '@tanstack/react-router'
import { EyeMark } from './icons'

export function SiteShell() {
  return (
    <div className="site-shell">
      <a className="skip-link" href="#main-content">
        跳到主要内容
      </a>
      <header className="site-header">
        <Link to="/" className="brand" aria-label="工具箱首页">
          <span className="brand-mark"><EyeMark /></span>
          <span>工具箱</span>
        </Link>
        <div className="header-meta" aria-hidden="true">
          <span>LOCAL FIRST</span>
          <span className="header-dot" />
          <span>NO UPLOAD</span>
        </div>
      </header>
      <main id="main-content">
        <Outlet />
      </main>
      <footer className="site-footer">
        <p>所有运算均在你的浏览器内完成。</p>
        <p>TOOLS FOR A DIFFERENT ANGLE © 2026</p>
      </footer>
    </div>
  )
}

