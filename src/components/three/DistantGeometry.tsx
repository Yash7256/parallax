import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import type { SceneQuality } from '@/lib/scene-quality'

type Shape = {
  geometry: THREE.BufferGeometry
  position: [number, number, number]
  color: string
  speed: number
}

export function DistantGeometry({ quality }: { quality: SceneQuality }) {
  const group = useRef<THREE.Group>(null)
  const time = useRef(0)

  const shapes = useMemo<Shape[]>(
    () => [
      {
        geometry: new THREE.IcosahedronGeometry(2.4, 0),
        position: [-9, 3.5, -14],
        color: '#E21D2F',
        speed: 0.05,
      },
      {
        geometry: new THREE.TorusKnotGeometry(1.6, 0.4, 64, 8),
        position: [10, -4, -16],
        color: '#1687FF',
        speed: -0.04,
      },
      {
        geometry: new THREE.OctahedronGeometry(1.8, 0),
        position: [0, -6, -18],
        color: '#8A8F99',
        speed: 0.03,
      },
    ],
    [],
  )

  useEffect(() => {
    return () => {
      for (const shape of shapes) shape.geometry.dispose()
    }
  }, [shapes])

  useFrame((_, delta) => {
    if (quality.reduced || !group.current) return
    time.current += delta
    const t = time.current
    group.current.children.forEach((child, i) => {
      child.rotation.x = t * shapes[i].speed
      child.rotation.y = t * shapes[i].speed * 1.4
    })
  })

  return (
    <group ref={group}>
      {shapes.map((shape, i) => (
        <mesh key={i} geometry={shape.geometry} position={shape.position}>
          <meshStandardMaterial
            wireframe
            color={shape.color}
            transparent
            opacity={0.16}
            emissive={shape.color}
            emissiveIntensity={0.35}
            metalness={0.5}
            roughness={0.35}
          />
        </mesh>
      ))}
    </group>
  )
}