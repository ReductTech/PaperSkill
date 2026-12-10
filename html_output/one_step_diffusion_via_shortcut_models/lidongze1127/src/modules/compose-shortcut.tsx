import { useState } from 'react';
import { Canvas, C, arrow, dot, drawPencil, label, line } from './kit';

const feedback = [
  '起点是 (0, 0)。先查 d=1/4 的捷径，再从走到的位置查询一次。浅色点是经验配对插值给出的参照。',
  '第一段速度 s₁=(4, 0)，乘上 d=1/4，得到预测中间点 (1, 0)。浅色插值点 (1, 0.5) 不参与这次自举。',
  '在预测中间点、时间 t+d=1/4 再查询 s₂=(4, 4)。第二段走到 (2, 1)，两段位移之和是 (2, 1)。',
  '整步的目标平均速度是 (4, 2)。乘以整步的时长 1/2，仍得到位移 (2, 1)。模型训练时拟合这个目标。',
];

export function ComposeShortcut() {
  const [stage, setStage] = useState(0);
  const draw = (ctx: CanvasRenderingContext2D) => {
    const from: [number, number] = [185, 208];
    const middle: [number, number] = [500, 208];
    const to: [number, number] = [815, 92];
    ctx.fillStyle = '#eef2e7';
    ctx.fillRect(125, 45, 800, 194);
    line(ctx, 125, 239, 925, 239, C.light, 3);
    ctx.save();
    ctx.setLineDash([7, 6]);
    line(ctx, ...from, 500, 150, C.dark, 2);
    ctx.restore();
    dot(ctx, 500, 150, 7, C.light);
    dot(ctx, ...from, 7, C.support);
    dot(ctx, ...to, 7, C.border);
    if (stage >= 1) {
      arrow(ctx, ...from, ...middle, C.blue, 4);
      dot(ctx, ...middle, 7, C.orange);
    }
    if (stage >= 2) {
      arrow(ctx, ...middle, ...to, C.blue, 4);
      dot(ctx, ...to, 9, C.green);
    }
    if (stage === 3) arrow(ctx, ...from, ...to, C.green, 4);
    const point = stage === 0 ? from : stage === 1 ? middle : to;
    drawPencil(ctx, ...point, stage >= 2 ? -0.35 : 0, 0.9);
    label(ctx, '经验插值点', 448, 132, C.muted, 18);
    if (stage >= 2) label(ctx, '共同端点', 776, 68, C.green, 18);
  };

  return <div>
    <Canvas draw={draw} label="两次预测半步与一次等效整步到达同一端点" />
    <div className="controls">
      <button className="chip" onClick={() => setStage(stage + 1)} disabled={stage === 3}>下一步</button>
      <button className="chip" onClick={() => setStage(0)} disabled={stage === 0}>重置</button>
      <output>{stage} / 3</output>
    </div>
    <p className="feedback" role="status" style={{color: stage === 3 ? C.green : C.blue}}>{feedback[stage]}</p>
  </div>;
}
