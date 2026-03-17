import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

const SHAPES = [
  { type: 'icosa', args: [0.6, 0], color: 0x8b5cf6, pos: [-5.5,  1.5, -4], rot: { x: 0.004, y: 0.007 } },
  { type: 'icosa', args: [0.4, 0], color: 0x06b6d4, pos: [ 5.5,  0.5, -3], rot: { x:-0.005, y: 0.009 } },
  { type: 'octa',  args: [0.5],    color: 0x3b82f6, pos: [-4.0, -1.5, -6], rot: { x: 0.006, y:-0.004 } },
  { type: 'octa',  args: [0.35],   color: 0xe1306c, pos: [ 4.5,  2.5, -5], rot: { x:-0.007, y: 0.005 } },
  { type: 'tetra', args: [0.55],   color: 0x6366f1, pos: [ 1.0,  3.5, -7], rot: { x: 0.003, y: 0.008 } },
  { type: 'tetra', args: [0.3],    color: 0x06b6d4, pos: [-2.0, -2.5, -8], rot: { x:-0.004, y:-0.006 } },
  { type: 'box',   args: [0.6,0.6,0.6], color: 0x8b5cf6, pos: [ 6.5, -0.5, -6], rot: { x: 0.005, y: 0.003 } },
  { type: 'box',   args: [0.4,0.4,0.4], color: 0x3b82f6, pos: [-6.0,  2.0, -5], rot: { x:-0.006, y: 0.007 } },
]

function makeGeo(type, args) {
  switch (type) {
    case 'icosa': return new THREE.IcosahedronGeometry(...args)
    case 'octa':  return new THREE.OctahedronGeometry(...args)
    case 'tetra': return new THREE.TetrahedronGeometry(...args)
    case 'box':   return new THREE.BoxGeometry(...args)
    default:      return new THREE.IcosahedronGeometry(0.5, 0)
  }
}

function FloatShape({ type, args, color, pos, rot }) {
  const ref = useRef()
  const phase = useMemo(() => Math.random() * Math.PI * 2, [])
  const baseY = pos[1]

  useFrame(({ clock }) => {
    if (!ref.current) return
    ref.current.rotation.x += rot.x
    ref.current.rotation.y += rot.y
    ref.current.position.y = baseY + Math.sin(clock.getElapsedTime() * 0.5 + phase) * 0.25
  })

  const geo = useMemo(() => makeGeo(type, args), [type, args])

  return (
    <mesh ref={ref} geometry={geo} position={pos}>
      <meshBasicMaterial color={color} wireframe transparent opacity={0.2} />
    </mesh>
  )
}

export default function FloatShapes() {
  return (
    <>
      {SHAPES.map((s, i) => <FloatShape key={i} {...s} />)}
    </>
  )
}
