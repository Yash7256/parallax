import { useEffect, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { heroScroll } from '@/lib/anim/hero-scroll'
import type { SceneQuality } from '@/lib/scene-quality'

export function CameraRig({ quality }: { quality: SceneQuality }) {
  const { camera } = useThree()
  const mouse = useRef({ x: 0, y: 0 })
  const smooth = useRef({ x: 0, y: 0 })
  const time = useRef(0)
  const z = useRef(9)
  const tilt = useRef(0)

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
      camera.position.set(0, 0, 9)
      camera.lookAt(0, 0, 0)
      return
    }

    time.current += delta
    const t = time.current
    const k = 1 - Math.exp(-delta * 2.2)
    const kz = 1 - Math.exp(-delta * 4)
    smooth.current.x += (mouse.current.x - smooth.current.x) * k
    smooth.current.y += (mouse.current.y - smooth.current.y) * k
    z.current += (heroScroll.cameraZ - z.current) * kz
    tilt.current += (heroScroll.cameraTilt - tilt.current) * kz

    camera.position.x = smooth.current.x * 0.55 + Math.sin(t * 0.06) * 0.4
    camera.position.y =
      smooth.current.y * 0.4 + Math.cos(t * 0.045) * 0.3 + tilt.current * 2.6
    camera.position.z = z.current + Math.sin(t * 0.03) * 0.3
    camera.lookAt(0, -tilt.current * 2.5, -6)
  })

  return null
}