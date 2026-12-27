import React, { useState } from 'react';
import { C, text, card, wrap, useCanvas } from './gv-kit';

const CW = 1472;
const CH = 600;

type Row = {
  name: string;
  short: string;
  mAP: number;
  res: string;
  ep: string;
  kind: 'spec' | 'gen' | 'ours' | 'other';
  note: string;
};

const ROWS: Row[] = [
  { name: 'Faster RCNN-FPN', short: 'Faster RCNN-FPN', mAP: 37.9, res: '1022', ep: '12', kind: 'spec', note: '同分辨率但多训 12 倍轮次，mAP 仍低 0.6。' },
  { name: 'Faster RCNN-C4', short: 'Faster RCNN-C4', mAP: 35.6, res: '1022', ep: '12', kind: 'spec', note: '同分辨率、12 轮，低 2.9。' },
  { name: 'DAB-DETR', short: 'DAB-DETR', mAP: 38.0, res: '1333', ep: '12', kind: 'spec', note: '分辨率 1333、12 轮，低 0.5。论文说的"更低分辨率"对它成立。' },
  { name: 'Pix2Seq', short: 'Pix2Seq', mAP: 43.0, res: '1333', ep: '300', kind: 'other', note: 'mAP 更高，但训了 300 轮、分辨率 1333；论文正文没有点名它。' },
  { name: 'DETR', short: 'DETR', mAP: 42.0, res: '1333', ep: '500', kind: 'other', note: 'mAP 更高，但训了 500 轮、分辨率 1333；论文正文没有点名它。' },
  { name: 'Lumen', short: 'Lumen', mAP: 35.3, res: '448', ep: '—', kind: 'gen', note: '专用解码器输出检测；论文称高出 3.2。' },
  { name: 'Griffon-13B', short: 'Griffon-13B', mAP: 24.8, res: '448', ep: '1', kind: 'gen', note: '同数据同训练设置的前代，448 分辨率下单轮。' },
  { name: 'Qwen2.5-VL-7B', short: 'Qwen2.5-VL', mAP: 16.2, res: 'dynamic', ep: '—', kind: 'gen', note: '分区式高分辨率；论文归因于接缝丢了上下文。' },
  { name: 'InternVL2.5-8B', short: 'InternVL2.5', mAP: 11.9, res: 'dynamic', ep: '—', kind: 'gen', note: '同上，检测不是它的强项。' },
  { name: 'Griffon v2', short: 'Griffon v2', mAP: 38.5, res: '1022', ep: '1', kind: 'ours', note: '38.5 mAP，只训 1 个 epoch；但 APS 19.4 仍低于 FPN 的 20.4。' },
];

const TONE: Record<Row['kind'], string> = {
  spec: '#4f7fb5',
  gen: '#7c3aed',
  ours: C.green,
  other: 'rgba(104,119,143,0.55)',
};

export function GvDetect() {
  const [sel, setSel] = useState(9);
  const ref = useCanvas(
    (ctx) => {
      const gx = 320;
      const gw = 600;
      const max = 45;
      const top = 46;
      const rh = 45;

      [0, 10, 20, 30, 40].forEach((v) => {
        const x = gx + (v / max) * gw;
        ctx.save();
        ctx.strokeStyle = 'rgba(104,119,143,0.18)';
        ctx.beginPath();
        ctx.moveTo(x, top - 6);
        ctx.lineTo(x, top + ROWS.length * rh - 8);
        ctx.stroke();
        ctx.restore();
        text(ctx, String(v), x, top - 12, { size: 18, tone: C.muted, align: 'center' });
      });
      text(ctx, 'COCO val2017 mAP', gx + gw, 20, { size: 20, tone: C.muted, align: 'right' });

      ROWS.forEach((r, i) => {
        const y = top + i * rh;
        const on = i === sel;
        if (on) {
          ctx.fillStyle = 'rgba(39,68,110,0.06)';
          ctx.fillRect(40, y - 4, 1392, rh - 6);
        }
        text(ctx, r.short, 48, y + 20, {
          size: 21,
          tone: on ? C.ink : C.ink2,
          weight: on ? 700 : 500,
        });
        // resolution + epoch
        text(ctx, `${r.res} · ${r.ep}ep`, 1240, y + 20, { size: 18, tone: C.muted, align: 'right' });

        const len = (r.mAP / max) * gw;
        ctx.fillStyle = TONE[r.kind];
        if (r.kind === 'other') {
          ctx.save();
          ctx.strokeStyle = TONE.other;
          ctx.lineWidth = 1.4;
          ctx.setLineDash([5, 4]);
          ctx.strokeRect(gx, y + 4, len, 20);
          ctx.restore();
        } else {
          ctx.fillRect(gx, y + 4, len, 20);
        }
        text(ctx, r.mAP.toFixed(1), gx + len + 12, y + 21, {
          size: 22,
          tone: on ? TONE[r.kind] : C.ink2,
          weight: 700,
        });
      });

      // ---- detail
      const r = ROWS[sel];
      const dx = 48;
      card(ctx, dx, 512, 1376, 74, { fill: C.faint, stroke: C.line, radius: 10 });
      text(ctx, r.name, dx + 24, 542, { size: 22, tone: TONE[r.kind], weight: 700 });
      const nl = wrap(ctx, r.note, 1000, 22, 500).slice(0, 1);
      nl.forEach((ln) => text(ctx, ln, dx + 250, 542, { size: 22, tone: C.ink2 }));
      text(ctx, '虚线表示正文没有点名的更强对手', dx + 24, 572, { size: 19, tone: C.muted });
    },
    [sel],
    { w: CW, h: CH },
  );

  return (
    <canvas
      ref={ref}
      onClick={(e) => {
        const box = (e.target as HTMLCanvasElement).getBoundingClientRect();
        const y = ((e.clientY - box.top) / box.height) * CH;
        const i = Math.floor((y - 46) / 45);
        if (i >= 0 && i < ROWS.length) setSel(i);
      }}
      style={{ cursor: 'pointer' }}
    />
  );
}
