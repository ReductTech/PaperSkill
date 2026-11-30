import { useState } from 'react';
import { CanvasView, Choices, Feedback, palette } from './workbench';

const trials = [
  {
    name: '共享 · 固定',
    psnr: 28.47,
    note: '基线是共享阶段参数，并固定影响函数。四组消融都训练了滤波器。',
  },
  {
    name: '共享 · 学习',
    psnr: 28.60,
    note: '共享阶段参数时，把影响函数也纳入训练，平均 PSNR 增加了 0.13 dB。',
  },
  {
    name: '分阶段 · 固定',
    psnr: 28.56,
    note: '影响函数固定时，允许阶段参数变化，平均 PSNR 增加了 0.09 dB。',
  },
  {
    name: '分阶段 · 学习',
    psnr: 28.86,
    note: '分阶段学习滤波器和影响函数得到 28.86 dB。与同为分阶段的固定曲线相比，学习曲线在这组实验中增加了 0.30 dB。',
  },
] as const;

export function StageAblation() {
  const [selected, setSelected] = useState(0);
  const baseline = trials[0].psnr;
  const current = trials[selected];
  const paint = (ctx: CanvasRenderingContext2D) => {
    const left = 125;
    const scale = 930;
    ctx.textAlign = 'right';
    ctx.font = '600 15px system-ui, sans-serif';
    ctx.fillStyle = palette.ink;
    ctx.fillText('共享', 102, 60);
    ctx.fillText('分阶段', 102, 139);

    ctx.strokeStyle = palette.line;
    ctx.lineWidth = 1;
    for (let tick = 0; tick <= 4; tick += 1) {
      const x = left + tick * scale / 10;
      ctx.beginPath();
      ctx.moveTo(x, 18);
      ctx.lineTo(x, 170);
      ctx.stroke();
    }
    for (const y of [36, 75, 114, 153]) {
      ctx.beginPath();
      ctx.moveTo(left, y);
      ctx.lineTo(left + .4 * scale, y);
      ctx.stroke();
    }

    trials.forEach((trial, index) => {
      const x = left + (trial.psnr - baseline) * scale;
      const y = 36 + 39 * index;
      const active = index === selected;
      const color = active ? palette.orange : palette.muted;
      ctx.strokeStyle = color;
      ctx.lineWidth = active ? 4 : 2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(left, y);
      ctx.lineTo(x, y);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x, y, active ? 7 : 5, 0, Math.PI * 2);
      ctx.fillStyle = color;
      ctx.fill();
      if (active) {
        ctx.strokeStyle = palette.ink;
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }
    });
  };

  return (
    <>
      <CanvasView label="四组消融的相对平均 PSNR，基线 28.47 dB" paint={paint} />
      <div className="workbench-values" aria-live="polite">
        <span>平均 PSNR <strong>{current.psnr.toFixed(2)} dB</strong></span>
        <span>相对基线 <strong>+{(current.psnr - baseline).toFixed(2)} dB</strong></span>
      </div>
      <Choices label="选择消融配置" value={selected} items={trials.map(trial => trial.name)} onChange={setSelected} />
      <Feedback tone={selected === 3 ? 'green' : 'blue'}>{current.note}</Feedback>
    </>
  );
}
