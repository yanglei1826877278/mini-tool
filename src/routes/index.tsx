import { createFileRoute, Link } from '@tanstack/react-router'
import { ArrowIcon } from '../components/icons'
import { useDocumentTitle } from '../components/useDocumentTitle'
import { tools } from '../data/tools'

export const Route = createFileRoute('/')({
  component: HomePage,
})

function HomePage() {
  useDocumentTitle('工具箱 · 有点意思的小工具')

  return (
    <div className="home page-frame">
      <section className="hero" aria-labelledby="home-title">
        <div className="hero-copy">
          <p className="eyebrow reveal reveal-1">A SMALL COLLECTION / 2026</p>
          <h1 id="home-title" className="reveal reveal-2">
            换个角度，
            <span>事情就有意思了。</span>
          </h1>
          <p className="hero-intro reveal reveal-3">
            一组轻巧、克制、无需上传的小工具。
            <br />
            在浏览器里完成，然后把结果带走。
          </p>
        </div>
        <div className="hero-orbit reveal reveal-3" aria-hidden="true">
          <div className="orbit-ring orbit-ring-a" />
          <div className="orbit-ring orbit-ring-b" />
          <span className="orbit-label">01</span>
          <span className="orbit-axis">CHANGE<br />THE ANGLE</span>
        </div>
      </section>

      <section className="tool-index" aria-labelledby="tools-title">
        <div className="section-heading">
          <h2 id="tools-title">可用工具</h2>
          <span>{String(tools.length).padStart(2, '0')} / INDEX</span>
        </div>
        <div className="tool-grid">
          {tools.map((tool, index) => (
            <Link
              key={tool.slug}
              to={tool.href}
              className="tool-card"
              style={{ '--tool-accent': tool.accent } as React.CSSProperties}
            >
              <div className="tool-card-topline">
                <span>{tool.eyebrow}</span>
                <span>0{index + 1}</span>
              </div>
              <div className="tool-card-glyph" aria-hidden="true">
                <span>斜</span>
                <span>看</span>
              </div>
              <div className="tool-card-copy">
                <h3>{tool.name}</h3>
                <p>{tool.description}</p>
              </div>
              <span className="tool-card-action">
                打开工具 <ArrowIcon />
              </span>
            </Link>
          ))}
          <div className="tool-card tool-card-placeholder" aria-label="更多工具正在准备中">
            <div className="tool-card-topline">
              <span>NEXT / SOON</span>
              <span>＋</span>
            </div>
            <p>下一件趁手的小工具，正在路上。</p>
          </div>
        </div>
      </section>
    </div>
  )
}

