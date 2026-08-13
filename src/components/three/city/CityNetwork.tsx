import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { buildCityLayout } from '@/lib/city-layout'
import { cityScroll } from '@/lib/anim/city-scroll'
import type { SceneQuality } from '@/lib/scene-quality'

export function CityNetwork({ quality }: { quality: SceneQuality }) {
  const lineMat = useRef<THREE.LineBasicMaterial>(null)
  const nodeMat = useRef<THREE.PointsMaterial>(null)
  const network = useRef(0)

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

  const edgeGeo = useMemo(() => {
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(layout.edges, 3))
    g.setAttribute('color', new THREE.BufferAttribute(layout.edgeColors, 3))
    return g
  }, [layout])
  const nodeGeo = useMemo(() => {
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(layout.towerTops, 3))
    return g
  }, [layout])

  const lineMatInst = useMemo(
    () =>
      new THREE.LineBasicMaterial({
        vertexColors: true,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    [],
  )
  const nodeMatInst = useMemo(
    () =>
      new THREE.PointsMaterial({
        size: 0.11,
        sizeAttenuation: true,
        color: 0x8a8f99,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    [],
  )

  useEffect(() => {
    if (quality.reduced) {
      lineMatInst.opacity = 0.32
      nodeMatInst.opacity = 0.4
    }
    return () => {
      edgeGeo.dispose()
      nodeGeo.dispose()
      lineMatInst.dispose()
      nodeMatInst.dispose()
    }
  }, [quality, edgeGeo, nodeGeo, lineMatInst, nodeMatInst])

  useFrame((_, delta) => {
    if (quality.reduced) return
    const k = 1 - Math.exp(-delta * 3)
    network.current += (cityScroll.networkOpacity - network.current) * k
    if (lineMat.current) lineMat.current.opacity = network.current * 0.45
    if (nodeMat.current) nodeMat.current.opacity = network.current * 0.8
  })

  return (
    <>
      <lineSegments
        geometry={edgeGeo}
        material={lineMatInst}
        frustumCulled={false}
        ref={(l) => {
          lineMat.current = l ? (l.material as THREE.LineBasicMaterial) : null
        }}
      />
      <points
        geometry={nodeGeo}
        material={nodeMatInst}
        frustumCulled={false}
        ref={(p) => {
          nodeMat.current = p ? (p.material as THREE.PointsMaterial) : null
        }}
      />
    </>
  )
}