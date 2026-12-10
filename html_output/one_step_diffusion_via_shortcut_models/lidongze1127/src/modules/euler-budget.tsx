import { useState } from 'react'
import { Canvas, C, dot, drawPencil, label, line, path } from './kit'

export function EulerBudget() {
  const [steps, setSteps] = useState(8)
  const error = 1 / steps
  const color = steps <= 2 ? C.red : C.blue

  return (
    <div>
      <Canvas
        label="随采样步数变化的离散轨迹与纵向误差尺"
        draw={ctx => {
          const point = (time: number, y: number): [number, number] =>
            [96 + time * 626, 221 - y * 151]
          const discrete = Array.from({ length: steps + 1 }, (_, i) =>
            point(i / steps, i * (i - 1) / steps ** 2))
          const endpoint = discrete[discrete.length - 1]
          ctx.fillStyle = 'rgba(184,201,167,.22)'
          ctx.fillRect(58, 49, 715, 197)
          line(ctx, 96, 221, 722, 221, C.border)
          path(ctx, Array.from({ length: 41 }, (_, i) => point(i / 40, (i / 40) ** 2)), C.dark, 3)
          path(ctx, discrete, color, 4)
          for (const [x, y] of discrete) dot(ctx, x, y, 4, color)
          dot(ctx, ...point(1, 1), 7, C.green)
          drawPencil(ctx, ...endpoint, -Math.PI / 4, 0.68, color)
          label(ctx, '欧拉轨迹', 68, 35, color)
          label(ctx, '端点误差', 850, 35, C.text)
          line(ctx, 909, 70, 909, 221, C.border, 5)
          for (let i = 0; i <= 4; i++) {
            const y = 70 + i * 151 / 4
            line(ctx, 895, y, 923, y, C.border, 2)
          }
          line(ctx, 909, 70, 909, 70 + error * 151, color, 5)
          dot(ctx, 909, 70 + error * 151, 7, color)
        }}
      />
      <label className="ctrl">
        <span>采样步数</span>
        <input
          type="range"
          min={1}
          max={16}
          step={1}
          value={steps}
          onChange={event => setSteps(Number(event.target.value))}
          onKeyDown={event => event.stopPropagation()}
        />
        <strong>{steps} 步</strong>
      </label>
      <p className={steps <= 2 ? 'feedback bad' : 'feedback'} role="status">
        {steps} 次评估，每步跨度为 1/{steps}。这个解析例子的纵向端点误差是 {error.toFixed(3)}。
      </p>
    </div>
  )
}
