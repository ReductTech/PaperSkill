import { useState } from 'react'
import { Canvas, C, arrow, dot, drawPencil, label, line } from './kit'

const choices = [
  { id: 'first', title: '配对甲', message: '配对甲在 t = 0.50 经过 (0, 0)，对应经验速度 (2, −2)。' },
  { id: 'second', title: '配对乙', message: '配对乙也在 t = 0.50 经过 (0, 0)，对应经验速度 (2, 2)。' },
  { id: 'mean', title: '条件平均', message: '两对样本在交点处等权，平方回归的最优预测为 (2, 0)。均值方向与两条配对线均不重合。' },
  { id: 'zero', title: '纯噪声时刻', message: '独立配对时，x₀ 无法区分等概率的目标 −1 和 +1。理想瞬时速度乘以一步跨度后，噪声被送到数据均值 0。' },
] as const

export function VelocityAmbiguity() {
  const [choice, setChoice] = useState<(typeof choices)[number]['id']>('first')

  return (
    <div>
      <Canvas
        label="同一中间状态对应不同训练速度，条件平均可能偏离两条路径"
        draw={ctx => {
          const centerX = 540
          const centerY = 145
          const xLeft = 230
          const xRight = 850
          ctx.fillStyle = 'rgba(184,201,167,.22)'
          ctx.fillRect(72, 48, 936, 197)

          if (choice === 'zero') {
            label(ctx, '两个数据端点', 84, 34)
            label(ctx, '均值落点', 505, 218, C.red)
            line(ctx, xLeft, centerY, xRight, centerY, C.dark, 3)
            dot(ctx, xLeft, centerY, 11, C.green)
            dot(ctx, xRight, centerY, 11, C.green)
            dot(ctx, centerX, centerY, 12, C.red)
            arrow(ctx, centerX, centerY - 52, centerX, centerY - 15, C.red, 3)
            return
          }

          const slope = 68
          line(ctx, xLeft, centerY - slope, xRight, centerY + slope, choice === 'first' ? C.blue : C.border, 3)
          line(ctx, xLeft, centerY + slope, xRight, centerY - slope, choice === 'second' ? C.blue : C.border, 3)
          for (const y of [centerY - slope, centerY + slope]) {
            dot(ctx, xLeft, y, 7, C.light)
            dot(ctx, xRight, y, 7, C.green)
          }

          const angle = choice === 'first' ? Math.atan(slope / (xRight - centerX))
            : choice === 'second' ? -Math.atan(slope / (xRight - centerX)) : 0
          const color = choice === 'mean' ? C.purple : C.blue
          arrow(ctx, centerX, centerY, centerX + 175, centerY + Math.tan(angle) * 175, color, 4)
          dot(ctx, centerX, centerY, 9, C.orange)
          drawPencil(ctx, centerX, centerY, angle, 0.75, color)
          label(ctx, '共同交点', 82, 34, C.text)
        }}
      />
      <div className="chip-row">
        {choices.map(item => (
          <button
            type="button"
            className={choice === item.id ? 'chip selected' : 'chip'}
            aria-pressed={choice === item.id}
            key={item.id}
            onClick={() => setChoice(item.id)}
          >
            {item.title}
          </button>
        ))}
      </div>
      <p className={choice === 'zero' ? 'feedback bad' : 'feedback'} role="status">
        {choices.find(item => item.id === choice)?.message}
      </p>
    </div>
  )
}
