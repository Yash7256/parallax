import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import type { SceneQuality } from '@/lib/scene-quality'

export function CoreParticles({ quality }: { quality: SceneQuality }) {
  const points = useRef<THREE.Points>(null)
  const time = useRef(0)

  const geometry = useMemo(() => {
    const count = quality.coreParticleCount
    const positions = new Float32Array(count * 3)
    const colors = new Float32Array(count * 3)
    const red = new THREE.Color('#E21D2F')
    const blue = new THREE.Color('#1687FF')
    const neutral = new THREE.Color('#8A8F99')
    const tmp = new THREE.Color()
    for (let i = 0; i < count; i++) {
      const theta = Math.random() * Math.PI * 2
      const phi = Math.acos(2 * Math.random() - 1)
      const r = 3.1 + Math.random() * 1.9
      positions.set([r * Math.sin(phi) * Math.cos(theta), r * Math.cos(phi), r * Math.sin(phi) * Math.sin(theta)], i * 3)
      const roll = Math.random()
      if (roll < 0.12) tmp.copy(red).multiplyScalar(0.6 + Math.random() * 0.4)
      else if (roll < 0.24) tmp.copy(blue).multiplyScalar(0.6 + Math.random() * 0.4)
      else tmp.copy(neutral).multiplyScalar(0.3 + Math.random() * 0.4)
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
    const p = points.current
    p.rotation.y = time.current * 0.05
    p.rotation.x = Math.sin(time.current * 0.03) * 0.08
    p.position.y = Math.sin(time.current * 0.1) * 0.25
  })

  return (
    <points ref={points} geometry={geometry} material={material} frustumCulled={false} />
  )
}