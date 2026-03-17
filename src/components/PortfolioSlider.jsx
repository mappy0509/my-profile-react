import { useState, useRef, useCallback, useEffect } from 'react'

// ─── Portfolio data ──────────────────────────────────────────────────────────
// 1案件 = 1オブジェクト。追加するだけカードが増えます。
// thumbnail: '/images/project1.jpg' のように画像パスを指定可（省略時はカラー表示）
export const PORTFOLIO_ITEMS = [
  {
    id: 1,
    title: 'Project Alpha',
    desc: 'Web Application',
    url: 'https://example.com',
    thumbnail: null,
    color: '#6366f1',
  },
  {
    id: 2,
    title: 'EC Site',
    desc: 'E-Commerce Platform',
    url: 'https://example.com',
    thumbnail: null,
    color: '#06b6d4',
  },
  {
    id: 3,
    title: 'Mobile App',
    desc: 'iOS / Android',
    url: 'https://example.com',
    thumbnail: null,
    color: '#8b5cf6',
  },
  {
    id: 4,
    title: 'Brand Site',
    desc: 'Corporate Website',
    url: 'https://example.com',
    thumbnail: null,
    color: '#e879f9',
  },
]

// ─── 定数 ─────────────────────────────────────────────────────────────────────
const PERSPECTIVE = 1000  // px: 大きいほど遠近感が弱い
const RADIUS      = 170   // px: カルーセルの円の半径

