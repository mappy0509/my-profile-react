import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'

function Ring({ radius, tube, color, opacity, initRot, rotAxis }) {
  const ref = useRef()
  useFrame(() => {
    if (!ref.current) return
    ref.current.rotation[rotAxis.axis] += rotAxis.speed
  })
  return (
    <mesh ref={ref} rotation={initRot}>
      <torusGeometry args={[radius, tube, 16, 100]} />
      <meshBasicMaterial color={color} transparent opacity={opacity} />
    </mesh>
  )
}

export default function OrbitalRings() {
  return (
    <>
      <Ring radius={2.8} tube={0.006} color={0x8b5cf6} opacity={0.3}
        initRot={[Math.PI/3, 0, 0]}    rotAxis={{ axis: 'z', speed:  0.003 }} />
      <Ring radius={3.5} tube={0.004} color={0x3b82f6} opacity={0.2}
        initRot={[-Math.PI/4, 0, Math.PI/6]} rotAxis={{ axis: 'z', speed: -0.002 }} />
      <Ring radius={4.2} tube={0.003} color={0x06b6d4} opacity={0.12}
        initRot={[0, Math.PI/3, 0]}    rotAxis={{ axis: 'y', speed:  0.004 }} />
    </>
  )
}
