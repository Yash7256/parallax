import { useEffect, useRef, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import type { SceneQuality } from '@/lib/scene-quality'
import { cityScroll } from '@/lib/anim/city-scroll'
import { CityCamera } from './CityCamera'
import { CityField } from './CityField'
import { CityNetwork } from './CityNetwork'
import { WindowLights } from './WindowLights'

function Fog({ quality }: { quality: SceneQuality }) {
  const fogRef = useRef<THREE.FogExp2>(null)

  useFrame((_, delta) => {
    if (!fogRef.current || quality.reduced) return
    const target = 0.045 + cityScroll.fogDensity * 0.105
    const k = 1 - Math.exp(-delta * 3)
    fogRef.current.density += (target - fogRef.current.density) * k
  })

  return <fogExp2 ref={fogRef} attach="fog" args={['#050608', 0.045]} />
}

export function CityScene({ quality }: { quality: SceneQuality }) {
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
    <div ref={wrapperRef} aria-hidden data-city-canvas className="absolute inset-0 z-0">
      <Canvas
        flat
        dpr={quality.dpr}
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: 'high-performance',
        }}
        camera={{ position: [0, 0.5, 14], fov: 50, near: 0.1, far: 160 }}
        frameloop={active ? 'always' : 'never'}
      >
        <Fog quality={quality} />
        <CityCamera quality={quality} />
        <CityField quality={quality} />
        <WindowLights quality={quality} />
        <CityNetwork quality={quality} />
      </Canvas>
    </div>
  )
}