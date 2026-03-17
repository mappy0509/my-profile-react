import { useRef, useMemo, useState, useCallback, useEffect } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'

const SOCIALS = [
  { name: 'Instagram', faviconUrl: 'https://logo.clearbit.com/instagram.com', link: 'https://www.instagram.com/', orbit: { r: 3.2, speed: 0.35, phase: 0, tilt: 0.4 },               glow: 0xe1306c },
  { name: 'TikTok',    faviconUrl: 'https://logo.clearbit.com/tiktok.com',    link: 'https://www.tiktok.com/',    orbit: { r: 3.2, speed: 0.35, phase: (Math.PI*2)/3, tilt: -0.3 },    glow: 0x69C9D0 },
  { name: 'LINE',      faviconUrl: 'https://logo.clearbit.com/line.me',        link: 'https://line.me/',           orbit: { r: 3.2, speed: 0.35, phase: (Math.PI*4)/3, tilt: 0.2 },     glow: 0x06C755 },
]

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
    float f = pow(1.0 - abs(dot(vNormal, vec3(0,0,1))), 2.0);
    gl_FragColor = vec4(uColor, f * uIntensity);
  }
`

function SocialIcon({ social, onHover, onClick }) {
  const groupRef = useRef()
  const glowRef  = useRef()
  const scaleRef = useRef({ cur: 1, target: 1 })
  const hoveredRef = useRef(false)

  const [texture, setTexture] = useState(null)

  useEffect(() => {
    const loader = new THREE.TextureLoader()
    loader.crossOrigin = 'anonymous'
    loader.load(
      social.faviconUrl,
      (tex) => {
        tex.minFilter = THREE.LinearFilter
        setTexture(tex)
      },
      undefined,
      (err) => console.warn(`Failed to load icon for ${social.name}:`, err)
    )
  }, [social.faviconUrl, social.name])
  const glowColor = useMemo(() => new THREE.Color(social.glow), [social.glow])

  useFrame(({ clock, camera }) => {
    if (!groupRef.current) return
    const t = clock.getElapsedTime()
    const o = social.orbit
    const angle = t * o.speed + o.phase

    groupRef.current.position.set(
      o.r * Math.cos(angle),
      o.r * Math.sin(angle) * Math.sin(o.tilt) + Math.sin(t * 0.6 + o.phase) * 0.3,
      o.r * Math.sin(angle) * Math.cos(o.tilt) * 0.5
    )
    groupRef.current.lookAt(camera.position)

    // Smooth scale
    scaleRef.current.cur += (scaleRef.current.target - scaleRef.current.cur) * 0.12
    groupRef.current.scale.setScalar(scaleRef.current.cur)

    // Glow pulse
    if (glowRef.current && !hoveredRef.current) {
      glowRef.current.uniforms.uIntensity.value = 0.35 + Math.sin(t * 1.5 + o.phase) * 0.15
    }
  })

  const handlePointerOver = useCallback((e) => {
    e.stopPropagation()
    hoveredRef.current = true
    scaleRef.current.target = 1.4
    if (glowRef.current) glowRef.current.uniforms.uIntensity.value = 1.0
    onHover(social.name)
    document.body.style.cursor = 'pointer'
  }, [social.name, onHover])

  const handlePointerOut = useCallback(() => {
    hoveredRef.current = false
    scaleRef.current.target = 1.0
    onHover(null)
    document.body.style.cursor = 'default'
  }, [onHover])

  const handleClick = useCallback((e) => {
    e.stopPropagation()
    window.open(social.link, '_blank')
  }, [social.link])

  return (
    <group ref={groupRef}>
      {/* Glow orb */}
      <mesh>
        <sphereGeometry args={[0.52, 32, 32]} />
        <shaderMaterial
          ref={glowRef}
          uniforms={{ uColor: { value: glowColor }, uIntensity: { value: 0.35 } }}
          vertexShader={glowVert}
          fragmentShader={glowFrag}
          transparent
          side={THREE.FrontSide}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>

      {/* Icon plane */}
      {texture && (
        <mesh
          position={[0, 0, 0.02]}
          onPointerOver={handlePointerOver}
          onPointerOut={handlePointerOut}
          onClick={handleClick}
        >
          <planeGeometry args={[0.7, 0.7]} />
          <meshBasicMaterial map={texture} transparent side={THREE.DoubleSide} depthWrite={false} />
        </mesh>
      )}
    </group>
  )
}

export default function SocialIcons() {
  const [tooltip, setTooltip] = useState(null)
  const [tooltipPos, setTooltipPos] = useState({ x: 0, y: 0 })
  const { size } = useThree()

  const handleMouseMove = useCallback((e) => {
    setTooltipPos({ x: e.clientX, y: e.clientY })
  }, [])

  useMemo(() => {
    window.addEventListener('mousemove', handleMouseMove)
    return () => window.removeEventListener('mousemove', handleMouseMove)
  }, [handleMouseMove])

  return (
    <>
      {SOCIALS.map((s) => (
        <SocialIcon key={s.name} social={s} onHover={setTooltip} onClick={() => {}} />
      ))}
      {tooltip && (
        <TooltipOverlay name={tooltip} pos={tooltipPos} />
      )}
    </>
  )
}

// DOM tooltip rendered via portal-like approach using HTML overlay (see ProfileCard)
// We export tooltip state via a global event for ProfileCard to pick up
function TooltipOverlay({ name, pos }) {
  useMemo(() => {
    window.__tooltipState__ = { name, ...pos }
  }, [name, pos])
  return null
}
