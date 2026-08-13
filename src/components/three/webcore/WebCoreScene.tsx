import { useEffect, useRef, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import type { SceneQuality } from '@/lib/scene-quality'
import { CoreCamera } from './CoreCamera'
import { CoreParticles } from './CoreParticles'
import { WebCoreObject } from './WebCoreObject'

export function WebCoreScene({ quality }: { quality: SceneQuality }) {
  const wrapperRef = useRef<HTMLDivElement>(null)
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
    <div
      ref={wrapperRef}
      aria-hidden
      data-core-canvas
      data-cursor-label="SCAN"
      className="absolute inset-0 z-0"
    >
      <Canvas
        flat
        dpr={quality.dpr}
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: 'high-performance',
        }}
        camera={{ position: [0, 0, 12], fov: 45, near: 0.1, far: 60 }}
        frameloop={active ? 'always' : 'never'}
      >
        <fogExp2 attach="fog" args={['#050608', 0.02]} />
        <CoreCamera quality={quality} />
        <WebCoreObject quality={quality} />
        <CoreParticles quality={quality} />
      </Canvas>
    </div>
  )
}