import { useRef, useMemo, useCallback } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

// ─── Portfolio data ─────────────────────────────────────────────────────────
// thumbnail: /images/xxx.jpg に差し替え可。省略時はグラデーション表示
export const PORTFOLIO_ITEMS = [
  {
    id: 1,
    title: 'Project Alpha',
    desc: 'Web Application',
    url: 'https://example.com',
    thumbnail: null,
    color: 0x6366f1,
    pos: [-5.6, 1.8, 2.2],
    phase: 0,
  },
  {
    id: 2,
    title: 'EC Site',
    desc: 'E-Commerce Platform',
    url: 'https://example.com',
    thumbnail: null,
    color: 0x06b6d4,
    pos: [5.8, 0.4, 1.8],
    phase: 1.5,
  },
  {
    id: 3,
    title: 'Mobile App',
    desc: 'iOS / Android',
    url: 'https://example.com',
    thumbnail: null,
    color: 0x8b5cf6,
    pos: [-5.2, -1.2, -3.8],
    phase: 3.0,
  },
  {
    id: 4,
    title: 'Brand Site',
    desc: 'Corporate Website',
    url: 'https://example.com',
    thumbnail: null,
    color: 0xe879f9,
    pos: [5.4, 1.4, -4.2],
    phase: 4.5,
  },
]

// ─── Shaders ─────────────────────────────────────────────────────────────────
const glowVert = `
  varying vec3 vNormal;
  void main() {
    vNormal = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0);
  }
`
const glowFrag = `
  uniform vec3 uColor;
  uniform float uIntensity;
  varying vec3 vNormal;
  void main() {
    float f = pow(1.0 - abs(dot(vNormal, vec3(0,0,1))), 2.5);
    gl_FragColor = vec4(uColor, f * uIntensity);
  }
`

// ─── Helpers ─────────────────────────────────────────────────────────────────
function hexToRgb(hex) {
  return [(hex >> 16) & 255, (hex >> 8) & 255, hex & 255]
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.lineTo(x + w - r, y)
  ctx.quadraticCurveTo(x + w, y, x + w, y + r)
  ctx.lineTo(x + w, y + h - r)
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h)
  ctx.lineTo(x + r, y + h)
  ctx.quadraticCurveTo(x, y + h, x, y + h - r)
  ctx.lineTo(x, y + r)
  ctx.quadraticCurveTo(x, y, x + r, y)
  ctx.closePath()
}

function drawCardCanvas(item) {
  const W = 512, H = 340
  const canvas = document.createElement('canvas')
  canvas.width = W; canvas.height = H
  const ctx = canvas.getContext('2d')
  const [r, g, b] = hexToRgb(item.color)
  const topH = H * 0.54

  // --- Background ---
  ctx.fillStyle = '#08081e'
  roundRect(ctx, 0, 0, W, H, 22)
  ctx.fill()

  // --- Top band ---
  const bandGrad = ctx.createLinearGradient(0, 0, W, topH)
  bandGrad.addColorStop(0, `rgba(${r},${g},${b},0.88)`)
  bandGrad.addColorStop(1, `rgba(${r},${g},${b},0.22)`)
  ctx.fillStyle = bandGrad
  ctx.beginPath()
  ctx.moveTo(22, 0); ctx.lineTo(W - 22, 0)
  ctx.quadraticCurveTo(W, 0, W, 22)
  ctx.lineTo(W, topH); ctx.lineTo(0, topH); ctx.lineTo(0, 22)
  ctx.quadraticCurveTo(0, 0, 22, 0)
  ctx.closePath()
  ctx.fill()

  // --- Grid lines on band ---
  ctx.strokeStyle = 'rgba(255,255,255,0.07)'
  ctx.lineWidth = 1
  for (let x = 0; x <= W; x += 42) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, topH); ctx.stroke()
  }
  for (let y = 0; y <= topH; y += 42) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke()
  }

  // --- Title ---
  ctx.fillStyle = '#fff'
  ctx.font = 'bold 44px system-ui, sans-serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.shadowColor = `rgba(${r},${g},${b},0.9)`
  ctx.shadowBlur = 18
  ctx.fillText(item.title, W / 2, topH * 0.44)
  ctx.shadowBlur = 0

  // --- Desc on band ---
  ctx.fillStyle = 'rgba(255,255,255,0.65)'
  ctx.font = '22px system-ui, sans-serif'
  ctx.fillText(item.desc, W / 2, topH * 0.74)

  // --- Separator ---
  ctx.fillStyle = `rgba(${r},${g},${b},0.3)`
  ctx.fillRect(W * 0.15, topH, W * 0.7, 1)

  // --- URL ---
  const displayUrl = item.url.replace('https://', '').replace('http://', '')
  ctx.fillStyle = `rgba(${r},${g},${b},1)`
  ctx.font = '19px monospace'
  ctx.fillText(displayUrl, W / 2, topH + (H - topH) * 0.42)

  // --- Click hint ---
  ctx.fillStyle = 'rgba(255,255,255,0.2)'
  ctx.font = '15px system-ui, sans-serif'
  ctx.fillText('クリックで開く  →', W / 2, H - 20)

  // --- Border ---
  ctx.strokeStyle = `rgba(${r},${g},${b},0.4)`
  ctx.lineWidth = 2
  roundRect(ctx, 1, 1, W - 2, H - 2, 22)
  ctx.stroke()

  const tex = new THREE.CanvasTexture(canvas)
  tex.minFilter = THREE.LinearFilter
  return tex
}

