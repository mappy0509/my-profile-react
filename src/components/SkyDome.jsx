import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

const vertexShader = `
  varying vec3 vPos;
  void main() {
    vPos = position;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const fragmentShader = `
  varying vec3 vPos;
  uniform float uTime;
  void main() {
    vec3 dir = normalize(vPos);
    float t = dir.y * 0.5 + 0.5;
    vec3 colTop     = vec3(0.01, 0.01, 0.09);
    vec3 colMid     = vec3(0.05, 0.01, 0.18);
    vec3 colHorizon = vec3(0.00, 0.08, 0.26);
    vec3 col = t > 0.5
      ? mix(colMid, colTop,     (t - 0.5) * 2.0)
      : mix(colHorizon, colMid, t * 2.0);
    float n1 = sin(dir.x * 3.0 + uTime * 0.12) * sin(dir.z * 3.5 + uTime * 0.09);
    float n2 = sin(dir.x * 7.0 - uTime * 0.07) * sin(dir.y * 5.0 + uTime * 0.11);
    col += vec3(0.025, 0.006, 0.05) * (n1 * 0.5 + 0.5);
    col += vec3(0.0,  0.018, 0.04)  * (n2 * 0.5 + 0.5);
    gl_FragColor = vec4(col, 1.0);
  }
`

export default function SkyDome() {
  const matRef = useRef()
  useFrame(({ clock }) => {
    if (matRef.current) matRef.current.uniforms.uTime.value = clock.getElapsedTime()
  })
  return (
    <mesh>
      <sphereGeometry args={[90, 32, 32]} />
      <shaderMaterial
        ref={matRef}
        side={THREE.BackSide}
        depthWrite={false}
        uniforms={{ uTime: { value: 0 } }}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
      />
    </mesh>
  )
}
