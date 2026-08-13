export type Building = { x: number; z: number; w: number; d: number; h: number }

export type CityLayout = {
  buildings: Building[]
  farWindows: Float32Array
  nearWindows: Float32Array
  towerTops: Float32Array
  edges: Float32Array
  edgeColors: Float32Array
}

export function mulberry32(seed: number): () => number {
  let a = seed >>> 0
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const CRIMSON = [0x2e, 0x1d, 0x2f]
const ELECTRIC = [0x16, 0x87, 0xff]

function windowColor(out: number[], rnd: () => number): void {
  const roll = rnd()
  if (roll < 0.09) out[0] = CRIMSON[0] / 255
  else if (roll < 0.18) out[0] = ELECTRIC[0] / 255
  else out[0] = 0.5 + rnd() * 0.4
  out[1] = out[0]
  out[2] = out[0]
}

export function buildCityLayout(
  buildingCount: number,
  farWindowCount: number,
  nearWindowCount: number,
  edgeCap: number,
): CityLayout {
  const rnd = mulberry32(20260814)
  const buildings: Building[] = []

  const makeBuilding = (x: number, z: number): Building => {
    const centerBias = Math.max(0, 7 - Math.abs(x) / 4)
    const h = 2.6 + rnd() * 8.5 + centerBias * 0.9
    const w = 0.9 + rnd() * 1.9
    return { x, z, w, h, d: 0.9 + rnd() * 1.6 }
  }

  for (let xi = 0; xi < 10 && buildings.length < buildingCount - 20; xi++) {
    const x = -27 + xi * 5.4 + (rnd() - 0.5) * 2.6
    for (let zi = 0; zi < 13 && buildings.length < buildingCount - 20; zi++) {
      const z = -8 - zi * 6.3 + (rnd() - 0.5) * 2.2
      if (Math.abs(x) < 2.6 && z > -42) continue
      if (rnd() < 0.74) continue
      buildings.push(makeBuilding(x, z))
    }
  }
  for (let i = 0; i < 20 && buildings.length < buildingCount; i++) {
    const x = -30 + rnd() * 60
    const z = -92 - rnd() * 34
    buildings.push(makeBuilding(x, z))
  }

  const towerTops = new Float32Array(buildings.length * 3)
  for (let i = 0; i < buildings.length; i++) {
    const b = buildings[i]
    towerTops.set([b.x, b.h + 0.6, b.z], i * 3)
  }

  const edgePairs: [number, number][] = []
  for (let i = 0; i < buildings.length && edgePairs.length < edgeCap; i++) {
    for (let j = i + 1; j < buildings.length; j++) {
      if (edgePairs.length >= edgeCap) break
      const a = buildings[i]
      const b = buildings[j]
      const dx = a.x - b.x
      const dz = a.z - b.z
      if (dx * dx + dz * dz < 16 * 16 && rnd() < 0.22) edgePairs.push([i, j])
    }
  }
  const edges = new Float32Array(edgePairs.length * 6)
  const edgeColors = new Float32Array(edgePairs.length * 6)
  const c = [0, 0, 0]
  edgePairs.forEach(([i, j], k) => {
    const a = towerTops
    const b = towerTops
    const mix = rnd() < 0.5 ? 1 : 0
    c[0] = mix ? CRIMSON[0] / 255 : ELECTRIC[0] / 255
    c[1] = mix ? CRIMSON[1] / 255 : ELECTRIC[1] / 255
    c[2] = mix ? CRIMSON[2] / 255 : ELECTRIC[2] / 255
    const dim = 0.35 + rnd() * 0.4
    edges.set([a[i * 3], a[i * 3 + 1], a[i * 3 + 2]], k * 6)
    edges.set([b[j * 3], b[j * 3 + 1], b[j * 3 + 2]], k * 6 + 3)
    edgeColors.set([c[0] * dim, c[1] * dim, c[2] * dim], k * 6)
    edgeColors.set([c[0] * dim, c[1] * dim, c[2] * dim], k * 6 + 3)
  })

  const near = new Float32Array(nearWindowCount * 6)
  const far = new Float32Array(farWindowCount * 6)
  const emitWindows = (out: Float32Array, minZ: number, maxZ: number, count: number) => {
    for (let i = 0; i < count; i++) {
      const b = buildings[Math.floor(rnd() * buildings.length)]
      let z = b.z + (rnd() - 0.5) * b.d
      if (z > maxZ || z < minZ) z = minZ + rnd() * (maxZ - minZ)
      const side = rnd() < 0.5 ? -1 : 1
      const x = b.x + side * (b.w / 2) * (0.55 + rnd() * 0.45)
      const y = 0.4 + rnd() * b.h * 0.85
      const c = [0, 0, 0]
      windowColor(c, rnd)
      out.set([x, y, z, c[0], c[1], c[2]], i * 6)
    }
  }
  emitWindows(far, -120, -38, farWindowCount)
  emitWindows(near, -38, -7, nearWindowCount)

  return { buildings, farWindows: far, nearWindows: near, towerTops, edges, edgeColors }
}