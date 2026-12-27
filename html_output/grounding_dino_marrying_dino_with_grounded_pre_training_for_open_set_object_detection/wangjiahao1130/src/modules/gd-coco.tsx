import React, { useEffect, useRef, useState } from 'react';
import { C, setupCanvas } from './gd-kit';

const W = 1440;
const H = 456;
const MAXV = 66;

type Row = { name: string; v: number; data: string; note: string; ours: boolean };

const ZERO: Row[] = [
  { name: 'DyHead-T', v: 43.6, data: 'O365', note: '把 O365 类别映射到 COCO 后评测', ours: false },
  { name: 'GLIP-T (B)', v: 44.9, data: 'O365', note: '同为 Swin-T 骨干', ours: false },
  { name: 'DINO (Swin-T)', v: 46.2, data: 'O365', note: '纯检测器，无语言输入', ours: false },
  { name: 'GLIP-T (C)', v: 46.7, data: 'O365, GoldG', note: 'GLIP 在 O365+GoldG 上的版本', ours: false },
  { name: 'Grounding DINO T', v: 46.7, data: 'O365', note: '与 DINO 同数据，加入语言通路', ours: true },
  { name: 'Grounding DINO T', v: 48.1, data: 'O365, GoldG', note: '加 grounding 数据 +1.4', ours: true },
  { name: 'Grounding DINO T', v: 48.4, data: 'O365, GoldG, Cap4M', note: '加 caption 数据再 +0.3', ours: true },
  { name: 'Grounding DINO L', v: 52.5, data: 'O365, OI, GoldG', note: 'Swin-L，341M，未见任何 COCO 图像', ours: true },
];

const FINE: Row[] = [
  { name: 'DINO (Swin-L)', v: 62.5, data: 'O365 + COCO', note: '微调后的强基线', ours: false },
  { name: 'Grounding DINO L', v: 62.6, data: '多源 + COCO, RefC', note: '微调只是追平，不是超越', ours: true },
];

export function GdCoco() {
  const ref = useRef<HTMLCanvasElement>(null);
  const [sel, setSel] = useState<{ group: 'z' | 'f'; i: number }>({ group: 'z', i: 7 });

  const cur = sel.group === 'z' ? ZERO[sel.i] : FINE[sel.i];

  useEffect(() => {
    const ctx = setupCanvas(ref.current as HTMLCanvasElement, W, H);
    if (!ctx) return;
    ctx.clearRect(0, 0, W, H);

    // 零样本区
    ctx.save();
    ctx.fillStyle = C.ink;
    ctx.font = '600 26px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('COCO 零样本：训练时没见过一张 COCO 图', 40, 44);
    ctx.fillStyle = C.muted;
    ctx.font = '20px system-ui, sans-serif';
    ctx.fillText('AP（%）', 40, 74);

    ZERO.forEach((r, i) => {
      const y = 88 + i * 38;
      const on = sel.group === 'z' && sel.i === i;
      ctx.fillStyle = on ? C.ink : C.muted;
      ctx.font = on ? '600 20px system-ui, sans-serif' : '20px system-ui, sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText(r.name, 300, y + 20);
      const bw = (r.v / MAXV) * 430;
      ctx.fillStyle = r.ours ? (on ? C.orange : 'rgba(217,116,48,0.72)') : 'rgba(31,42,58,0.28)';
      ctx.beginPath();
      ctx.roundRect(316, y + 3, bw, 24, 5);
      ctx.fill();
      ctx.fillStyle = r.ours ? C.orange : C.ink;
      ctx.font = '600 20px system-ui, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(r.v.toFixed(1), 316 + bw + 10, y + 22);
      if (on) {
        ctx.strokeStyle = C.orange;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(312, y, Math.max(bw + 90, 120), 28, 6);
        ctx.stroke();
      }
    });
    ctx.restore();

    // 微调区
    ctx.save();
    ctx.translate(900, 0);
    ctx.fillStyle = C.ink;
    ctx.font = '600 26px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('COCO 微调', 0, 44);
    ctx.fillStyle = C.muted;
    ctx.font = '20px system-ui, sans-serif';
    ctx.fillText('加入 COCO 训练后的 AP（%）', 0, 74);
    FINE.forEach((r, i) => {
      const y = 110 + i * 120;
      const on = sel.group === 'f' && sel.i === i;
      ctx.fillStyle = on ? C.ink : C.muted;
      ctx.font = '20px system-ui, sans-serif';
      ctx.fillText(r.name, 0, y + 20);
      const bw = (r.v / MAXV) * 380;
      ctx.fillStyle = r.ours ? 'rgba(217,116,48,0.8)' : 'rgba(31,42,58,0.28)';
      ctx.beginPath();
      ctx.roundRect(0, y + 32, bw, 26, 5);
      ctx.fill();
      ctx.fillStyle = r.ours ? C.orange : C.ink;
      ctx.font = '600 22px system-ui, sans-serif';
      ctx.fillText(r.v.toFixed(1), bw + 12, y + 52);
      if (on) {
        ctx.strokeStyle = C.orange;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(-6, y + 26, bw + 90, 38, 8);
        ctx.stroke();
      }
    });
    ctx.fillStyle = C.muted;
    ctx.font = '20px system-ui, sans-serif';
    ctx.fillText('两栏刻度相同，但零样本与微调', 0, 372);
    ctx.fillText('是两种设置，不能直接比大小', 0, 400);
    ctx.restore();

    // 选中详情
    ctx.save();
    ctx.fillStyle = 'rgba(31,42,58,0.05)';
    ctx.beginPath();
    ctx.roundRect(40, 402, 820, 42, 8);
    ctx.fill();
    ctx.fillStyle = C.ink;
    ctx.font = '21px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`${cur.name}（${cur.data}）：${cur.note}`, 56, 430);
    ctx.restore();

    ctx.save();
    ctx.strokeStyle = 'rgba(31,42,58,0.12)';
    ctx.setLineDash([10, 8]);
    ctx.beginPath();
    ctx.moveTo(872, 20);
    ctx.lineTo(872, H - 20);
    ctx.stroke();
    ctx.restore();
  }, [sel, cur]);

  const hit = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - r.left) * (W / r.width);
    const y = (e.clientY - r.top) * (H / r.height);
    if (x < 860) {
      const i = Math.floor((y - 88) / 38);
      if (i >= 0 && i < ZERO.length) setSel({ group: 'z', i });
    } else {
      const i = Math.floor((y - 110) / 120);
      if (i >= 0 && i < FINE.length) setSel({ group: 'f', i });
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      <canvas ref={ref} onClick={hit} style={{ display: 'block', cursor: 'pointer' }} />
      <div style={{ fontSize: 21, color: C.muted }}>
        点任一条，看它的骨干、预训练数据与备注；橙色为本文模型
      </div>
    </div>
  );
}
