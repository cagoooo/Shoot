/**
 * 桌機第一人稱：用滑鼠點一下畫面就鎖定游標（Pointer Lock），
 * 鎖定後滑鼠移動直接轉視角（Babylon 相機在 engine.isPointerLock 時會讀 movementX/Y）。
 * 按 Esc 由瀏覽器解除鎖定。只回應 pointerType 為 mouse 的點擊，觸控與手寫筆完全不受影響。
 * 解除綁定時若仍鎖定在這個畫面上，會一併釋放，讓設定視窗等介面可以點擊。
 */
export function bindPointerLock(
  canvas: HTMLCanvasElement,
  doc: Document = document,
): () => void {
  const handlePointerDown = (event: Event) => {
    if ((event as PointerEvent).pointerType !== 'mouse') return
    if (doc.pointerLockElement === canvas) return
    try {
      const result = canvas.requestPointerLock?.() as Promise<void> | undefined
      // 剛按 Esc 離開後立刻再鎖定可能被瀏覽器拒絕，忽略即可，下一次點擊會成功。
      result?.catch?.(() => undefined)
    } catch {
      // 不支援或被拒絕時維持原本的拖曳轉視角。
    }
  }

  canvas.addEventListener('pointerdown', handlePointerDown)
  return () => {
    canvas.removeEventListener('pointerdown', handlePointerDown)
    if (doc.pointerLockElement === canvas) doc.exitPointerLock?.()
  }
}
