import {
  createEmptyInput,
  type InputSnapshot,
  type InputSourceState,
} from './actions'

const numericActions = ['moveX', 'moveY', 'lookX', 'lookY'] as const
const booleanActions = [
  'primaryUse',
  'secondaryUse',
  'interact',
  'switchNext',
  'pause',
] as const

const clampAxis = (value: number) => Math.max(-1, Math.min(1, value))

export class InputManager {
  private readonly sources = new Map<string, InputSourceState>()

  // 「按下」鎖存：輸入事件當下就記起來，遊戲迴圈消耗後才清除，
  // 避免按下與放開落在同一幀之間（低 FPS 時）的短點擊被輪詢漏掉。
  private readonly pendingPresses = new Set<string>()

  updateSource(id: string, state: InputSourceState): void {
    const previous = this.sources.get(id)
    for (const action of booleanActions) {
      if (state[action] === true && previous?.[action] !== true) {
        this.pendingPresses.add(action)
      }
    }
    this.sources.set(id, { ...previous, ...state })
  }

  /** 取走並清除某個按鍵自上次以來是否曾被按下（含已放開的短點擊）。 */
  consumePress(action: (typeof booleanActions)[number]): boolean {
    return this.pendingPresses.delete(action)
  }

  removeSource(id: string): void {
    this.sources.delete(id)
  }

  reset(): void {
    this.sources.clear()
    this.pendingPresses.clear()
  }

  snapshot(): InputSnapshot {
    const result = createEmptyInput()

    for (const action of numericActions) {
      result[action] = clampAxis(
        [...this.sources.values()].reduce(
          (sum, source) => sum + (source[action] ?? 0),
          0,
        ),
      )
    }

    for (const action of booleanActions) {
      result[action] = [...this.sources.values()].some(
        (source) => source[action] === true,
      )
    }

    return result
  }
}