export default function PortfolioSlider() {
  const n             = PORTFOLIO_ITEMS.length
  const anglePerCard  = 360 / n

  // rotDeg を連続的に増減させることで、ラップアラウンド時のガタつきを防ぐ
  const [rotDeg, setRotDeg]         = useState(0)
  const [currentIndex, setCurrentIndex] = useState(0)
  const [animating, setAnimating]   = useState(false)
  const [visible, setVisible]       = useState(false)

  const dragStartX = useRef(null)

  useEffect(() => {
    const t = setTimeout(() => setVisible(true), 1000)
    return () => clearTimeout(t)
  }, [])

  // ─ 指定インデックスへ最短方向で移動 ─
  const navigateTo = useCallback((target) => {
    if (animating) return
    const distNext = (target - currentIndex + n) % n
    const distPrev = (currentIndex - target + n) % n
    if (distNext === 0) return
    const angleDelta = distNext <= distPrev
      ? -distNext * anglePerCard   // 次方向
      : distPrev * anglePerCard    // 前方向
    setAnimating(true)
    setRotDeg(r => r + angleDelta)
    setCurrentIndex(target)
    setTimeout(() => setAnimating(false), 700)
  }, [animating, currentIndex, n, anglePerCard])

  const prev = useCallback(() => navigateTo((currentIndex - 1 + n) % n), [navigateTo, currentIndex, n])
  const next = useCallback(() => navigateTo((currentIndex + 1) % n),     [navigateTo, currentIndex, n])

  // ─ タッチ / マウスドラッグ ─
  const startDrag  = (x) => { dragStartX.current = x }
  const endDrag    = (x) => {
    if (dragStartX.current === null) return
    const dx = x - dragStartX.current
    if      (dx < -50) next()
    else if (dx >  50) prev()
    dragStartX.current = null
  }
  const cancelDrag = () => { dragStartX.current = null }

  const frontItem = PORTFOLIO_ITEMS[currentIndex]

  return (
    <div style={{
      width: 'clamp(260px, 88vw, 316px)',
      flexShrink: 0,
      opacity:   visible ? 1 : 0,
      transform: visible ? 'translateY(0)' : 'translateY(18px)',
      transition: 'opacity 1s ease 0.3s, transform 1s ease 0.3s',
      pointerEvents: 'all',
    }}>

      {/* セクションラベル */}
      <div style={{
        fontSize: 9, letterSpacing: '0.4em',
        color: 'rgba(255,255,255,0.22)',
        textTransform: 'uppercase', textAlign: 'center',
        marginBottom: 12,
      }}>
        PORTFOLIO
      </div>

      {/* ── 3D カルーセル ──────────────────────────────────── */}
      {/* perspectiveは親要素に設定する必要がある */}
      <div style={{
        width: '100%',
        height: 'clamp(138px, 27vw, 158px)',
        perspective: `${PERSPECTIVE}px`,
        perspectiveOrigin: '50% 50%',
        position: 'relative',
        marginBottom: 16,
        // ドラッグ操作
        cursor: animating ? 'wait' : 'grab',
      }}
        onTouchStart={e  => startDrag(e.touches[0].clientX)}
        onTouchEnd={e    => endDrag(e.changedTouches[0].clientX)}
        onTouchCancel={cancelDrag}
        onMouseDown={e   => startDrag(e.clientX)}
        onMouseUp={e     => endDrag(e.clientX)}
        onMouseLeave={cancelDrag}
      >
        {/*
          カルーセルコンテナ: rotateY でリング全体を回転させる
          このdivの回転によって正面に来るカードが変わる
        */}
        <div style={{
          width: '100%',
          height: '100%',
          position: 'relative',
          transformStyle: 'preserve-3d',
          transform: `rotateY(${rotDeg}deg)`,
          transition: animating
            ? 'transform 0.7s cubic-bezier(0.25, 0.46, 0.45, 0.94)'
            : 'none',
        }}>
          {PORTFOLIO_ITEMS.map((item, i) => {
            const cardAngle = i * anglePerCard  // 各カードのリング上の角度
            const isFront   = i === currentIndex

            return (
              <div
                key={item.id}
                style={{
                  // ─ 3D 配置: リング上の位置 ─
                  position: 'absolute',
                  top: 0, left: 0,
                  width: '100%', height: '100%',
                  // rotateY で自分の角度に向かせてから、translateZ で円周上に押し出す
                  transform: `rotateY(${cardAngle}deg) translateZ(${RADIUS}px)`,
                  // 裏側も見せる（ドーナツ感のため）
                  backfaceVisibility: 'visible',
                  // ─ カードスタイル ─
                  background: 'rgba(8, 8, 28, 0.88)',
                  backdropFilter: 'blur(20px)',
                  WebkitBackdropFilter: 'blur(20px)',
                  border: `1px solid ${item.color}${isFront ? '55' : '22'}`,
                  borderRadius: 16,
                  overflow: 'hidden',
                  boxShadow: isFront
                    ? `0 8px 40px ${item.color}30, inset 0 1px 0 rgba(255,255,255,0.09)`
                    : 'none',
                  // 正面以外は暗くしてリング感を強調
                  filter: isFront ? 'none' : 'brightness(0.45) saturate(0.7)',
                  pointerEvents: isFront && !animating ? 'all' : 'none',
                }}
              >
                {/* 上部アクセントストライプ */}
                <div style={{
                  height: 4,
                  background: `linear-gradient(90deg, ${item.color}, ${item.color}00)`,
                }} />

                <div style={{ padding: '12px 14px 14px' }}>
                  {/* ヘッダー */}
                  <div style={{
                    display: 'flex', justifyContent: 'space-between',
                    alignItems: 'flex-start', gap: 10, marginBottom: 8,
                  }}>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{
                        fontSize: 'clamp(13px, 3.5vw, 15px)', fontWeight: 700,
                        color: '#fff', letterSpacing: '0.05em', marginBottom: 3,
                        overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                      }}>
                        {item.title}
                      </div>
                      <div style={{
                        fontSize: 11, color: 'rgba(255,255,255,0.38)',
                        letterSpacing: '0.08em',
                      }}>
                        {item.desc}
                      </div>
                    </div>

                    {/* サムネイル / カラーバッジ */}
                    <div style={{
                      width: 40, height: 40, borderRadius: 10, flexShrink: 0,
                      background: item.thumbnail
                        ? `url(${item.thumbnail}) center/cover no-repeat`
                        : `linear-gradient(135deg, ${item.color}55, ${item.color}18)`,
                      border: `1px solid ${item.color}44`,
                    }} />
                  </div>

                  {/* 区切り線 */}
                  <div style={{
                    height: 1,
                    background: `linear-gradient(90deg, ${item.color}44, transparent)`,
                    margin: '8px 0',
                  }} />

                  {/* URL (正面カードのみ) */}
                  <div style={{ minHeight: 18 }}>
                    {isFront && (
                      <a
                        href={item.url}
                        target="_blank"
                        rel="noreferrer"
                        onMouseDown={e => e.stopPropagation()}
                        style={{
                          display: 'block', fontSize: 11,
                          color: item.color, textDecoration: 'none',
                          fontFamily: 'monospace', letterSpacing: '0.04em',
                          overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                        }}
                      >
                        {item.url.replace('https://', '')} →
                      </a>
                    )}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* ─ ナビゲーション ─────────────────────────────────── */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <button
          onClick={prev}
          onMouseDown={e => e.stopPropagation()}
          style={navBtnStyle}
        >‹</button>

        {/* ドットインジケーター */}
        <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
          {PORTFOLIO_ITEMS.map((_, i) => (
            <div
              key={i}
              onClick={() => navigateTo(i)}
              onMouseDown={e => e.stopPropagation()}
              style={{
                width: i === currentIndex ? 18 : 6, height: 6,
                borderRadius: 3,
                background: i === currentIndex
                  ? frontItem.color
                  : 'rgba(255,255,255,0.2)',
                transition: 'all 0.35s',
                cursor: 'pointer',
              }}
            />
          ))}
        </div>

        <button
          onClick={next}
          onMouseDown={e => e.stopPropagation()}
          style={navBtnStyle}
        >›</button>
      </div>
    </div>
  )
}

const navBtnStyle = {
  background: 'rgba(255,255,255,0.07)',
  border: '1px solid rgba(255,255,255,0.1)',
  color: '#fff',
  width: 32, height: 32,
  borderRadius: 8,
  fontSize: 20,
  cursor: 'pointer',
  display: 'flex', alignItems: 'center', justifyContent: 'center',
  lineHeight: 1, padding: 0, flexShrink: 0,
  transition: 'background 0.2s',
}
