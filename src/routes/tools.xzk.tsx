import { createFileRoute, Link } from '@tanstack/react-router'
import { useEffect, useMemo, useState } from 'react'
import {
  configFromSearch,
  getLastPerspectiveBackend,
  parseXzkSearch,
  renderXzkImage,
  XZK_DEFAULTS,
  XZK_LIMITS,
  type XzkSearch,
} from '../lib/xzk'
import { ArrowIcon, DownloadIcon, LinkIcon, ResetIcon } from '../components/icons'
import { useDocumentTitle } from '../components/useDocumentTitle'

export const Route = createFileRoute('/tools/xzk')({
  validateSearch: parseXzkSearch,
  component: XzkPage,
})

type PreviewState =
  | { status: 'rendering'; url: string | null; backend: string | null }
  | { status: 'ready'; url: string; backend: string }
  | { status: 'error'; url: null; backend: null; message: string }

function useXzkPreview(config: ReturnType<typeof configFromSearch>): PreviewState {
  const [state, setState] = useState<PreviewState>({
    status: 'rendering',
    url: null,
    backend: null,
  })

  useEffect(() => {
    let disposed = false
    let currentUrl: string | null = null
    const timer = window.setTimeout(async () => {
      setState((previous) => ({
        status: 'rendering',
        url: previous.status === 'error' ? null : previous.url,
        backend: previous.status === 'error' ? null : previous.backend,
      }))

      try {
        const blob = await renderXzkImage(config)
        if (disposed) return
        currentUrl = URL.createObjectURL(blob)
        setState({
          status: 'ready',
          url: currentUrl,
          backend: getLastPerspectiveBackend(),
        })
      } catch (error) {
        if (disposed) return
        setState({
          status: 'error',
          url: null,
          backend: null,
          message: error instanceof Error ? error.message : '生成失败，请稍后重试。',
        })
      }
    }, 100)

    return () => {
      disposed = true
      window.clearTimeout(timer)
      if (currentUrl) URL.revokeObjectURL(currentUrl)
    }
  }, [config])

  return state
}

async function copyText(text: string): Promise<void> {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text)
    return
  }

  const textarea = document.createElement('textarea')
  textarea.value = text
  textarea.style.position = 'fixed'
  textarea.style.opacity = '0'
  document.body.appendChild(textarea)
  textarea.select()
  const copied = document.execCommand('copy')
  textarea.remove()
  if (!copied) throw new Error('复制失败')
}

