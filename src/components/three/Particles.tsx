import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { heroScroll } from '@/lib/anim/hero-scroll'
import type { SceneQuality } from '@/lib/scene-quality'

export function Particles({ quality }: { quality: SceneQuality }) {
  const points = useRef<THREE.Points>(null)
  const time = useRef(0)
  const spin = useRef(0.008)
  const drift = useRef(0.02)

  const geometry = useMemo(() => {
    const count = quality.particleCount
    const positions = new Float32Array(count * 3)
    const colors = new Float32Array(count * 3)
    const red = new THREE.Color('#E21D2F')
    const blue = new THREE.Color('#1687FF')
    const neutral = new THREE.Color('#8A8F99')
    const tmp = new THREE.Color()

    for (let i = 0; i < count; i++) {
      positions.set(
        [
          (Math.random() - 0.5) * 28,
          (Math.random() - 0.5) * 18,
          -10 + Math.random() * 16,
        ],
        i * 3,
      )
      const roll = Math.random()
      if (roll < 0.08) tmp.copy(red).multiplyScalar(0.7 + Math.random() * 0.3)
      else if (roll < 0.16) tmp.copy(blue).multiplyScalar(0.7 + Math.random() * 0.3)
      else tmp.copy(neutral).multiplyScalar(0.25 + Math.random() * 0.4)
      colors.set([tmp.r, tmp.g, tmp.b], i * 3)
    }

    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3))
    return geo
  }, [quality])

  const material = useMemo(
    () =>
      new THREE.PointsMaterial({
        size: 0.045,
        sizeAttenuation: true,
        vertexColors: true,
        transparent: true,
        opacity: 0.5,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    [],
  )

  useEffect(() => {
    return () => {
      geometry.dispose()
      material.dispose()
    }
  }, [geometry, material])

  useFrame((_, delta) => {
    if (quality.reduced || !points.current) return
    time.current += delta
    const k = 1 - Math.exp(-delta * 3)
    spin.current += (heroScroll.particleSpin - spin.current) * k
    drift.current += (heroScroll.particleDrift - drift.current) * k

    const p = points.current
    p.rotation.y = time.current * spin.current
    p.rotation.x = Math.sin(time.current * 0.02) * 0.05
    p.position.y += delta * drift.current
    if (p.position.y > 9.6) p.position.y -= 19.2
    if (p.position.y < -9.6) p.position.y += 19.2
  })

  return (
    <points ref={points} geometry={geometry} material={material} frustumCulled={false} />
  )
}