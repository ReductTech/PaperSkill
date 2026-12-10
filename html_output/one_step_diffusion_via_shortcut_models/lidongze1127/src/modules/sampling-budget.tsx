import { useState } from 'react';
import { Canvas, C, dot, drawPencil, label, line, path } from './kit';

const budgets = [1, 2, 4, 8, 16, 32, 64, 128];
const curve = (time: number): [number, number] => [145 + 790 * time, 207 - 116 * time * time];

export function SamplingBudget() {
  const [budget, setBudget] = useState(4);
  const [completed, setCompleted] = useState(0);
  const finished = completed === budget;
  const time = completed / budget;
  const draw = (ctx: CanvasRenderingContext2D) => {
    ctx.fillStyle = '#eef2e7';
    ctx.fillRect(110, 49, 861, 185);
    line(ctx, 110, 234, 971, 234, C.light, 3);
    path(ctx, Array.from({length: 97}, (_, index) => curve(index / 96)), C.dark, 2);
    for (let index = 1; index <= completed; index++) {
      line(ctx, ...curve((index - 1) / budget), ...curve(index / budget), C.blue, 3);
      if (budget <= 16) dot(ctx, ...curve(index / budget), 4.5, C.blue);
    }
    dot(ctx, ...curve(1), 8, C.green);
    dot(ctx, ...curve(time), 7, finished ? C.green : C.orange);
    drawPencil(ctx, ...curve(time), Math.atan2(-232 * time, 790), 0.8);
    label(ctx, '噪声起点', 121, 70, C.text, 18);
    label(ctx, '数据端点', 875, 70, C.green, 18);
  };
  const state = finished
    ? '已走完全程。论文的模型可用同一份噪声增加步数重新采样，少步结果的细节仍可能不同。'
    : completed === 0 ? '从同一噪声起点出发，按所选预算划分时间。' : '每次查询预测该段的平均速度，再将速度乘以物理步长得到位移。';

  return <div>
    <Canvas draw={draw} label="同一条参考曲线在不同预算下用不同长度的弦连接" />
    <div className="controls">
      <label>采样预算 <select value={budget} onChange={event => {
        setBudget(Number(event.target.value));
        setCompleted(0);
      }} onKeyDown={event => { if (event.key.startsWith('Arrow')) event.stopPropagation(); }}>
        {budgets.map(value => <option key={value} value={value}>{value} 步</option>)}
      </select></label>
      <button className="chip" onClick={() => setCompleted(completed + 1)} disabled={finished}>前进一步</button>
      <button className="chip" onClick={() => setCompleted(budget)} disabled={finished}>完成所选预算</button>
      <button className="chip" onClick={() => setCompleted(0)} disabled={completed === 0}>回到起点</button>
    </div>
    <p className="feedback" role="status" style={{color: finished ? C.green : C.blue}}>
      {completed}/{budget} 步 · t={time.toFixed(3)} · 物理步长 Δ=1/{budget === 1 ? '1' : budget}。
      {budget === 128 ? ' 最细档用流匹配底座，实际仍以 Δ=1/128 前进。' : ''} {state}
    </p>
  </div>;
}
