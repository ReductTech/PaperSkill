import { useState, type PointerEvent } from 'react';
import { Canvas, C, arrow, dot, label, line } from './kit';

const sizes = { left: 110, top: 107, cellWidth: 82, width: 68, height: 65 };
type Branch = 'empirical' | 'bootstrap';

export function JointTraining() {
  const [branch, setBranch] = useState<Branch>('empirical');
  const draw = (ctx: CanvasRenderingContext2D) => {
    const { left, top, cellWidth, width, height } = sizes;
    label(ctx, '示意批次', left, 70, C.text, 20);
    for (let index = 0; index < 4; index++) {
      const isEmpirical = index !== 3;
      const selected = isEmpirical === (branch === 'empirical');
      const x = left + index * cellWidth;
      const fill = isEmpirical ? C.blue : C.purple;
      ctx.globalAlpha = selected ? 1 : 0.26;
      ctx.fillStyle = fill;
      ctx.fillRect(x, top, width, height);
      ctx.globalAlpha = 1;
      ctx.strokeStyle = selected ? C.orange : C.muted;
      ctx.lineWidth = selected ? 3 : 1;
      ctx.strokeRect(x, top, width, height);
      dot(ctx, x + width / 2, top + height / 2, selected ? 7 : 4, selected ? '#ffffff' : C.muted);
    }
    arrow(ctx, 466, 138, 555, 138, C.muted, 2);
    label(ctx, branch === 'empirical' ? '经验速度' : '自举整步', 648, 67, C.text, 20);
    if (branch === 'empirical') {
      arrow(ctx, 650, 187, 921, 103, C.blue, 4);
    } else {
      line(ctx, 650, 187, 775, 164, C.purple, 4);
      arrow(ctx, 775, 164, 921, 103, C.purple, 4);
      dot(ctx, 775, 164, 7, C.orange);
      arrow(ctx, 650, 187, 921, 103, C.green, 3);
    }
    dot(ctx, 650, 187, 7, C.blue);
    dot(ctx, 921, 103, 8, C.green);
  };
  const pick = (event: PointerEvent<HTMLCanvasElement>) => {
    const bounds = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - bounds.left) * 1080 / bounds.width;
    const y = (event.clientY - bounds.top) * 280 / bounds.height;
    const offset = x - sizes.left;
    if (offset < 0 || offset >= 4 * sizes.cellWidth || offset % sizes.cellWidth > sizes.width) return;
    if (y < sizes.top || y > sizes.top + sizes.height) return;
    setBranch(Math.floor(offset / sizes.cellWidth) === 3 ? 'bootstrap' : 'empirical');
  };

  return <div>
    <Canvas draw={draw} label="三格经验样本和一格自举样本，选择后显示对应监督目标"
      onPointerDown={pick} style={{cursor: 'pointer'}} />
    <div className="controls">
      <button className={`chip${branch === 'empirical' ? ' selected' : ''}`} aria-pressed={branch === 'empirical'}
        onClick={() => setBranch('empirical')}>经验目标 · 3/4</button>
      <button className={`chip${branch === 'bootstrap' ? ' selected' : ''}`} aria-pressed={branch === 'bootstrap'}
        onClick={() => setBranch('bootstrap')}>自举目标 · 1/4</button>
    </div>
    <p className="feedback" role="status" style={{color: C.blue}}>{branch === 'empirical'
      ? '经验样本以 x₁−x₀ 为监督，训练 d=0 的流匹配底座。以一次前向为 1、一次反向为 2，基准约为 3 个计算单位。'
      : '自举样本用 EMA 权重额外前向两次，目标停梯度。全批次平均约为 3+0.25×2=3.5 个计算单位，比基准多约 16.7%，这是算量估计。'}</p>
  </div>;
}
