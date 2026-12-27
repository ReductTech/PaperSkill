import React, { useEffect, useRef, useState } from 'react';
import { C, setupCanvas } from './gd-kit';

const W = 1440;
const H = 462;

const ROWS = [
  { id: '0', name: '完整模型', coco: 46.7, ft: 56.9, lvis: 16.1 },
  { id: '1', name: '去掉编码器融合', coco: 45.8, ft: 56.1, lvis: 13.1 },
  { id: '2', name: '改用静态查询', coco: 46.3, ft: 56.6, lvis: 13.6 },
  { id: '3', name: '去掉文本交叉注意力', coco: 46.1, ft: 56.3, lvis: 14.3 },
  { id: '4', name: '改用词级文本提示', coco: 46.4, ft: 56.6, lvis: 15.6 },
];

const DROPS = [
  { key: 1, name: '编码器融合', drop: 3.0, note: '词在扫视阶段就没接上' },
  { key: 2, name: '语言引导查询选择', drop: 2.5, note: '候选不再跟着词走' },
  { key: 3, name: '文本交叉注意力', drop: 1.8, note: '端详时少看一次词' },
  { key: 4, name: '子句级文本表示', drop: 0.5, note: '类别名之间开始互相干扰' },
];

export function GdAblation() {
  const ref = useRef<HTMLCanvasElement>(null);
  const [sel, setSel] = useState(0);

  useEffect(() => {
    const ctx = setupCanvas(ref.current as HTMLCanvasElement, W, H);
    if (!ctx) return;
    ctx.clearRect(0, 0, W, H);

    // 左：差值条
    ctx.save();
    ctx.fillStyle = C.ink;
    ctx.font = '600 26px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('从 16.1 掉到多少（LVIS 零样本）', 40, 46);

    const baseX = 300;
    const baseY = 96;
    ctx.strokeStyle = 'rgba(31,42,58,0.3)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(baseX, baseY - 10);
    ctx.lineTo(baseX, baseY + 300);
    ctx.stroke();
    ctx.fillStyle = C.muted;
    ctx.font = '19px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('基线 16.1', baseX, baseY - 18);

    DROPS.forEach((d, i) => {
      const y = baseY + 30 + i * 70;
      const on = sel === i;
      ctx.fillStyle = on ? C.ink : C.muted;
      ctx.font = on ? '600 21px system-ui, sans-serif' : '21px system-ui, sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText(d.name, baseX - 22, y + 6);
      const w = (d.drop / 3.5) * 330;
      ctx.fillStyle = on ? C.red : 'rgba(191,63,80,0.55)';
      ctx.beginPath();
      ctx.roundRect(baseX + 6, y - 12, w, 26, 5);
      ctx.fill();
      ctx.fillStyle = on ? C.red : C.muted;
      ctx.font = '600 21px system-ui, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(`−${d.drop.toFixed(1)}`, baseX + w + 16, y + 6);
      if (on) {
        ctx.fillStyle = C.muted;
        ctx.font = '19px system-ui, sans-serif';
        ctx.fillText(d.note, baseX + 6, y + 38);
      }
    });

    ctx.fillStyle = C.muted;
    ctx.font = '20px system-ui, sans-serif';
    ctx.fillText('四个变体都在 O365 上、用 Swin-T 训练，只拆一个部件', 40, 428);
    ctx.restore();

    // 右：表格
    ctx.save();
    ctx.translate(720, 0);
    ctx.fillStyle = C.ink;
    ctx.font = '600 24px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('同一张表里的原始数值', 0, 46);

    const cols = [0, 300, 410, 520];
    const heads = ['变体', 'COCO 零样本', 'COCO 微调', 'LVIS 零样本'];
    ctx.fillStyle = C.muted;
    ctx.font = '19px system-ui, sans-serif';
    heads.forEach((h, i) => {
      ctx.textAlign = i === 0 ? 'left' : 'right';
      ctx.fillText(h, cols[i] + (i === 0 ? 0 : 100), 82);
    });

    ROWS.forEach((r, i) => {
      const y = 104 + i * 52;
      const on = (i === 0 && sel === -1) || DROPS[sel]?.key === i;
      ctx.fillStyle = on ? 'rgba(217,116,48,0.10)' : i % 2 === 0 ? 'rgba(31,42,58,0.03)' : 'transparent';
      ctx.fillRect(0, y, 700, 46);
      ctx.fillStyle = on ? C.ink : C.muted;
      ctx.font = on ? '600 20px system-ui, sans-serif' : '20px system-ui, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(`${r.id} ${r.name}`, 8, y + 30);
      ctx.textAlign = 'right';
      ctx.fillText(r.coco.toFixed(1), cols[1] + 100, y + 30);
      ctx.fillText(r.ft.toFixed(1), cols[2] + 100, y + 30);
      ctx.fillStyle = on ? C.red : C.muted;
      ctx.fillText(r.lvis.toFixed(1), cols[3] + 100, y + 30);
    });

    // 标注框
    ctx.fillStyle = 'rgba(123,94,167,0.08)';
    ctx.beginPath();
    ctx.roundRect(0, 372, 700, 76, 10);
    ctx.fill();
    ctx.strokeStyle = C.purple;
    ctx.lineWidth = 2;
    ctx.setLineDash([7, 6]);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = C.purple;
    ctx.font = '600 20px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('正文 §4.5 说查询选择带来 +3.0；表里它是 2.5，', 14, 402);
    ctx.fillText('3.0 是编码器融合那一行。此处按表格差值呈现。', 14, 432);
    ctx.restore();

    ctx.save();
    ctx.strokeStyle = 'rgba(31,42,58,0.12)';
    ctx.setLineDash([10, 8]);
    ctx.beginPath();
    ctx.moveTo(700, 20);
    ctx.lineTo(700, H - 16);
    ctx.stroke();
    ctx.restore();
  }, [sel]);

  const hit = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - r.left) * (W / r.width);
    const y = (e.clientY - r.top) * (H / r.height);
    if (x > 700) return;
    const i = Math.floor((y - 126) / 70);
    if (i >= 0 && i < DROPS.length) setSel(i);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <canvas ref={ref} onClick={hit} style={{ display: 'block', cursor: 'pointer' }} />
      <div style={{ display: 'flex', gap: 10 }}>
        {DROPS.map((d, i) => (
          <button
            key={d.name}
            onClick={() => setSel(i)}
            style={{
              fontSize: 22,
              padding: '7px 18px',
              borderRadius: 10,
              border: `2px solid ${sel === i ? C.orange : 'rgba(31,42,58,0.18)'}`,
              background: sel === i ? 'rgba(217,116,48,0.12)' : '#fffdf8',
              color: C.ink,
              cursor: 'pointer',
            }}
          >
            {d.name}
          </button>
        ))}
      </div>
    </div>
  );
}
