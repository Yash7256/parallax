import { Canvas } from '@react-three/fiber'
import { useEffect, useRef, useState } from 'react'
import { detectQuality } from '@/lib/scene-quality'
import { CameraRig } from './CameraRig'
import { DistantGeometry } from './DistantGeometry'
import { Particles } from './Particles'
import { WebField } from './WebField'

export function HeroScene() {
  const wrapperRef = useRef<HTMLDivElement>(null)
  const [quality] = useState(detectQuality)
  const [active, setActive] = useState(true)

  useEffect(() => {
    const el = wrapperRef.current
    if (!el) return
    const io = new IntersectionObserver(
      ([entry]) => setActive(entry.isIntersecting),
      { threshold: 0 },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  return (
    <div ref={wrapperRef} aria-hidden className="absolute inset-0 z-0">
      <Canvas
        flat
        dpr={quality.dpr}
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: 'high-performance',
        }}
        camera={{ position: [0, 0, 9], fov: 45, near: 0.1, far: 60 }}
        frameloop={active ? 'always' : 'never'}
      >
        <fogExp2 attach="fog" args={['#050608', 0.055]} />
        <ambientLight intensity={0.3} />
        <pointLight position={[7, 2, 3]} color="#E21D2F" intensity={9} distance={24} />
        <pointLight position={[-7, -2, 3]} color="#1687FF" intensity={8} distance={24} />
        <CameraRig quality={quality} />
        <WebField quality={quality} />
        <Particles quality={quality} />
        <DistantGeometry quality={quality} />
      </Canvas>
    </div>
  )
}