import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

function buildGridGeometry(count, step) {
  const half = count * step * 0.5
  const verts = []
  for (let i = 0; i <= count; i++) {
    const p = -half + i * step
    verts.push(-half, 0, p, half, 0, p)
    verts.push(p, 0, -half, p, 0, half)
  }
  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3))
  return geo
}

export default function GridFloor() {
  const fineMatRef = useRef()

  const coarseGeo = useMemo(() => buildGridGeometry(30, 2), [])
  const fineGeo   = useMemo(() => buildGridGeometry(120, 0.5), [])

  useFrame(({ clock }) => {
    if (fineMatRef.current) {
      fineMatRef.current.opacity = 0.15 + Math.sin(clock.getElapsedTime() * 0.4) * 0.05
    }
  })

  return (
    <group position={[0, -3.5, 0]}>
      {/* Coarse grid */}
      <lineSegments geometry={coarseGeo}>
        <lineBasicMaterial color={0x2a1f6e} transparent opacity={0.55} />
      </lineSegments>

      {/* Fine grid */}
      <lineSegments geometry={fineGeo}>
        <lineBasicMaterial ref={fineMatRef} color={0x8b5cf6} transparent opacity={0.18} />
      </lineSegments>

      {/* Horizon glow */}
      <HorizonGlow />
    </group>
  )
}

const horizonVert = `
  varying vec2 vUv;
  void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }
`
const horizonFrag = `
  varying vec2 vUv;
  uniform float uTime;
  void main() {
    float glow = 1.0 - abs(vUv.y - 0.5) * 2.0;
    glow = pow(glow, 2.5);
    float pulse = 0.7 + 0.3 * sin(uTime * 0.8);
    vec3 col = mix(vec3(0.0, 0.1, 0.45), vec3(0.45, 0.0, 0.85), vUv.x) * pulse;
    gl_FragColor = vec4(col, glow * 0.55);
  }
`

function HorizonGlow() {
  const matRef = useRef()
  useFrame(({ clock }) => {
    if (matRef.current) matRef.current.uniforms.uTime.value = clock.getElapsedTime()
  })
  return (
    <mesh position={[0, 0, -20]} rotation={[Math.PI * 0.02, 0, 0]}>
      <planeGeometry args={[200, 4]} />
      <shaderMaterial
        ref={matRef}
        uniforms={{ uTime: { value: 0 } }}
        vertexShader={horizonVert}
        fragmentShader={horizonFrag}
        transparent
        blending={THREE.AdditiveBlending}
        depthWrite={false}
        side={THREE.DoubleSide}
      />
    </mesh>
  )
}
