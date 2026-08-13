import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { coreScroll } from '@/lib/anim/web-core-scroll'
import { buildWebCoreLayout } from '@/lib/web-core-layout'
import type { SceneQuality } from '@/lib/scene-quality'

export function WebCoreObject({ quality }: { quality: SceneQuality }) {
  const group = useRef<THREE.Group>(null)
  const fragments = useRef<THREE.InstancedMesh>(null)
  const time = useRef(0)
  const spin = useRef(0.12)
  const compress = useRef(0)
  const expand = useRef(0)
  const offset = useRef(0)
  const mouseInfluence = useRef({ x: 0, y: 0 })

  const layout = useMemo(
    () => buildWebCoreLayout(quality.coreNodeDetail, quality.coreFragmentDetail),
    [quality],
  )

  const nodeGeo = useMemo(() => {
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(layout.nodes, 3))
    g.setAttribute('color', new THREE.BufferAttribute(layout.nodeColors, 3))
    return g
  }, [layout])
  const edgeGeo = useMemo(() => {
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(layout.edges, 3))
    g.setAttribute('color', new THREE.BufferAttribute(layout.edgeColors, 3))
    return g
  }, [layout])
  const fragTri = useMemo(() => {
    const g = new THREE.BufferGeometry()
    g.setAttribute(
      'position',
      new THREE.BufferAttribute(new Float32Array([0, 0, 0, 1, 0, 0, 0, 1, 0]), 3),
    )
    return g
  }, [])

  const nodeMat = useMemo(
    () =>
      new THREE.PointsMaterial({
        size: 0.07,
        sizeAttenuation: true,
        vertexColors: true,
        transparent: true,
        opacity: 0.95,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    [],
  )
  const edgeMat = useMemo(
    () =>
      new THREE.LineBasicMaterial({
        vertexColors: true,
        transparent: true,
        opacity: 0.55,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    [],
  )
  const fragMat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        vertexColors: true,
        transparent: true,
        opacity: 0.92,
        side: THREE.DoubleSide,
      }),
    [],
  )
  const heartMat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: 0x2e1d2f,
        transparent: true,
        opacity: 0.95,
      }),
    [],
  )
  const heartWireMat = useMemo(
    () =>
      new THREE.LineBasicMaterial({
        color: 0x2e1d2f,
        transparent: true,
        opacity: 0.6,
      }),
    [],
  )

  const heartGeo = useMemo(() => new THREE.IcosahedronGeometry(0.55, 1), [])
  const heartWireGeo = useMemo(() => new THREE.IcosahedronGeometry(0.62, 1), [])

  useEffect(() => {
    const m = fragments.current
    if (!m) return
    const dummy = new THREE.Object3D()
    const quat = new THREE.Quaternion()
    for (let i = 0; i < layout.fragmentCount; i++) {
      quat.fromArray(layout.fragmentQuats, i * 4)
      dummy.quaternion.copy(quat)
      dummy.position.fromArray(layout.fragmentCentroids, i * 3)
      const s = layout.fragmentScales[i]
      dummy.scale.set(s, s, s * 0.22)
      dummy.updateMatrix()
      m.setMatrixAt(i, dummy.matrix)
      m.setColorAt(i, new THREE.Color().fromArray(layout.fragmentColors, i * 3))
    }
    m.instanceMatrix.needsUpdate = true
    if (m.instanceColor) m.instanceColor.needsUpdate = true
  }, [layout])

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      mouseInfluence.current.x = (e.clientX / window.innerWidth) * 2 - 1
      mouseInfluence.current.y = -(e.clientY / window.innerHeight) * 2 + 1
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => window.removeEventListener('pointermove', onMove)
  }, [])

  useFrame((_, delta) => {
    if (quality.reduced) return
    const g = group.current
    const f = fragments.current
    if (!g || !f) return

    time.current += delta
    const t = time.current
    const k = 1 - Math.exp(-delta * 3)
    spin.current += (coreScroll.rotationSpeed - spin.current) * k
    compress.current += (coreScroll.compress - compress.current) * k
    expand.current += (coreScroll.expand - expand.current) * k
    offset.current += (coreScroll.fragmentOffset - offset.current) * k

    const rotX = mouseInfluence.current.y * 0.35
    g.rotation.y += delta * spin.current
    g.rotation.x += (rotX - g.rotation.x) * (1 - Math.exp(-delta * 2))

    const scale = 1 + expand.current * 0.16
    g.scale.set(
      (1 - compress.current * 0.16) * scale,
      (1 - compress.current * 0.44) * scale,
      (1 - compress.current * 0.16) * scale,
    )

    const heart = g.getObjectByName('heart') as THREE.Mesh | undefined
    const heartWire = g.getObjectByName('heartWire') as THREE.Mesh | undefined
    if (heart) {
      const pulse = 1 + Math.sin(t * 1.7) * 0.12
      heart.scale.setScalar(pulse)
      heart.rotation.y = t * 0.6
      heartMat.opacity = 0.7 + Math.sin(t * 1.7) * 0.25
    }
    if (heartWire) {
      heartWire.rotation.y = -t * 0.4
      heartWire.rotation.z = Math.sin(t * 0.5) * 0.3
    }

    const c = compress.current
    const o = offset.current
    const centroidK = 1 - c * 0.2
    const dummy = new THREE.Object3D()
    const quat = new THREE.Quaternion()
    const axis = new THREE.Vector3()
    const centroid = new THREE.Vector3()
    const spinQ = new THREE.Quaternion()
    for (let i = 0; i < layout.fragmentCount; i++) {
      quat.fromArray(layout.fragmentQuats, i * 4)
      axis.fromArray(layout.fragmentNormals, i * 3)
      spinQ.setFromAxisAngle(axis, delta * 0.12)
      quat.multiply(spinQ)
      dummy.quaternion.copy(quat)
      centroid.fromArray(layout.fragmentCentroids, i * 3).multiplyScalar(centroidK)
      const spread = 0.55 + (i % 7) * 0.12
      dummy.position.set(
        centroid.x + axis.x * o * 2.6 * spread,
        centroid.y + axis.y * o * 2.6 * spread,
        centroid.z + axis.z * o * 2.6 * spread,
      )
      const s = layout.fragmentScales[i]
      dummy.scale.set(s, s, s * 0.22)
      dummy.updateMatrix()
      f.setMatrixAt(i, dummy.matrix)
    }
    f.instanceMatrix.needsUpdate = true
    f.visible = o < 0.985
  })

  useEffect(() => {
    return () => {
      nodeGeo.dispose()
      edgeGeo.dispose()
      fragTri.dispose()
      heartGeo.dispose()
      heartWireGeo.dispose()
      nodeMat.dispose()
      edgeMat.dispose()
      fragMat.dispose()
      heartMat.dispose()
      heartWireMat.dispose()
    }
  }, [nodeGeo, edgeGeo, fragTri, heartGeo, heartWireGeo, nodeMat, edgeMat, fragMat, heartMat, heartWireMat])

  return (
    <group ref={group}>
      <points geometry={nodeGeo} material={nodeMat} frustumCulled={false} />
      <lineSegments geometry={edgeGeo} material={edgeMat} frustumCulled={false} />
      <mesh name="heart" geometry={heartGeo} material={heartMat} frustumCulled={false} />
      <mesh name="heartWire" geometry={heartWireGeo} material={heartWireMat} frustumCulled={false} />
      <instancedMesh
        ref={fragments}
        args={[fragTri, fragMat, layout.fragmentCount]}
        frustumCulled={false}
      />
    </group>
  )
}