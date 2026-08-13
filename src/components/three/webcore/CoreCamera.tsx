import { useEffect, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { coreScroll } from '@/lib/anim/web-core-scroll'
import type { SceneQuality } from '@/lib/scene-quality'

export function CoreCamera({ quality }: { quality: SceneQuality }) {
  const { camera } = useThree()
  const mouse = useRef({ x: 0, y: 0 })
  const smooth = useRef({ x: 0, y: 0 })
  const z = useRef(12)
  const time = useRef(0)

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      mouse.current.x = (e.clientX / window.innerWidth) * 2 - 1
      mouse.current.y = -(e.clientY / window.innerHeight) * 2 + 1
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => window.removeEventListener('pointermove', onMove)
  }, [])

  useFrame((_, delta) => {
    if (quality.reduced) {
      camera.position.set(0, 0, 12)
      camera.lookAt(0, 0, 0)
      return
    }

    time.current += delta
    const t = time.current
    const k = 1 - Math.exp(-delta * 2.4)
    const kz = 1 - Math.exp(-delta * 4)
    smooth.current.x += (mouse.current.x - smooth.current.x) * k
    smooth.current.y += (mouse.current.y - smooth.current.y) * k
    z.current += (coreScroll.cameraZ - z.current) * kz

    camera.position.x = smooth.current.x * 0.5 + Math.sin(t * 0.05) * 0.3
    camera.position.y = smooth.current.y * 0.25 + Math.cos(t * 0.04) * 0.2
    camera.position.z = z.current
    camera.lookAt(smooth.current.x * 0.8, smooth.current.y * 0.4, 0)
  })

  return null
}