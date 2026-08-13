import { Canvas } from '@react-three/fiber'
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { detectQuality } from '@/lib/scene-quality'
import { endScroll } from '@/lib/anim/end-scroll'
import type { SceneQuality } from '@/lib/scene-quality'

const CRIMSON = new THREE.Color('#E21D2F')
const ELECTRIC = new THREE.Color('#1687FF')
const NEUTRAL = new THREE.Color('#8A8F99')

type Network = {
  count: number
  nodePositions: Float32Array
  nodeColors: Float32Array
  edgePositions: Float32Array
  edgeColors: Float32Array
}

function buildShell(quality: SceneQuality): Network {
  const count = quality.nodeCount
  const nodes: THREE.Vector3[] = []
  for (let i = 0; i < count; i++) {
    const r = 2.1 + Math.random() * 4.4
    const theta = Math.random() * Math.PI * 2
    const phi = Math.acos(2 * Math.random() - 1)
    const x = r * Math.sin(phi) * Math.cos(theta)
    const y = r * Math.sin(phi) * Math.sin(theta) * 0.65
    const z = r * Math.cos(phi) * 0.55
    if (Math.random() < 0.3) {
      nodes.push(new THREE.Vector3(x, y * 0.2, z * 0.3))
    } else {
      nodes.push(new THREE.Vector3(x, y, z))
    }
  }

  const nodePositions = new Float32Array(count * 3)
  const nodeColors = new Float32Array(count * 3)
  const tmp = new THREE.Color()
  for (let i = 0; i < count; i++) {
    const n = nodes[i]
    nodePositions.set([n.x, n.y, n.z], i * 3)
    const mix = Math.max(0, Math.min(1, (n.x + 1) / 2))
    if (Math.random() < 0.1) {
      tmp.copy(NEUTRAL).multiplyScalar(0.6 + Math.random() * 0.4)
    } else {
      tmp.lerpColors(CRIMSON, ELECTRIC, mix).multiplyScalar(0.45 + Math.random() * 0.5)
    }
    nodeColors.set([tmp.r, tmp.g, tmp.b], i * 3)
  }

  const edgePositions: number[] = []
  const edgeColors: number[] = []
  const threshold = quality.edgeDistance
  for (let i = 0; i < count; i++) {
    for (let j = i + 1; j < count; j++) {
      if (nodes[i].distanceTo(nodes[j]) > threshold) continue
      const c = 0.28 + Math.random() * 0.3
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
    nodeColors,
    edgePositions: new Float32Array(edgePositions),
    edgeColors: new Float32Array(edgeColors),
  }
}

function EndNetwork({ quality }: { quality: SceneQuality }) {
  const group = useRef<THREE.Group>(null)
  const mesh = useRef<THREE.InstancedMesh>(null)
  const time = useRef(0)
  const slow = useRef(0)
  const darken = useRef(0)

  const network = useMemo(() => buildShell(quality), [quality])

  const nodeGeometry = useMemo(() => new THREE.IcosahedronGeometry(0.05, 0), [])
  const nodeMaterial = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        transparent: true,
        opacity: 0.85,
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
        opacity: 0.22,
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
    if (!g) return
    time.current += delta
    const k = 1 - Math.exp(-delta * 3)
    slow.current += (endScroll.slow - slow.current) * k
    darken.current += (endScroll.darken - darken.current) * k

    g.rotation.y += delta * 0.028 * (1 - slow.current * 0.94)
    g.rotation.x = Math.sin(time.current * 0.06) * 0.06 * (1 - slow.current * 0.7)
    g.scale.setScalar(1 + Math.sin(time.current * 0.3) * 0.012)
    nodeMaterial.opacity = 0.85 * (1 - darken.current * 0.6)
    edgeMaterial.opacity = 0.22 * (1 - darken.current * 0.62)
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

function EndParticles({ quality }: { quality: SceneQuality }) {
  const points = useRef<THREE.Points>(null)
  const time = useRef(0)
  const slow = useRef(0)
  const darken = useRef(0)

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
          (Math.random() - 0.5) * 26,
          (Math.random() - 0.5) * 16,
          -8 + Math.random() * 14,
        ],
        i * 3,
      )
      const roll = Math.random()
      if (roll < 0.09) tmp.copy(red).multiplyScalar(0.7 + Math.random() * 0.3)
      else if (roll < 0.17) tmp.copy(blue).multiplyScalar(0.7 + Math.random() * 0.3)
      else tmp.copy(neutral).multiplyScalar(0.2 + Math.random() * 0.35)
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
        size: 0.04,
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
    slow.current += (endScroll.slow - slow.current) * k
    darken.current += (endScroll.darken - darken.current) * k

    const p = points.current
    p.rotation.y = time.current * 0.004 * (1 - slow.current * 0.9)
    p.position.y += delta * 0.014 * (1 - slow.current * 0.92)
    if (p.position.y > 8.4) p.position.y -= 16.8
    material.opacity = 0.5 * (1 - darken.current * 0.72)
  })

  return <points ref={points} geometry={geometry} material={material} frustumCulled={false} />
}

function LightRig() {
  const red = useRef<THREE.PointLight>(null)
  const blue = useRef<THREE.PointLight>(null)
  const dim = useRef(0)

  useFrame((_, delta) => {
    const k = 1 - Math.exp(-delta * 3)
    dim.current += (endScroll.dim - dim.current) * k
    if (red.current) red.current.intensity = 9 * (1 - dim.current * 0.8)
    if (blue.current) blue.current.intensity = 8 * (1 - dim.current * 0.78)
  })

  return (
    <>
      <ambientLight intensity={0.22} />
      <pointLight ref={red} position={[7, 2, 3]} color="#E21D2F" intensity={9} distance={26} />
      <pointLight ref={blue} position={[-7, -2, 3]} color="#1687FF" intensity={8} distance={26} />
    </>
  )
}

export function EndScene() {
  const wrapperRef = useRef<HTMLDivElement>(null)
  const [quality] = useState(detectQuality)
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
    <div ref={wrapperRef} aria-hidden className="absolute inset-0 z-0">
      <Canvas
        flat
        dpr={quality.dpr}
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: 'high-performance',
        }}
        camera={{ position: [0, 0, 9], fov: 45, near: 0.1, far: 60 }}
        frameloop={active ? 'always' : 'never'}
      >
        <fogExp2 attach="fog" args={['#050608', 0.05]} />
        <LightRig />
        <EndNetwork quality={quality} />
        <EndParticles quality={quality} />
      </Canvas>
    </div>
  )
}