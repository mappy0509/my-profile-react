import { Canvas } from '@react-three/fiber'
import { Suspense } from 'react'
import Scene from './components/Scene'
import ProfileCard from './components/ProfileCard'
import PortfolioSlider from './components/PortfolioSlider'

export default function App() {
  return (
    <div style={{ width: '100%', height: '100%', position: 'relative', overflow: 'hidden' }}>
      {/* 3D Background */}
      <Canvas
        camera={{ position: [0, 1.8, 8], fov: 60, near: 0.1, far: 1000 }}
        gl={{ antialias: true }}
        style={{ position: 'absolute', inset: 0 }}
      >
        <Suspense fallback={null}>
          <Scene />
        </Suspense>
      </Canvas>

      {/* UI Overlay — centered vertical column */}
      <div style={{
        position: 'fixed',
        inset: 0,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 'clamp(10px, 2vh, 20px)',
        padding: 'clamp(12px, 3vw, 24px)',
        pointerEvents: 'none',
        zIndex: 10,
        overflowY: 'auto',
        boxSizing: 'border-box',
      }}>
        <ProfileCard />
        <PortfolioSlider />
      </div>

      {/* Bottom hint */}
      <div style={{
        position: 'fixed',
        bottom: 20,
        left: '50%',
        transform: 'translateX(-50%)',
        fontSize: 10,
        letterSpacing: '0.22em',
        color: 'rgba(255,255,255,0.15)',
        textTransform: 'uppercase',
        zIndex: 10,
        pointerEvents: 'none',
        userSelect: 'none',
        animation: 'pulse 3s ease-in-out infinite',
        whiteSpace: 'nowrap',
      }}>
        Drag to rotate · Swipe cards to explore
      </div>
    </div>
  )
}
