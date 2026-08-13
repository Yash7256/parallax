import * as THREE from 'three'
import { mulberry32 } from './city-layout'

export type WebCoreLayout = {
  nodeCount: number
  nodes: Float32Array
  nodeColors: Float32Array
  edgeCount: number
  edges: Float32Array
  edgeColors: Float32Array
  fragmentCount: number
  fragmentCentroids: Float32Array
  fragmentNormals: Float32Array
  fragmentQuats: Float32Array
  fragmentScales: Float32Array
  fragmentColors: Float32Array
}

const CRIMSON = new THREE.Color('#E21D2F')
const ELECTRIC = new THREE.Color('#1687FF')
const NEUTRAL = new THREE.Color('#8A8F99')

export function buildWebCoreLayout(
  nodeDetail: 2 | 3,
  fragmentDetail: 1 | 2,
): WebCoreLayout {
  const rnd = mulberry32(20260814)
  const tmp = new THREE.Color()

  const nodeGeo = new THREE.IcosahedronGeometry(2.4, nodeDetail)
  const nodePos = nodeGeo.attributes.position.array as Float32Array
  const nodeCount = nodePos.length / 3
  const nodes = new Float32Array(nodePos)
  const nodeColors = new Float32Array(nodeCount * 3)
  for (let i = 0; i < nodeCount; i++) {
    const y = nodes[i * 3 + 1]
    const mix = Math.max(0, Math.min(1, (y + 2.4) / 4.8))
    if (Math.random() < 0.18) {
      tmp.copy(NEUTRAL).multiplyScalar(0.5 + Math.random() * 0.5)
    } else {
      tmp.lerpColors(CRIMSON, ELECTRIC, mix).multiplyScalar(0.6 + Math.random() * 0.4)
    }
    nodeColors.set([tmp.r, tmp.g, tmp.b], i * 3)
  }

  const index = nodeGeo.index
  const edgeSet = new Set<number>()
  const edgePairs: [number, number][] = []
  if (index) {
    const arr = index.array
    for (let i = 0; i < arr.length; i += 3) {
      const tri = [arr[i], arr[i + 1], arr[i + 2]]
      for (let k = 0; k < 3; k++) {
        const a = tri[k]
        const b = tri[(k + 1) % 3]
        const key = a < b ? a * 100000 + b : b * 100000 + a
        if (!edgeSet.has(key)) {
          edgeSet.add(key)
          edgePairs.push([a, b])
        }
      }
    }
  }
  nodeGeo.dispose()

  const edgeCount = edgePairs.length
  const edges = new Float32Array(edgeCount * 6)
  const edgeColors = new Float32Array(edgeCount * 6)
  edgePairs.forEach(([a, b], k) => {
    edges.set(nodes.subarray(a * 3, a * 3 + 3), k * 6)
    edges.set(nodes.subarray(b * 3, b * 3 + 3), k * 6 + 3)
    const ya = nodes[a * 3 + 1]
    const yb = nodes[b * 3 + 1]
    const y = (ya + yb) / 2
    const mix = Math.max(0, Math.min(1, (y + 2.4) / 4.8))
    tmp.lerpColors(CRIMSON, ELECTRIC, mix).multiplyScalar(0.3 + Math.random() * 0.3)
    edgeColors.set([tmp.r, tmp.g, tmp.b], k * 6)
    edgeColors.set([tmp.r, tmp.g, tmp.b], k * 6 + 3)
  })

  const fragGeo = new THREE.IcosahedronGeometry(2.4, fragmentDetail)
  const fPos = fragGeo.attributes.position.array as Float32Array
  const fIndex = fragGeo.index
  const fragCount = fIndex ? fIndex.array.length / 3 : 0
  const fragmentCentroids = new Float32Array(fragCount * 3)
  const fragmentNormals = new Float32Array(fragCount * 3)
  const fragmentQuats = new Float32Array(fragCount * 4)
  const fragmentScales = new Float32Array(fragCount)
  const fragmentColors = new Float32Array(fragCount * 3)
  const va = new THREE.Vector3()
  const vb = new THREE.Vector3()
  const vc = new THREE.Vector3()
  const normal = new THREE.Vector3()
  const edge1 = new THREE.Vector3()
  const edge2 = new THREE.Vector3()
  const quat = new THREE.Quaternion()
  const zAxis = new THREE.Vector3(0, 0, 1)
  const spin = new THREE.Quaternion()
  const col = new THREE.Color()
  if (fIndex) {
    const arr = fIndex.array
    for (let i = 0; i < fragCount; i++) {
      const a = arr[i * 3]
      const b = arr[i * 3 + 1]
      const c = arr[i * 3 + 2]
      va.fromArray(fPos, a * 3)
      vb.fromArray(fPos, b * 3)
      vc.fromArray(fPos, c * 3)
      const centroid = va.clone().add(vb).add(vc).multiplyScalar(1 / 3)
      edge1.subVectors(vb, va)
      edge2.subVectors(vc, va)
      normal.crossVectors(edge1, edge2).normalize()
      const side = (va.distanceTo(vb) + vb.distanceTo(vc) + vc.distanceTo(va)) / 3
      quat.setFromUnitVectors(zAxis, normal)
      spin.setFromAxisAngle(normal, rnd() * Math.PI * 2)
      quat.multiply(spin)
      fragmentCentroids.set([centroid.x, centroid.y, centroid.z], i * 3)
      fragmentNormals.set([normal.x, normal.y, normal.z], i * 3)
      fragmentQuats.set([quat.x, quat.y, quat.z, quat.w], i * 4)
      fragmentScales[i] = side
      const roll = rnd()
      if (roll < 0.14) col.copy(CRIMSON).multiplyScalar(0.5 + rnd() * 0.3)
      else if (roll < 0.26) col.copy(ELECTRIC).multiplyScalar(0.5 + rnd() * 0.3)
      else col.setRGB(0.08 + rnd() * 0.1, 0.1 + rnd() * 0.12, 0.13 + rnd() * 0.14)
      fragmentColors.set([col.r, col.g, col.b], i * 3)
    }
  }
  fragGeo.dispose()

  return {
    nodeCount,
    nodes,
    nodeColors,
    edgeCount,
    edges,
    edgeColors,
    fragmentCount: fragCount,
    fragmentCentroids,
    fragmentNormals,
    fragmentQuats,
    fragmentScales,
    fragmentColors,
  }
}