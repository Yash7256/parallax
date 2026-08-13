import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { heroScroll } from '@/lib/anim/hero-scroll'
import type { SceneQuality } from '@/lib/scene-quality'

const CRIMSON = new THREE.Color('#E21D2F')
const ELECTRIC = new THREE.Color('#1687FF')
const NEUTRAL = new THREE.Color('#8A8F99')

type Network = {
  count: number
  nodePositions: Float32Array
  directions: Float32Array
  nodeColors: Float32Array
  edgePositions: Float32Array
  edgeColors: Float32Array
}

function buildNetwork(quality: SceneQuality): Network {
  const count = quality.nodeCount
  const nodes: THREE.Vector3[] = []

  for (let i = 0; i < count; i++) {
    const r = 1.8 + Math.random() * 5.4
    const theta = Math.random() * Math.PI * 2
    const phi = Math.acos(2 * Math.random() - 1)
    const x = r * Math.sin(phi) * Math.cos(theta)
    const y = r * Math.sin(phi) * Math.sin(theta) * 0.7
    const z = r * Math.cos(phi) * 0.6
    if (Math.random() < 0.35) {
      nodes.push(new THREE.Vector3(x, y * 0.25, z * 0.35))
    } else {
      nodes.push(new THREE.Vector3(x, y, z))
    }
  }

  const nodePositions = new Float32Array(count * 3)
  const directions = new Float32Array(count * 3)
  const nodeColors = new Float32Array(count * 3)
  const tmp = new THREE.Color()
  for (let i = 0; i < count; i++) {
    const n = nodes[i]
    nodePositions.set([n.x, n.y, n.z], i * 3)
    const len = n.length()
    const spread = 0.7 + Math.random() * 0.7
    if (len > 0.001) {
      directions.set([(n.x / len) * spread, (n.y / len) * spread, (n.z / len) * spread], i * 3)
    }
    const mix = Math.max(0, Math.min(1, (n.x + 1) / 2))
    if (Math.random() < 0.12) {
      tmp.copy(NEUTRAL).multiplyScalar(0.6 + Math.random() * 0.4)
    } else {
      tmp.lerpColors(CRIMSON, ELECTRIC, mix).multiplyScalar(0.55 + Math.random() * 0.45)
    }
    nodeColors.set([tmp.r, tmp.g, tmp.b], i * 3)
  }

  const edgePositions: number[] = []
  const edgeColors: number[] = []
  const threshold = quality.edgeDistance
  for (let i = 0; i < count; i++) {
    for (let j = i + 1; j < count; j++) {
      if (nodes[i].distanceTo(nodes[j]) > threshold) continue
      const c = 0.35 + Math.random() * 0.3
      edgePositions.push(nodes[i].x, nodes[i].y, nodes[i].z, nodes[j].x, nodes[j].y, nodes[j].z)
      edgeColors.push(
        nodeColors[i * 3] * c,
        nodeColors[i * 3 + 1] * c,
        nodeColors[i * 3 + 2] * c,
        nodeColors[j * 3] * c,
        nodeColors[j * 3 + 1] * c,
        nodeColors[j * 3 + 2] * c,
      )
    }
  }

  return {
    count,
    nodePositions,
    directions,
    nodeColors,
    edgePositions: new Float32Array(edgePositions),
    edgeColors: new Float32Array(edgeColors),
  }
}

export function WebField({ quality }: { quality: SceneQuality }) {
  const group = useRef<THREE.Group>(null)
  const mesh = useRef<THREE.InstancedMesh>(null)
  const time = useRef(0)
  const spin = useRef(0.02)
  const disp = useRef(0)
  const fade = useRef(0)

  const network = useMemo(() => buildNetwork(quality), [quality])

  const nodeGeometry = useMemo(() => new THREE.IcosahedronGeometry(0.055, 0), [])
  const nodeMaterial = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        transparent: true,
        opacity: 0.9,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    [],
  )
  const edgeGeometry = useMemo(() => {
    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.BufferAttribute(network.edgePositions, 3))
    geo.setAttribute('color', new THREE.BufferAttribute(network.edgeColors, 3))
    return geo
  }, [network])
  const edgeMaterial = useMemo(
    () =>
      new THREE.LineBasicMaterial({
        vertexColors: true,
        transparent: true,
        opacity: 0.26,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    [],
  )

  useLayoutEffect(() => {
    const m = mesh.current
    if (!m) return
    const dummy = new THREE.Object3D()
    const color = new THREE.Color()
    for (let i = 0; i < network.count; i++) {
      dummy.position.set(
        network.nodePositions[i * 3],
        network.nodePositions[i * 3 + 1],
        network.nodePositions[i * 3 + 2],
      )
      dummy.updateMatrix()
      m.setMatrixAt(i, dummy.matrix)
      color.fromArray(network.nodeColors, i * 3)
      m.setColorAt(i, color)
    }
    m.instanceMatrix.needsUpdate = true
    if (m.instanceColor) m.instanceColor.needsUpdate = true
  }, [network])

  useEffect(() => {
    return () => {
      nodeGeometry.dispose()
      nodeMaterial.dispose()
      edgeGeometry.dispose()
      edgeMaterial.dispose()
    }
  }, [nodeGeometry, nodeMaterial, edgeGeometry, edgeMaterial])

  useFrame((_, delta) => {
    if (quality.reduced) return
    const g = group.current
    const m = mesh.current
    if (!g || !m) return

    time.current += delta
    const k = 1 - Math.exp(-delta * 3)
    spin.current += (heroScroll.networkSpin - spin.current) * k
    disp.current += (heroScroll.disperse - disp.current) * k
    fade.current += (heroScroll.edgeFade - fade.current) * k

    g.rotation.y += delta * spin.current
    g.scale.setScalar(1 + Math.sin(time.current * 0.35) * 0.015)
    edgeMaterial.opacity = 0.26 * (1 - fade.current)

    if (disp.current > 0.002) {
      const d = disp.current
      const dummy = new THREE.Object3D()
      for (let i = 0; i < network.count; i++) {
        dummy.position.set(
          network.nodePositions[i * 3] + network.directions[i * 3] * d * 9,
          network.nodePositions[i * 3 + 1] + network.directions[i * 3 + 1] * d * 9,
          network.nodePositions[i * 3 + 2] + network.directions[i * 3 + 2] * d * 9,
        )
        dummy.scale.setScalar(1 + d * 1.2)
        dummy.updateMatrix()
        m.setMatrixAt(i, dummy.matrix)
      }
      m.instanceMatrix.needsUpdate = true
    }
  })

  return (
    <group ref={group}>
      <instancedMesh
        ref={mesh}
        args={[nodeGeometry, nodeMaterial, network.count]}
        frustumCulled={false}
      />
      <lineSegments geometry={edgeGeometry} material={edgeMaterial} frustumCulled={false} />
    </group>
  )
}