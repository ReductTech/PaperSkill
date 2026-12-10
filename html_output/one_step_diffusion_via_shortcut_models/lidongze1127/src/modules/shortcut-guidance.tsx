import { useState } from 'react';
import { Canvas, C, arrow, dot, drawPencil, label, line } from './kit';

const modes = [
  { label: '无条件任务', feedback: 'CelebA-HQ 采用无条件生成，直接预测方向，实验表中的引导设置为 0。' },
  { label: '类别条件底座', feedback: 'ImageNet 按类别生成。底座 d=0 显式应用无分类器引导，论文的引导设置为 1.5，并在训练前确定。' },
  { label: '类别条件大步', feedback: '较大的 d 直接查询学到的捷径。自举目标把底座的引导传上来，采样时无需再显式组合两个大步预测。原论文的 CFG 设置需在训练前确定。' },
];

export function ShortcutGuidance() {
  const [mode, setMode] = useState(1);
  const draw = (ctx: CanvasRenderingContext2D) => {
    ctx.fillStyle = '#eef2e7';
    ctx.fillRect(140, 52, 790, 170);
    line(ctx, 140, 222, 930, 222, C.light, 3);
    const origin: [number, number] = [265, 174];
    const end: [number, number] = mode === 0 ? [550, 174] : mode === 1 ? [550, 110] : [855, 94];
    if (mode === 1) {
      ctx.save();
      ctx.setLineDash([5, 6]);
      arrow(ctx, ...origin, 550, 174, C.muted, 2);
      arrow(ctx, ...origin, 550, 139, C.purple, 2);
      ctx.restore();
    }
    if (mode === 2) {
      ctx.save();
      ctx.setLineDash([5, 7]);
      line(ctx, ...origin, 530, 120, C.dark, 2);
      line(ctx, 530, 120, ...end, C.dark, 2);
      ctx.restore();
      dot(ctx, 530, 120, 6, C.light);
    }
    const color = mode === 2 ? C.green : mode === 1 ? C.orange : C.blue;
    arrow(ctx, ...origin, ...end, color, 5);
    dot(ctx, ...end, 8, color);
    drawPencil(ctx, ...origin, -0.2, 0.95);
    label(ctx, '当前状态', 154, 70, C.text, 18);
    label(ctx, ['直接预测', '引导方向', '单次查询'][mode], end[0] - 42, end[1] - 22, color, 18);
  };

  return <div>
    <Canvas draw={draw} label="无条件、底座显式引导、较大有条件捷径的示意" />
    <div className="controls">
      {modes.map((item, index) => <button key={item.label} className={`chip${mode === index ? ' selected' : ''}`}
        aria-pressed={mode === index} onClick={() => setMode(index)}>{item.label}</button>)}
    </div>
    <p className="feedback" role="status" style={{color: mode === 2 ? C.green : C.blue}}>{modes[mode].feedback}</p>
  </div>;
}
