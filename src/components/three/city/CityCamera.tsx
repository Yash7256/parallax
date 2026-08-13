import { useEffect, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { cityScroll } from '@/lib/anim/city-scroll'
import type { SceneQuality } from '@/lib/scene-quality'

export function CityCamera({ quality }: { quality: SceneQuality }) {
  const { camera } = useThree()
  const mouse = useRef({ x: 0, y: 0 })
  const smooth = useRef({ x: 0, y: 0 })
  const z = useRef(14)
  const y = useRef(0.5)
  const tilt = useRef(0)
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
      camera.position.set(0, 0.5, 14)
      camera.lookAt(0, -1.2, -30)
      return
    }

    time.current += delta
    const t = time.current
    const k = 1 - Math.exp(-delta * 2)
    const kz = 1 - Math.exp(-delta * 4)
    smooth.current.x += (mouse.current.x - smooth.current.x) * k
    smooth.current.y += (mouse.current.y - smooth.current.y) * k
    z.current += (cityScroll.cameraZ - z.current) * kz
    y.current += (cityScroll.cameraY - y.current) * kz
    tilt.current += (cityScroll.cameraTilt - tilt.current) * kz

    camera.position.x = smooth.current.x * 0.5 + Math.sin(t * 0.04) * 0.3
    camera.position.y = y.current + smooth.current.y * 0.25 + Math.sin(t * 0.05) * 0.2
    camera.position.z = z.current
    camera.lookAt(
      smooth.current.x * 1.4,
      y.current - 1.4 - tilt.current * 4.5,
      z.current - 34,
    )
  })

  return null
}