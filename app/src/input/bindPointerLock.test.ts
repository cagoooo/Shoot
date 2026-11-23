import { describe, expect, it, vi } from 'vitest'
import { bindPointerLock } from './bindPointerLock'

function pointerDown(pointerType: string) {
  const event = new Event('pointerdown')
  Object.defineProperty(event, 'pointerType', { value: pointerType })
  return event
}

describe('bindPointerLock', () => {
  it('滑鼠點擊畫面時要求鎖定，觸控與手寫筆不鎖定', () => {
    const canvas = document.createElement('canvas')
    const lock = vi.fn()
    canvas.requestPointerLock = lock as unknown as () => Promise<void>
    const cleanup = bindPointerLock(canvas)

    canvas.dispatchEvent(pointerDown('touch'))
    canvas.dispatchEvent(pointerDown('pen'))
    expect(lock).not.toHaveBeenCalled()

    canvas.dispatchEvent(pointerDown('mouse'))
    expect(lock).toHaveBeenCalledOnce()

    cleanup()
    canvas.dispatchEvent(pointerDown('mouse'))
    expect(lock).toHaveBeenCalledOnce()
  })

  it('解除綁定時釋放仍鎖定的游標', () => {
    const canvas = document.createElement('canvas')
    const exit = vi.fn()
    const fakeDoc = {
      pointerLockElement: canvas,
      exitPointerLock: exit,
    } as unknown as Document
    bindPointerLock(canvas, fakeDoc)()
    expect(exit).toHaveBeenCalledOnce()
  })
})
