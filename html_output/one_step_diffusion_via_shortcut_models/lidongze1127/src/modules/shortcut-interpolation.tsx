import { useState } from 'react';
import { Canvas, C, arrow, dot, drawPencil, label, line, path } from './kit';

export function ShortcutInterpolation() {
  const [weight, setWeight] = useState(0.5);
  const otherWeight = Math.sqrt(1 - weight ** 2);
  const width = 1080;
  const height = 260;

  function draw(ctx: CanvasRenderingContext2D) {
    line(ctx, 56, 148, 416, 148, C.support, 4);
    for (let i = 0; i <= 10; i += 1) {
      const x = 56 + i * 36;
      line(ctx, x, 148, x, i % 5 === 0 ? 174 : 159, C.support, 2);
    }
    const mark = 56 + 360 * weight;
    dot(ctx, mark, 148, 8, C.orange);
    drawPencil(ctx, mark, 148, -Math.PI / 3, 0.8, C.blue);
    label(ctx, '木板刻度', 57, 37, C.muted, 20);

    line(ctx, 471, 32, 471, 228, C.border, 2);
    label(ctx, '噪声混合', 517, 37, C.muted, 20);
    const originX = 659;
    const originY = 200;
    const radius = 127;
    const arc: [number, number][] = [];
    for (let i = 0; i <= 24; i += 1) {
      const theta = i * Math.PI / 48;
      arc.push([originX + radius * Math.cos(theta), originY - radius * Math.sin(theta)]);
    }
    path(ctx, arc, C.light, 3);
    line(ctx, originX, originY, 823, originY, C.border, 3);
    line(ctx, originX, originY, originX, 55, C.border, 3);

    const x = originX + radius * weight;
    const y = originY - radius * otherWeight;
    if (weight > 0) arrow(ctx, originX, originY, x, originY, C.blue, 3);
    if (otherWeight > 0) arrow(ctx, x, originY, x, y, C.purple, 3);
    arrow(ctx, originX, originY, x, y, C.orange, 4);
    dot(ctx, x, y, 8, C.orange);

    const weights = [weight, otherWeight];
    weights.forEach((value, i) => {
      const start = 896;
      const y0 = 94 + 82 * i;
      line(ctx, start, y0, 1020, y0, C.border, 7);
      line(ctx, start, y0, start + 124 * (value ** 2), y0, i === 0 ? C.blue : C.purple, 7);
    });
  }

  return (
    <div>
      <Canvas draw={draw} width={width} height={height} label="铅笔标出混合系数的位置。右图中橙色合成向量随着两项噪声的权重改变。两条色条表示权重平方。" />
      <label style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginTop: 14 }}>
        第一份噪声的权重 n
        <input
          type="range"
          min={0}
          max={1}
          step={0.01}
          value={weight}
          onChange={event => setWeight(event.currentTarget.valueAsNumber)}
          onKeyDown={event => { if (event.key.startsWith('Arrow')) event.stopPropagation(); }}
          style={{ width: 'min(260px, 55%)' }}
        />
        <output>{weight.toFixed(2)}</output>
      </label>
      <p className="feedback" role="status">
        {weight === 0 ? '此时只取第二份噪声。' : weight === 1 ? '此时只取第一份噪声。' : '两份噪声按当前权重混合。'}
        蓝色权重 n＝{weight.toFixed(3)}，紫色权重 √(1−n²)＝{otherWeight.toFixed(3)}，两者平方和始终为 1。
      </p>
    </div>
  );
}
