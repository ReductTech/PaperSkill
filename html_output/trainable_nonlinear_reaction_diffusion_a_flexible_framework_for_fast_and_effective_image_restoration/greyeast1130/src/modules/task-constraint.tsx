import { useState } from 'react';
import { CanvasView, Choices, Feedback, palette } from './workbench';

const modes = ['高斯去噪', '单图超分', 'JPEG 去块'] as const;
const notes = [
  '高斯去噪直接逐像素比较候选与观测。图中每个像素向相应观测移了一半，对应式（15）的二次数据项。',
  '先在低分辨率网格计算误差，再把误差反传到高分辨率网格。教学演算用两点平均，论文式（18）用双三次下采样。',
  'JPEG 只记录量化后的整数。式（20）把越界的频率系数投影到可行区间内，再转回像素。这里用两个像素简化分块 DCT。',
] as const;

const candidate = [0.80, 0.40, 0.50, 0.10];
const gaussianObservation = [0.60, 0.50, 0.40, 0.20];
const lowResolutionObservation = [0.45, 0.35];
const quantizationStep = 0.20;
const quantizedValues = [4, 0, 2, 1];

function pairAverage(values: readonly number[]) {
  return [(values[0] + values[1]) / 2, (values[2] + values[3]) / 2];
}

function pairDct(values: readonly number[]) {
  return [
    (values[0] + values[1]) / Math.SQRT2,
    (values[0] - values[1]) / Math.SQRT2,
    (values[2] + values[3]) / Math.SQRT2,
    (values[2] - values[3]) / Math.SQRT2,
  ];
}

function distance(values: readonly number[], target: readonly number[]) {
  return Math.hypot(...values.map((value, index) => value - target[index]));
}

const gaussianOutcome = candidate.map((value, index) => value - 0.5 * (value - gaussianObservation[index]));
const sampled = pairAverage(candidate);
const superResolutionOutcome = candidate.map((value, index) => {
  const pair = Math.floor(index / 2);
  return value - (sampled[pair] - lowResolutionObservation[pair]) / 2;
});

const coefficients = pairDct(candidate);
const intervals = quantizedValues.map(value => ({
  min: (value - 0.5) * quantizationStep,
  max: (value + 0.5) * quantizationStep,
}));
const projected = coefficients.map((value, index) => {
  const { min, max } = intervals[index];
  return Math.min(max, Math.max(min, value));
});
const jpegOutcome = pairDct(projected);

const fixed = (number: number) => number.toFixed(3);
const outcomes = [gaussianOutcome, superResolutionOutcome, jpegOutcome];
const measurements = [
  { label: '像素残差', before: distance(candidate, gaussianObservation), after: distance(gaussianOutcome, gaussianObservation) },
  { label: '低分辨率残差', before: distance(sampled, lowResolutionObservation), after: distance(pairAverage(superResolutionOutcome), lowResolutionObservation) },
  { label: '第一个高频系数', before: coefficients[1], after: projected[1] },
] as const;

function dot(ctx: CanvasRenderingContext2D, x: number, y: number, color: string, open = false) {
  ctx.beginPath();
  ctx.arc(x, y, 5, 0, Math.PI * 2);
  ctx.fillStyle = open ? palette.field : color;
  ctx.fill();
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  ctx.stroke();
}

function stroke(ctx: CanvasRenderingContext2D, x: number, y: number, toX: number, toY: number, color: string, width = 1) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(toX, toY);
  ctx.stroke();
}

function drawPositionSamples(ctx: CanvasRenderingContext2D, targets: readonly number[], values: readonly number[], output: readonly number[]) {
  targets.forEach((target, index) => {
    const span = 230 / (targets.length + 1);
    const x = 307 + span * (index + 1);
    const height = (value: number) => 147 - value * 103;
    const observed = height(target);
    stroke(ctx, x, 55, x, 146, palette.line);
    stroke(ctx, x - 12, observed, x + 12, observed, palette.blue, 2.2);
    stroke(ctx, x - 6, height(values[index]), x + 6, height(output[index]), palette.muted);
    dot(ctx, x - 6, height(values[index]), palette.orange, true);
    dot(ctx, x + 6, height(output[index]), palette.green);
  });
}

function drawCoefficientInterval(ctx: CanvasRenderingContext2D) {
  const axisX = (value: number) => 320 + ((value + 0.15) / 0.51) * 215;
  const y = 104;
  const { min, max } = intervals[1];
  ctx.fillStyle = '#d9ebda';
  ctx.fillRect(axisX(min), y - 16, axisX(max) - axisX(min), 32);
  stroke(ctx, 319, y, 535, y, palette.muted);
  for (const boundary of [min, max]) {
    stroke(ctx, axisX(boundary), y - 17, axisX(boundary), y + 17, palette.green, 1.5);
  }
  const before = axisX(coefficients[1]);
  const after = axisX(projected[1]);
  stroke(ctx, before, y - 27, after, y - 27, palette.muted, 1.35);
  stroke(ctx, after, y - 27, after + 7, y - 31, palette.muted, 1.35);
  stroke(ctx, after, y - 27, after + 7, y - 23, palette.muted, 1.35);
  dot(ctx, before, y, palette.orange, true);
  dot(ctx, after, y, palette.green);
}

export function TaskConstraint() {
  const [selected, setSelected] = useState(0);
  const output = outcomes[selected];
  const measure = measurements[selected];
  const paint = (ctx: CanvasRenderingContext2D) => {
    ctx.font = '600 15px system-ui, sans-serif';
    ctx.fillStyle = palette.ink;
    ctx.fillText('像素', 28, 31);
    ctx.fillText('观测约束', 310, 31);

    stroke(ctx, 276, 22, 276, 162, palette.line);
    for (const y of [59, 81, 103, 125, 147]) stroke(ctx, 28, y, 252, y, palette.line);

    candidate.forEach((value, index) => {
      const x = 45 + index * 51;
      const out = output[index];
      ctx.strokeStyle = palette.orange;
      ctx.lineWidth = 2;
      ctx.strokeRect(x, 147 - value * 103, 12, value * 103);
      ctx.fillStyle = palette.green;
      ctx.fillRect(x + 16, 147 - out * 103, 12, out * 103);
    });

    if (selected === 0) {
      drawPositionSamples(ctx, gaussianObservation, candidate, output);
    } else if (selected === 1) {
      for (const x of [44, 146]) {
        stroke(ctx, x, 159, x + 79, 159, palette.blue, 1.5);
        stroke(ctx, x, 154, x, 159, palette.blue, 1.5);
        stroke(ctx, x + 79, 154, x + 79, 159, palette.blue, 1.5);
      }
      drawPositionSamples(ctx, lowResolutionObservation, sampled, pairAverage(output));
    } else {
      drawCoefficientInterval(ctx);
    }
  };

  return (
    <>
      <CanvasView label="橙色空心表示初始像素，绿色实心表示施加当前观测约束的结果" paint={paint} />
      <div className="workbench-values" aria-live="polite">
        <span>{measure.label} <strong>{fixed(measure.before)} → {fixed(measure.after)}</strong></span>
        <span>输出像素 <strong>{output.map(fixed).join(' / ')}</strong></span>
      </div>
      <Choices label="选择观测约束" value={selected} items={modes} onChange={setSelected} />
      <Feedback tone={selected === 2 ? 'green' : 'blue'}>{notes[selected]}</Feedback>
    </>
  );
}
