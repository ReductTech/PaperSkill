import { useState } from 'react';
import { CanvasView, Choices, Feedback, palette } from './workbench';
import { formatSigned, teachingInfluence } from './influence-curve';

const current = [.16, .20, .90, .76, .82];
const observation = [.18, .25, .83, .72, .80];
const reactionWeight = .6;
const modes = [
  { label: '仅扩散', diffusion: true, reaction: false, color: palette.purple },
  { label: '仅反应', diffusion: false, reaction: true, color: palette.blue },
  { label: '合并两项', diffusion: true, reaction: true, color: palette.green },
];
const focus = 2;
const xCoordinates = [70, 174, 278, 382, 486];
const pixelY = (value: number) => 155 - 127 * value;

function drawLine(
  ctx: CanvasRenderingContext2D,
  values: readonly number[],
  color: string,
  width: number,
  dashes: number[] = [],
) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineJoin = 'round';
  ctx.setLineDash(dashes);
  ctx.beginPath();
  values.forEach((value, index) => {
    const x = xCoordinates[index];
    const y = pixelY(value);
    if (index === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.stroke();
  ctx.restore();
}

export function StageUpdate() {
  const [modeIndex, selectMode] = useState(2);
  const mode = modes[modeIndex];
  const influence = current.slice(1).map((value, index) => teachingInfluence(value - current[index]));
  // The adjoint scatters each forward difference to its two neighboring samples.
  const diffusion = current.map((_, index) => (influence[index - 1] ?? 0) - (influence[index] ?? 0));
  const reaction = current.map((value, index) => reactionWeight * (value - observation[index]));
  const output = current.map((value, index) =>
    value - (mode.diffusion ? diffusion[index] : 0) - (mode.reaction ? reaction[index] : 0)
  );

  function paint(ctx: CanvasRenderingContext2D) {
    ctx.strokeStyle = palette.line;
    ctx.lineWidth = 1;
    ctx.beginPath();
    [.25, .50, .75].forEach((value) => {
      const y = pixelY(value);
      ctx.moveTo(54, y);
      ctx.lineTo(508, y);
    });
    ctx.moveTo(xCoordinates[focus], 28);
    ctx.lineTo(xCoordinates[focus], 155);
    ctx.stroke();

    drawLine(ctx, current, palette.dark, 2);
    drawLine(ctx, observation, palette.blue, 1, [4, 4]);
    drawLine(ctx, output, mode.color, 3);
    ctx.strokeStyle = palette.orange;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(xCoordinates[focus], pixelY(current[focus]));
    ctx.lineTo(xCoordinates[focus], pixelY(output[focus]));
    ctx.stroke();

    output.forEach((value, index) => {
      ctx.beginPath();
      ctx.arc(xCoordinates[index], pixelY(value), index === focus ? 5 : 4, 0, Math.PI * 2);
      ctx.fillStyle = index === focus ? palette.orange : palette.field;
      ctx.fill();
      ctx.strokeStyle = mode.color;
      ctx.lineWidth = 1.5;
      ctx.stroke();
    });

    ctx.font = '600 14px sans-serif';
    ctx.fillStyle = palette.ink;
    ctx.fillText('当前像素', 55, 20);
    ctx.fillStyle = mode.color;
    ctx.fillText('更新结果', 452, 20);
  }

  const before = current[focus].toFixed(3);
  const reference = observation[focus].toFixed(3);
  const after = output[focus].toFixed(3);
  const feedback = [
    '第三个像素从 ' + before + ' 升到 ' + after + '。负的扩散项被减去，数值上升。',
    '第三个像素从 ' + before + ' 降到 ' + after + '，朝观测值 ' + reference + ' 靠近。',
    '扩散要抬高峰值，反应要拉低峰值。两项相抵后，第三个像素为 ' + after + '。',
  ];

  return (
    <>
      <CanvasView label="同一行像素在三种修正组合下的单步结果。细虚线表示带噪观测。" paint={paint} />
      <div className="workbench-values">
        <span>扩散项 <strong>{mode.diffusion ? formatSigned(diffusion[focus], 3) : '未启用'}</strong></span>
        <span>反应项 <strong>{mode.reaction ? formatSigned(reaction[focus], 3) : '未启用'}</strong></span>
        <span>更新结果 <strong>{after}</strong></span>
      </div>
      <Choices label="使用的修正项" items={modes.map(({ label }) => label)} value={modeIndex} onChange={selectMode} />
      <Feedback tone={modeIndex === 2 ? 'green' : 'blue'}>{feedback[modeIndex]}</Feedback>
    </>
  );
}
