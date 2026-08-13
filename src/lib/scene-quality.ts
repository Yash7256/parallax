export type SceneQuality = {
  low: boolean
  reduced: boolean
  dpr: [number, number]
  nodeCount: number
  particleCount: number
  edgeDistance: number
  buildingCount: number
  farWindowCount: number
  nearWindowCount: number
  edgeCap: number
  coreNodeDetail: 2 | 3
  coreFragmentDetail: 1 | 2
  coreParticleCount: number
}

export function detectQuality(): SceneQuality {
  const fine = window.matchMedia('(pointer: fine)').matches
  const small = window.innerWidth < 768
  const low = !fine || small
  return {
    low,
    reduced: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    dpr: low ? [1, 1.5] : [1, 1.75],
    nodeCount: low ? 60 : 140,
    particleCount: low ? 240 : 900,
    edgeDistance: low ? 3.4 : 2.4,
    buildingCount: low ? 48 : 104,
    farWindowCount: low ? 180 : 420,
    nearWindowCount: low ? 220 : 500,
    edgeCap: low ? 32 : 90,
    coreNodeDetail: low ? 2 : 3,
    coreFragmentDetail: low ? 1 : 2,
    coreParticleCount: low ? 220 : 500,
  }
}