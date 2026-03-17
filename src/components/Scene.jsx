import { useRef, useMemo } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import SkyDome from './SkyDome'
import GridFloor from './GridFloor'
import OrbitalRings from './OrbitalRings'

export default function Scene() {
  const { camera } = useThree()

  // Drag-to-orbit state
  const orbitRef = useRef({ theta: 0, phi: 0, targetTheta: 0, targetPhi: 0, dragging: false, prev: { x: 0, y: 0 } })

  // Mouse / touch handlers
  useMemo(() => {
    const o = orbitRef.current
    const onDown = (e) => {
      o.dragging = true
      o.prev = { x: e.clientX ?? e.touches?.[0]?.clientX, y: e.clientY ?? e.touches?.[0]?.clientY }
    }
    const onUp = () => { o.dragging = false }
    const onMove = (e) => {
      if (!o.dragging) return
      const x = e.clientX ?? e.touches?.[0]?.clientX
      const y = e.clientY ?? e.touches?.[0]?.clientY
      o.targetTheta -= (x - o.prev.x) * 0.007
      o.targetPhi   -= (y - o.prev.y) * 0.005
      o.targetPhi = Math.max(-0.55, Math.min(0.55, o.targetPhi))
      o.prev = { x, y }
    }
    window.addEventListener('mousedown', onDown)
    window.addEventListener('mouseup', onUp)
    window.addEventListener('mousemove', onMove)
    window.addEventListener('touchstart', onDown, { passive: true })
    window.addEventListener('touchend', onUp, { passive: true })
    window.addEventListener('touchmove', onMove, { passive: true })
    return () => {
      window.removeEventListener('mousedown', onDown)
      window.removeEventListener('mouseup', onUp)
      window.removeEventListener('mousemove', onMove)
      window.removeEventListener('touchstart', onDown)
      window.removeEventListener('touchend', onUp)
      window.removeEventListener('touchmove', onMove)
    }
  }, [])

  useFrame(() => {
    const o = orbitRef.current
    o.theta += (o.targetTheta - o.theta) * 0.06
    o.phi   += (o.targetPhi   - o.phi)   * 0.06
    const R = 8
    camera.position.set(
      R * Math.sin(o.theta) * Math.cos(o.phi),
      1.8 + R * Math.sin(o.phi),
      R * Math.cos(o.theta) * Math.cos(o.phi)
    )
    camera.lookAt(0, 0, 0)
  })

  return (
    <>
      <fog attach="fog" args={[0x000820, 20, 90]} />
      <ambientLight intensity={0.3} />
      <pointLight color={0x8b5cf6} intensity={3} distance={20} position={[-4, 3, 4]} />
      <pointLight color={0x3b82f6} intensity={2} distance={20} position={[4, -2, 4]} />
      <pointLight color={0x06b6d4} intensity={1.5} distance={15} position={[0, -4, 3]} />

      <SkyDome />
      <GridFloor />
      <OrbitalRings />
    </>
  )
}
