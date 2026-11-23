import { useRef } from 'react'
import {
  createEmptyInput,
  type InputSnapshot,
  type InputSourceState,
} from '../../input/actions'
import { calculateStickVector } from '../../input/PointerTouchSource'

interface TouchControlsProps {
  onInputChange: (state: InputSnapshot) => void
  leftHanded?: boolean
}

export function TouchControls({
  onInputChange,
  leftHanded = false,
}: TouchControlsProps) {
  const state = useRef(createEmptyInput())
  const stickStart = useRef<{ pointerId: number; x: number; y: number } | null>(
    null,
  )
  const lookStart = useRef<{ pointerId: number; x: number; y: number } | null>(
    null,
  )

  const emit = (patch: InputSourceState) => {
    state.current = { ...state.current, ...patch }
    onInputChange({ ...state.current })
  }

  const releaseStick = () => {
    stickStart.current = null
    emit({ moveX: 0, moveY: 0 })
  }

  const releaseLook = () => {
    lookStart.current = null
    emit({ lookX: 0, lookY: 0 })
  }

  // 按住型按鈕：捕捉指標，手指滑出按鈕外也能收到放開；捕捉被奪走時一律視為放開。
  const holdProps = (action: 'primaryUse' | 'interact') => ({
    onPointerDown: (event: React.PointerEvent<HTMLButtonElement>) => {
      event.currentTarget.setPointerCapture?.(event.pointerId)
      emit({ [action]: true })
    },
    onPointerUp: () => emit({ [action]: false }),
    onPointerCancel: () => emit({ [action]: false }),
    onLostPointerCapture: () => emit({ [action]: false }),
  })

  return (
    <div
      className={leftHanded ? 'touch-controls touch-left-handed' : 'touch-controls'}
      aria-label="觸控操作"
    >
      <div
        className="touch-stick"
        data-testid="move-stick"
        aria-label="移動搖桿"
        onPointerDown={(event) => {
          event.currentTarget.setPointerCapture?.(event.pointerId)
          stickStart.current = {
            pointerId: event.pointerId,
            x: event.clientX,
            y: event.clientY,
          }
        }}
        onPointerMove={(event) => {
          const start = stickStart.current
          if (!start || start.pointerId !== event.pointerId) return
          const vector = calculateStickVector(
            start.x,
            start.y,
            event.clientX,
            event.clientY,
            52,
          )
          emit({ moveX: vector.x, moveY: vector.y })
        }}
        onPointerUp={releaseStick}
        onPointerCancel={releaseStick}
      >
        <span aria-hidden="true">●</span>
      </div>

      <div
        className="touch-look-pad"
        data-testid="look-pad"
        aria-label="轉向與視角控制"
        onPointerDown={(event) => {
          event.currentTarget.setPointerCapture?.(event.pointerId)
          lookStart.current = { pointerId: event.pointerId, x: event.clientX, y: event.clientY }
        }}
        onPointerMove={(event) => {
          const start = lookStart.current
          if (!start || start.pointerId !== event.pointerId) return
          const vector = calculateStickVector(start.x, start.y, event.clientX, event.clientY, 52)
          emit({ lookX: vector.x, lookY: vector.y })
        }}
        onPointerUp={releaseLook}
        onPointerCancel={releaseLook}
      >
        <span aria-hidden="true">視角</span>
        <small>拖曳轉向</small>
      </div>

      <div className="touch-actions">
        <button
          type="button"
          data-testid="primary-use"
          aria-label="使用能量工具"
          {...holdProps('primaryUse')}
        >
          使用工具
        </button>
        <button
          type="button"
          aria-label="與任務物件互動"
          {...holdProps('interact')}
        >
          互動
        </button>
      </div>
    </div>
  )
}