function XzkPage() {
  useDocumentTitle('斜着看生成器 · 工具箱')
  const search = Route.useSearch()
  const navigate = Route.useNavigate()
  const config = useMemo(() => configFromSearch(search), [search])
  const preview = useXzkPreview(config)
  const [actionMessage, setActionMessage] = useState('')

  const updateField = (field: keyof XzkSearch, value: string) => {
    void navigate({
      search: (previous) => ({ ...previous, [field]: value || undefined }),
      replace: true,
      resetScroll: false,
    })
    setActionMessage('')
  }

  const reset = () => {
    void navigate({ search: {}, replace: true, resetScroll: false })
    setActionMessage('已恢复默认内容')
  }

  const copyLink = async () => {
    try {
      await copyText(window.location.href)
      setActionMessage('配置链接已复制')
    } catch {
      setActionMessage('复制失败，请从地址栏复制链接')
    }
  }

  const download = () => {
    if (preview.status !== 'ready') return
    const now = new Date()
    const stamp = [
      now.getFullYear(),
      String(now.getMonth() + 1).padStart(2, '0'),
      String(now.getDate()).padStart(2, '0'),
      '-',
      String(now.getHours()).padStart(2, '0'),
      String(now.getMinutes()).padStart(2, '0'),
      String(now.getSeconds()).padStart(2, '0'),
    ].join('')
    const anchor = document.createElement('a')
    anchor.href = preview.url
    anchor.download = `xzk-${stamp}.png`
    anchor.click()
    setActionMessage('PNG 已开始下载')
  }

  return (
    <div className="tool-page page-frame">
      <nav className="breadcrumb" aria-label="面包屑">
        <Link to="/">工具箱</Link>
        <span aria-hidden="true">/</span>
        <span>斜着看生成器</span>
      </nav>

      <header className="tool-heading">
        <div>
          <p className="eyebrow">OPTICAL / 001</p>
          <h1>斜着看<br />生成器</h1>
        </div>
        <p className="tool-lede">
          正面看是一团紧密的墨迹，换到屏幕边缘，句子才会出现。
          所有处理都留在你的设备里。
        </p>
      </header>

      <div className="workbench">
        <section className="control-panel" aria-labelledby="control-title">
          <div className="panel-index">
            <span id="control-title">输入内容</span>
            <span>01—03</span>
          </div>

          <label className="field-group">
            <span className="field-label">
              横向斜着看
              <small>{(search.horizontal ?? '').length}/{XZK_LIMITS.horizontal}</small>
            </span>
            <input
              type="text"
              value={search.horizontal ?? ''}
              onChange={(event) => updateField('horizontal', event.target.value)}
              maxLength={XZK_LIMITS.horizontal}
              placeholder={XZK_DEFAULTS.horizontal}
              autoComplete="off"
            />
          </label>

          <label className="field-group">
            <span className="field-label">
              纵向斜着看
              <small>{(search.vertical ?? '').length}/{XZK_LIMITS.vertical}</small>
            </span>
            <input
              type="text"
              value={search.vertical ?? ''}
              onChange={(event) => updateField('vertical', event.target.value)}
              maxLength={XZK_LIMITS.vertical}
              placeholder={XZK_DEFAULTS.vertical}
              autoComplete="off"
            />
          </label>

          <label className="field-group">
            <span className="field-label">
              底部说明
              <small>{(search.tip ?? '').length}/{XZK_LIMITS.tip}</small>
            </span>
            <input
              type="text"
              value={search.tip ?? ''}
              onChange={(event) => updateField('tip', event.target.value)}
              maxLength={XZK_LIMITS.tip}
              placeholder={XZK_DEFAULTS.tip}
              autoComplete="off"
            />
          </label>

          <div className="control-note">
            <span aria-hidden="true">↗</span>
            <p>短句效果最好。生成后，把视线贴近屏幕右侧或底部。</p>
          </div>

          <div className="secondary-actions">
            <button type="button" onClick={copyLink}>
              <LinkIcon /> 复制配置链接
            </button>
            <button type="button" onClick={reset}>
              <ResetIcon /> 恢复默认
            </button>
          </div>
        </section>

        <section className="preview-panel" aria-labelledby="preview-title">
          <div className="panel-index preview-index">
            <span id="preview-title">实时预览</span>
            <span>1200 × 1200 PX</span>
          </div>
          <div className="preview-stage">
            <div className="preview-corner preview-corner-tl" aria-hidden="true" />
            <div className="preview-corner preview-corner-br" aria-hidden="true" />
            {preview.url ? (
              <img
                src={preview.url}
                alt="斜着看文字图片预览"
                className={preview.status === 'rendering' ? 'is-rendering' : ''}
              />
            ) : (
              <div className="preview-empty" aria-hidden="true">
                <span>正在显影</span>
              </div>
            )}
            {preview.status === 'rendering' && <span className="render-indicator">RENDERING</span>}
          </div>

          <div className="preview-footer">
            <div className="render-meta">
              <span className={`status-light ${preview.status}`} />
              <span>
                {preview.status === 'ready' && `已生成 · ${preview.backend.toUpperCase()}`}
                {preview.status === 'rendering' && '正在重新生成'}
                {preview.status === 'error' && preview.message}
              </span>
            </div>
            <button
              type="button"
              className="download-button"
              onClick={download}
              disabled={preview.status !== 'ready'}
            >
              下载 PNG <DownloadIcon />
            </button>
          </div>
        </section>
      </div>

      <p className="sr-only" role="status" aria-live="polite">
        {actionMessage || (preview.status === 'ready' ? '预览已更新' : '')}
      </p>

      <aside className="viewing-guide" aria-labelledby="guide-title">
        <div>
          <p className="eyebrow">HOW TO VIEW</p>
          <h2 id="guide-title">贴近边缘，<br />再眯起眼睛。</h2>
        </div>
        <ol>
          <li><span>01</span>保持图片充满屏幕</li>
          <li><span>02</span>视线贴近右侧看横向文字</li>
          <li><span>03</span>视线贴近底部看纵向文字</li>
        </ol>
        <Link to="/" className="text-link">
          返回全部工具 <ArrowIcon />
        </Link>
      </aside>
    </div>
  )
}
