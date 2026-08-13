import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { buildCityLayout } from '@/lib/city-layout'
import type { SceneQuality } from '@/lib/scene-quality'

export function CityField({ quality }: { quality: SceneQuality }) {
  const mesh = useRef<THREE.InstancedMesh>(null)
  const layout = useMemo(
    () =>
      buildCityLayout(
        quality.buildingCount,
        quality.farWindowCount,
        quality.nearWindowCount,
        quality.edgeCap,
      ),
    [quality],
  )

  const geometry = useMemo(() => new THREE.BoxGeometry(1, 1, 1), [])
  const material = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: 0xffffff,
        fog: true,
        toneMapped: false,
      }),
    [],
  )

  useLayoutEffect(() => {
    const m = mesh.current
    if (!m) return
    const dummy = new THREE.Object3D()
    const color = new THREE.Color()
    for (let i = 0; i < layout.buildings.length; i++) {
      const b = layout.buildings[i]
      dummy.position.set(b.x, b.h / 2, b.z)
      dummy.scale.set(b.w, b.h, b.d)
      dummy.updateMatrix()
      m.setMatrixAt(i, dummy.matrix)
      const t = Math.min(1, Math.max(0.55, (b.z + 120) / 130))
      const cold = 0.24 + Math.random() * 0.3
      color.setRGB(cold * t, cold * t * 1.08, cold * t * 1.3)
      if (Math.random() < 0.06) {
        color.lerp(Math.random() < 0.5 ? new THREE.Color(0x2e1d2f) : new THREE.Color(0x0a3a66), 0.5)
      }
      m.setColorAt(i, color)
    }
    m.instanceMatrix.needsUpdate = true
    if (m.instanceColor) m.instanceColor.needsUpdate = true
  }, [layout])

  useEffect(() => {
    return () => {
      geometry.dispose()
      material.dispose()
    }
  }, [geometry, material])

  return (
    <instancedMesh
      ref={mesh}
      args={[geometry, material, layout.buildings.length]}
      frustumCulled={false}
    />
  )
}