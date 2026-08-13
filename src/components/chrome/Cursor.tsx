import { useEffect } from 'react'
import { CursorController } from '@/lib/cursor'

export function Cursor() {
  useEffect(() => {
    const controller = new CursorController()
    controller.mount()
    return () => controller.destroy()
  }, [])

  return null
}