import { useEffect, useRef, useState } from 'react'
import { Canvas, C, dot, drawPencil, label, line, path } from './kit'

function drawComparison(
  ctx: CanvasRenderingContext2D,
  left: number,
  steps: number,
  progress: number,
) {
  const originX = left + 54
  const endX = left + 442
  const bottom = 216
  const rise = 144
  const color = steps === 1 ? C.red : C.blue
  const point = (time: number, y: number): [number, number] =>
    [originX + (endX - originX) * time, bottom - rise * y]

  ctx.fillStyle = 'rgba(184,201,167,.22)'
  ctx.fillRect(left + 18, 43, 460, 198)
  line(ctx, originX, bottom, endX, bottom, C.border)
  path(ctx, Array.from({ length: 33 }, (_, i) => point(i / 32, (i / 32) ** 2)), C.dark, 3)

  const completeSteps = Math.floor(progress * steps)
  const discrete = Array.from({ length: completeSteps + 1 }, (_, i) =>
    point(i / steps, i * (i - 1) / steps ** 2))
  const current = discrete[discrete.length - 1]
  const elapsedFraction = progress - completeSteps / steps
  const tip = elapsedFraction > 0
    ? point(progress, completeSteps * (completeSteps - 1) / steps ** 2
      + 2 * completeSteps / steps * elapsedFraction)
    : current
  path(ctx, [...discrete, tip], color, 4)
  for (const [x, y] of discrete) dot(ctx, x, y, 4, color)
  dot(ctx, endX, bottom - rise, 7, C.green)
  if (progress === 1) {
    ctx.setLineDash([5, 4])
    line(ctx, endX, bottom - rise, ...tip, color, 2)
    ctx.setLineDash([])
    dot(ctx, ...tip, 8, color)
  } else {
    drawPencil(ctx, ...tip, -Math.PI / 4, 0.7, color)
  }
  label(ctx, steps === 1 ? '一步外推' : '八步更新', left + 29, 32, color)
}

export function EulerCompare() {
  const [run, setRun] = useState(0)
  const [progress, setProgress] = useState(0)
  const region = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!run) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setProgress(1)
      return
    }
    let elapsed = 0
    let previous: number | undefined
    let frame: number | undefined
    let visible = false

    function tick(time: number) {
      if (!visible || document.hidden) {
        frame = undefined
        return
      }
      if (previous !== undefined) elapsed += Math.min(time - previous, 50)
      previous = time
      const next = Math.min(elapsed / 1700, 1)
      setProgress(next)
      frame = next < 1 ? requestAnimationFrame(tick) : undefined
    }

    function sync() {
      if (frame !== undefined) cancelAnimationFrame(frame)
      frame = undefined
      previous = undefined
      if (visible && !document.hidden && elapsed < 1700) frame = requestAnimationFrame(tick)
    }

    const observer = new IntersectionObserver(entries => {
      visible = entries[0].isIntersecting
      sync()
    })
    if (region.current) observer.observe(region.current)
    document.addEventListener('visibilitychange', sync)
    return () => {
      observer.disconnect()
      if (frame !== undefined) cancelAnimationFrame(frame)
      document.removeEventListener('visibilitychange', sync)
    }
  }, [run])

  const done = progress === 1
  const running = run > 0 && !done

  return (
    <div>
      <div ref={region}>
        <Canvas
          label="同一起点的一步和八步欧拉轨迹，浅色曲线为解析解"
          draw={ctx => {
            drawComparison(ctx, 35, 1, progress)
            drawComparison(ctx, 558, 8, progress)
            line(ctx, 540, 43, 540, 241, C.border)
          }}
        />
      </div>
      <div className="chip-row">
        <button
          className="chip"
          type="button"
          disabled={running}
          onClick={() => {
            setProgress(0)
            setRun(value => value + 1)
          }}
        >
          {done ? '再次对照' : '开始对照'}
        </button>
      </div>
      <p className={done ? 'feedback good' : 'feedback'} role="status">
        {done
          ? '一步的端点误差为 1.000，八步为 0.125。这里的误差用示意坐标衡量。'
          : '两边从同一点出发。浅色曲边是解析轨迹，右边每走一小段就重算方向。'}
      </p>
    </div>
  )
}
