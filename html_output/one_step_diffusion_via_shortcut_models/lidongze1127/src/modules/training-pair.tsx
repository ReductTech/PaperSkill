import { useRef, useState, type PointerEvent } from 'react'
import { Canvas, C, arrow, dot, drawPencil, label, line } from './kit'

const left = 135
const right = 915
const trackY = 145

export function TrainingPair() {
  const [time, setTime] = useState(0.5)
  const pointer = useRef<number | null>(null)
  const position = -2 + 6 * time
  const progressX = left + (right - left) * time

  function place(event: PointerEvent<HTMLCanvasElement>) {
    const bounds = event.currentTarget.getBoundingClientRect()
    const canvasX = 1080 * (event.clientX - bounds.left) / bounds.width
    setTime(Math.round(Math.max(0, Math.min(1, (canvasX - left) / (right - left))) * 100) / 100)
  }

  function moveBy(delta: number) {
    setTime(value => Math.round(Math.min(1, Math.max(0, value + delta)) * 100) / 100)
  }

  function release(event: PointerEvent<HTMLCanvasElement>) {
    if (event.pointerId !== pointer.current) return
    pointer.current = null
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId)
    }
  }

  return (
    <div>
      <Canvas
        label="对固定噪声和数据配对进行线性插值，拖动铅笔调整插值时间"
        style={{ touchAction: 'none', cursor: 'ew-resize' }}
        onPointerDown={event => {
          if (pointer.current !== null || event.button !== 0) return
          pointer.current = event.pointerId
          event.currentTarget.setPointerCapture(event.pointerId)
          place(event)
        }}
        onPointerMove={event => {
          if (event.pointerId === pointer.current) place(event)
        }}
        onPointerUp={release}
        onPointerCancel={release}
        draw={ctx => {
          ctx.fillStyle = 'rgba(184,201,167,.22)'
          ctx.fillRect(74, 100, 920, 95)
          line(ctx, left, trackY, right, trackY, C.border, 5)
          line(ctx, left, trackY, progressX, trackY, C.blue, 5)
          for (let index = 0; index <= 10; index++) {
            const x = left + index * (right - left) / 10
            line(ctx, x, 162, x, 171, C.dark)
          }
          dot(ctx, left, trackY, 8, C.blue)
          dot(ctx, right, trackY, 8, C.green)
          label(ctx, '噪声端', left - 34, 224, C.blue)
          label(ctx, '数据端', right - 34, 224, C.green)
          const arrowX = Math.min(progressX, 922)
          arrow(ctx, arrowX, 82, arrowX + 98, 82, C.purple, 3)
          dot(ctx, progressX, trackY, 9, C.orange)
          drawPencil(ctx, progressX, trackY, -Math.PI / 4, 0.9, C.orange)
        }}
      />
      <div className="chip-row">
        <button type="button" className="chip" disabled={time === 0} onClick={() => moveBy(-0.05)}>
          向噪声端
        </button>
        <button type="button" className="chip" disabled={time === 1} onClick={() => moveBy(0.05)}>
          向数据端
        </button>
      </div>
      <p className={time === 1 ? 'feedback good' : 'feedback'} role="status">
        t = {time.toFixed(2)}，xₜ = {position.toFixed(2)}。{time === 0 ? '回到噪声起点。' : time === 1 ? '到达这对样本的数据端。' : '铅笔现在位于两个端点之间。'}这对样本的经验速度 x₁−x₀ 始终为 6。
      </p>
    </div>
  )
}