// ─── Single card ─────────────────────────────────────────────────────────────
function PortfolioCard({ item }) {
  const groupRef  = useRef()
  const glowRef   = useRef()
  const scaleRef  = useRef({ cur: 1, target: 1 })
  const hoveredRef = useRef(false)

  const texture  = useMemo(() => drawCardCanvas(item), [item])
  const glowColor = useMemo(() => new THREE.Color(item.color), [item.color])

  useFrame(({ clock, camera }) => {
    if (!groupRef.current) return
    const t = clock.getElapsedTime()

    // Gentle float
    groupRef.current.position.set(
      item.pos[0],
      item.pos[1] + Math.sin(t * 0.38 + item.phase) * 0.13,
      item.pos[2]
    )

    // Always face camera
    groupRef.current.lookAt(camera.position)

    // Smooth scale
    scaleRef.current.cur += (scaleRef.current.target - scaleRef.current.cur) * 0.1
    groupRef.current.scale.setScalar(scaleRef.current.cur)

    // Glow pulse
    if (glowRef.current && !hoveredRef.current) {
      glowRef.current.uniforms.uIntensity.value =
        0.15 + Math.sin(t * 0.8 + item.phase) * 0.07
    }
  })

  const handlePointerOver = useCallback((e) => {
    e.stopPropagation()
    hoveredRef.current = true
    scaleRef.current.target = 1.07
    if (glowRef.current) glowRef.current.uniforms.uIntensity.value = 0.55
    document.body.style.cursor = 'pointer'
  }, [])

  const handlePointerOut = useCallback(() => {
    hoveredRef.current = false
    scaleRef.current.target = 1.0
    document.body.style.cursor = 'default'
  }, [])

  const handleClick = useCallback((e) => {
    e.stopPropagation()
    window.open(item.url, '_blank')
  }, [item.url])

  return (
    <group ref={groupRef}>
      {/* Ambient glow */}
      <mesh>
        <sphereGeometry args={[1.4, 32, 32]} />
        <shaderMaterial
          ref={glowRef}
          uniforms={{ uColor: { value: glowColor }, uIntensity: { value: 0.15 } }}
          vertexShader={glowVert}
          fragmentShader={glowFrag}
          transparent
          side={THREE.FrontSide}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>

      {/* Card plane */}
      <mesh
        position={[0, 0, 0.02]}
        onPointerOver={handlePointerOver}
        onPointerOut={handlePointerOut}
        onClick={handleClick}
      >
        <planeGeometry args={[2.0, 1.33]} />
        <meshBasicMaterial
          map={texture}
          transparent
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>
    </group>
  )
}

// ─── Export ───────────────────────────────────────────────────────────────────
export default function PortfolioCards() {
  return (
    <>
      {PORTFOLIO_ITEMS.map(item => (
        <PortfolioCard key={item.id} item={item} />
      ))}
    </>
  )
}
