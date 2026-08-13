import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { buildCityLayout } from '@/lib/city-layout'
import { cityScroll } from '@/lib/anim/city-scroll'
import type { SceneQuality } from '@/lib/scene-quality'

export function WindowLights({ quality }: { quality: SceneQuality }) {
  const nearMat = useRef<THREE.PointsMaterial>(null)
  const farMat = useRef<THREE.PointsMaterial>(null)
  const nearGlow = useRef(0)
  const farGlow = useRef(0)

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

  const split = (data: Float32Array) => {
    const count = data.length / 6
    const pos = new Float32Array(count * 3)
    const col = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) {
      pos.set(data.subarray(i * 6, i * 6 + 3), i * 3)
      col.set(data.subarray(i * 6 + 3, i * 6 + 6), i * 3)
    }
    return { pos, col }
  }

  const nearGeo = useMemo(() => {
    const { pos, col } = split(layout.nearWindows)
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    g.setAttribute('color', new THREE.BufferAttribute(col, 3))
    return g
  }, [layout])
  const farGeo = useMemo(() => {
    const { pos, col } = split(layout.farWindows)
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    g.setAttribute('color', new THREE.BufferAttribute(col, 3))
    return g
  }, [layout])

  const makeMat = (size: number) =>
    new THREE.PointsMaterial({
      size,
      sizeAttenuation: true,
      vertexColors: true,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })

  const nearMatInst = useMemo(() => makeMat(0.06), [])
  const farMatInst = useMemo(() => makeMat(0.038), [])

  useEffect(() => {
    if (quality.reduced) {
      nearMatInst.opacity = 0.65
      farMatInst.opacity = 0.45
    }
    return () => {
      nearGeo.dispose()
      farGeo.dispose()
      nearMatInst.dispose()
      farMatInst.dispose()
    }
  }, [quality, nearGeo, farGeo, nearMatInst, farMatInst])

  useFrame((_, delta) => {
    if (quality.reduced) return
    const k = 1 - Math.exp(-delta * 3.5)
    nearGlow.current += (cityScroll.nearGlow - nearGlow.current) * k
    farGlow.current += (cityScroll.farGlow - farGlow.current) * k
    if (nearMat.current) nearMat.current.opacity = nearGlow.current * 0.85
    if (farMat.current) farMat.current.opacity = farGlow.current * 0.7
  })

  return (
    <>
      <points
        geometry={nearGeo}
        material={nearMatInst}
        frustumCulled={false}
        ref={(p) => {
          nearMat.current = p ? (p.material as THREE.PointsMaterial) : null
        }}
      />
      <points
        geometry={farGeo}
        material={farMatInst}
        frustumCulled={false}
        ref={(p) => {
          farMat.current = p ? (p.material as THREE.PointsMaterial) : null
        }}
      />
    </>
  )
}