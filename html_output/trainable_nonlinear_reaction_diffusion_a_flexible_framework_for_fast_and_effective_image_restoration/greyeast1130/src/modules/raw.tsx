import { useState } from 'react';
import { CanvasView, Choices, Feedback, palette } from './workbench';

const trials = [
  {
    name: '合成高斯', ticks: [28, 28.3, 28.6, 28.9, 29.2], bm3d: 28.56, tnrd: 28.92,
    context: '原文表 I · 68 张自然图 · σ = 25 · TNRD 为五阶段 7×7',
    tone: 'green',
    feedback: '同一合成协议下，TNRD 高 0.36 dB。',
  },
  {
    name: '真实 RAW', ticks: [44, 45, 46, 47, 48], bm3d: 46.63, tnrd: 44.98,
    context: 'DND 表 3 · 线性 RAW 去噪 · 线性 RAW 计分',
    tone: 'blue',
    feedback: '在线性 RAW 上直接去噪时，BM3D 高 1.65 dB。',
  },
  {
    name: 'RAW + VST', ticks: [44, 45, 46, 47, 48], bm3d: 47.14, tnrd: 45.69,
    context: 'DND 表 3 · 变换后去噪 · 逆变换回线性 RAW 计分',
    tone: 'blue',
    feedback: '加 VST 后，TNRD 提高 0.71 dB，这组条件下 BM3D 仍高 1.45 dB。',
  },
] as const;

const trialNames = trials.map(({ name }) => name);

function strokeLine(ctx: CanvasRenderingContext2D, x1: number, y1: number, x2: number, y2: number) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

function dot(ctx: CanvasRenderingContext2D, x: number, y: number, radius: number, color: string) {
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
}

function signedDifference(value: number) {
  return (value < 0 ? '−' : '+') + Math.abs(value).toFixed(2);
}

export function ResultRace() {
  const [selection, setSelection] = useState(0);
  const trial = trials[selection];
  const baseline = trial.bm3d.toFixed(2);
  const method = trial.tnrd.toFixed(2);
  const difference = signedDifference(trial.tnrd - trial.bm3d);
  const min = trial.ticks[0];
  const max = trial.ticks[trial.ticks.length - 1];

  function paint(ctx: CanvasRenderingContext2D) {
    const xAt = (value: number) => 127 + (value - min) / (max - min) * 360;
    const rows = [
      { name: 'BM3D', y: 57, x: xAt(trial.bm3d), color: palette.blue },
      { name: 'TNRD', y: 113, x: xAt(trial.tnrd), color: palette.green },
    ];

    ctx.textBaseline = 'middle';
    ctx.textAlign = 'center';
    ctx.font = '600 16px "Segoe UI", sans-serif';
    ctx.lineWidth = 1;
    for (const tick of trial.ticks) {
      const x = xAt(tick);
      ctx.strokeStyle = palette.line;
      strokeLine(ctx, x, 27, x, 147);
      ctx.fillStyle = palette.muted;
      ctx.fillText(tick.toFixed(selection === 0 ? 1 : 0), x, 165);
    }

    ctx.textAlign = 'left';
    for (const row of rows) {
      ctx.fillStyle = palette.ink;
      ctx.fillText(row.name, 26, row.y);
      ctx.strokeStyle = palette.line;
      strokeLine(ctx, 127, row.y, 487, row.y);
      dot(ctx, row.x, row.y, 8, row.color);
    }
  }

  return (
    <div>
      <Choices label="对照评测协议" items={trialNames} value={selection} onChange={setSelection} />
      <CanvasView label={trial.name + '的 PSNR 对照点图，正下方列出具体数值。'} paint={paint} />
      <div className="workbench-values" role="group" aria-label="本组平均 PSNR">
        <span>BM3D 基线 <strong>{baseline} dB</strong></span>
        <span>TNRD <strong>{method} dB</strong></span>
        <span>TNRD − BM3D <strong>{difference} dB</strong></span>
      </div>
      <p className="workbench-values">{trial.context}</p>
      <Feedback tone={trial.tone}>{trial.feedback}</Feedback>
    </div>
  );
}

const modelLevels = [.008, .016, .032, .064] as const;
const designs = [
  {
    label: '固定 σ', sigma: .016,
    feedback: '先在独立验证场景选一个 σ，所有测试图都用这个 σ。',
  },
  {
    label: '从带噪图估计 σ', sigma: .052,
    feedback: '每张图分别估计自己的 σ。估计器只读取这张带噪 RAW。',
  },
  {
    label: '参考图辅助（DND 对照）', sigma: .028,
    feedback: '把同一场景的带噪图和参考图相减，用残差辅助估计 σ。这种对照需要参考图参与选模。',
  },
] as const;

const designNames = designs.map(({ label }) => label);

function nearestModelLevel(sigma: number) {
  return modelLevels.reduce((nearest, candidate) =>
    Math.abs(candidate - sigma) < Math.abs(nearest - sigma) ? candidate : nearest
  );
}

export function RawProtocol() {
  const [selected, setSelected] = useState(0);
  const design = designs[selected];
  const modelLevel = nearestModelLevel(design.sigma);
  const inputLevelText = design.sigma.toFixed(3);
  const modelLevelText = modelLevel.toFixed(3);

  function paint(ctx: CanvasRenderingContext2D) {
    const xAt = (value: number) => 48 + value / .072 * 464;
    const inputX = xAt(design.sigma);
    const selectedX = xAt(modelLevel);

    ctx.font = '600 15px "Segoe UI", sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = palette.ink;
    ctx.fillText('用于选模的 σ', 40, 22);
    ctx.fillText('候选模型的训练 σ', 40, 94);

    ctx.lineWidth = 1.5;
    ctx.strokeStyle = palette.line;
    strokeLine(ctx, 48, 54, 512, 54);
    strokeLine(ctx, 48, 124, 512, 124);
    ctx.strokeStyle = palette.orange;
    ctx.setLineDash([5, 4]);
    strokeLine(ctx, inputX, 54, selectedX, 124);
    ctx.setLineDash([]);
    dot(ctx, inputX, 54, 8, palette.orange);

    ctx.textAlign = 'center';
    modelLevels.forEach(level => {
      const x = xAt(level);
      const active = level === modelLevel;
      dot(ctx, x, 124, active ? 8 : 5, active ? palette.blue : palette.dark);
      ctx.fillStyle = active ? palette.ink : palette.muted;
      ctx.fillText(level.toFixed(3), x, 152);
    });
  }

  return (
    <div>
      <Choices label="选择噪声级的来源" items={designNames} value={selected} onChange={setSelected} />
      <CanvasView label="同一张带噪 RAW 的选模示意。橙点是用于选模的 σ，虚线连到训练 σ 最接近的模型。" paint={paint} />
      <Feedback>
        {design.feedback} 本例用 <strong>σ = {inputLevelText}</strong>，选中<strong>训练 σ = {modelLevelText}</strong> 的模型。
      </Feedback>
    </div>
  );
}
