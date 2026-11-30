import { useState } from 'react';
import { CanvasView, Choices, Feedback, palette } from './workbench';

const labels = ['滤波', '影响函数', '伴随卷积', '反应项'] as const;
const units = [
  '输入 H×W → 每通道响应 H×W',
  '每通道响应 H×W → 同形响应 H×W',
  '各通道校正相加 → 扩散项 H×W',
  '当前图像与固定观测 → 反应项 H×W',
] as const;
const notes = [
  '滤波器把当前图像变成各通道的响应。每个通道沿不同的核提取局部结构。',
  '影响函数逐点改变每个滤波响应，保持数组尺寸。训练时，它的曲线也可以学习。',
  '伴随卷积把各通道的响应变回像素校正。扩散项是这些校正的和。',
  '反应项用固定观测校准当前估计。图 1 中，阶段输出由当前估计减去扩散项与反应项得到。',
] as const;

type Point = readonly [number, number];
const origins: readonly Point[] = [[104, 42], [202, 42], [300, 42], [279, 118]];
const neighborhoods = [
  { left: 94, right: 174, top: 24, bottom: 105 },
  { left: 192, right: 272, top: 24, bottom: 105 },
  { left: 290, right: 370, top: 24, bottom: 105 },
  { left: 270, right: 371, top: 112, bottom: 177 },
] as const;

const mainPaths: readonly (readonly Point[])[] = [
  [[61, 96], [78, 96], [78, 67], [104, 67]],
  [[163, 67], [202, 67]],
  [[261, 67], [300, 67]],
  [[359, 67], [387, 67], [387, 96], [408, 96]],
];
const reactionPaths: readonly (readonly Point[])[] = [
  [[61, 96], [78, 96], [78, 139], [279, 139]],
  [[210, 168], [231, 168], [231, 152], [279, 152]],
  [[362, 143], [387, 143], [387, 96], [408, 96]],
];

function route(ctx: CanvasRenderingContext2D, path: readonly Point[], color: string, width = 1.5) {
  const [first, ...points] = path;
  const last = path[path.length - 1];
  ctx.beginPath();
  ctx.moveTo(...first);
  for (const point of points) ctx.lineTo(...point);
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(last[0] - 5, last[1] - 3);
  ctx.lineTo(...last);
  ctx.lineTo(last[0] - 5, last[1] + 3);
  ctx.stroke();
}

function kernelGlyph(ctx: CanvasRenderingContext2D, x: number, y: number, reversed: boolean) {
  const colors = [palette.blue, palette.light, palette.light, palette.line];
  const layout = [0, 1, 3, 2, 0, 1, 3, 1, 2];
  layout.forEach((value, index) => {
    const position = reversed ? 8 - index : index;
    ctx.fillStyle = colors[value];
    ctx.fillRect(x + (position % 3) * 9, y + Math.floor(position / 3) * 9, 7, 7);
  });
}

export function StageArchitecture() {
  const [selected, setSelected] = useState(0);
  const paint = (ctx: CanvasRenderingContext2D) => {
    const wire = '#a7b4c5';
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    for (const path of [...mainPaths, ...reactionPaths]) route(ctx, path, wire);
    route(ctx, [[61, 96], [408, 96]], wire);
    route(ctx, [[440, 96], [484, 96]], palette.blue, 2.5);

    if (selected === 3) {
      for (const path of reactionPaths) route(ctx, path, palette.blue, 2.45);
    } else {
      mainPaths.forEach((path, index) => {
        if (index <= selected || index === 3) route(ctx, path, palette.blue, 2.45);
      });
    }

    ctx.fillStyle = palette.field;
    ctx.strokeStyle = palette.blue;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(424, 96, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(417, 96);
    ctx.lineTo(431, 96);
    ctx.stroke();

    ctx.fillStyle = palette.ink;
    ctx.font = '600 15px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('uₜ₋₁', 41, 78);
    ctx.fillText('f', 194, 173);
    for (const x of [26, 487]) {
      ctx.fillStyle = palette.light;
      ctx.fillRect(x, 86, 34, 22);
      ctx.strokeStyle = palette.dark;
      ctx.strokeRect(x, 86, 34, 22);
      for (let index = 1; index < 3; index += 1) {
        ctx.fillStyle = palette.dark;
        ctx.globalAlpha = 0.5;
        ctx.fillRect(x + 3, 87 + index * 6, 28, 1);
        ctx.globalAlpha = 1;
      }
    }

    origins.forEach(([x, y], index) => {
      const active = index === selected;
      const width = index === 3 ? 83 : 59;
      const center = x + width / 2;
      const fill = active ? '#fff6eb' : '#fbfdf8';
      ctx.beginPath();
      ctx.roundRect(x, y, width, 50, 10);
      ctx.fillStyle = fill;
      ctx.fill();
      ctx.strokeStyle = active ? palette.orange : palette.line;
      ctx.lineWidth = active ? 3 : 1.45;
      ctx.stroke();
      if (index === 0 || index === 2) {
        kernelGlyph(ctx, center - 13, y + 12, index === 2);
      } else if (index === 1) {
        ctx.strokeStyle = palette.purple;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(center - 16, y + 30);
        ctx.bezierCurveTo(center - 4, y + 41, center + 3, y + 9, center + 16, y + 20);
        ctx.stroke();
      } else {
        ctx.strokeStyle = palette.support;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(center, y + 25, 10, 0, Math.PI * 2);
        ctx.moveTo(center - 15, y + 25);
        ctx.lineTo(center + 15, y + 25);
        ctx.moveTo(center, y + 10);
        ctx.lineTo(center, y + 40);
        ctx.stroke();
      }
    });
  };

  function selectHotspot(x: number, y: number) {
    const match = neighborhoods.findIndex(({ left, right, top, bottom }) => x >= left && x <= right && y >= top && y <= bottom);
    if (match >= 0) setSelected(match);
  }

  return (
    <>
      <CanvasView label="反应扩散阶段的两条支路和阶段输出" paint={paint} onPick={selectHotspot} />
      <div className="workbench-values" aria-live="polite">
        <span>{units[selected]}</span>
      </div>
      <Choices label="选择阶段部件" value={selected} items={labels} onChange={setSelected} />
      <Feedback tone={selected === 3 ? 'green' : 'blue'}>{notes[selected]}</Feedback>
    </>
  );
}
