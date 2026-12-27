import React, { useEffect, useRef, useState } from 'react';
import { C, ITEM_LABEL, ITEM_POS, drawBar, drawItem, drawStall, setupCanvas, type ItemKind } from './gd-kit';

const LABEL = ITEM_LABEL;

const W = 1440;
const H = 468;
const TABLE_W = 860;

const WORDS = ['杯', '蓝', '把'] as const;

// 每件杂物对三个词的亲和度（教学设定）
const AFFINITY: Record<ItemKind, number[]> = {
  cup: [0.95, 0.9, 0.85],
  radio: [0.06, 0.1, 0.14],
  slipper: [0.05, 0.28, 0.06],
  lamp: [0.1, 0.18, 0.3],
  frame: [0.06, 0.52, 0.12],
  plant: [0.05, 0.06, 0.05],
};

const ORDER: ItemKind[] = ['cup', 'radio', 'slipper', 'lamp', 'frame', 'plant'];

export function GdEnhancer() {
  const ref = useRef<HTMLCanvasElement>(null);
  const [spot, setSpot] = useState(0.18); // 0..1 视线位置
  const [cross, setCross] = useState(true);

  useEffect(() => {
    const ctx = setupCanvas(ref.current as HTMLCanvasElement, W, H);
    if (!ctx) return;
    ctx.clearRect(0, 0, W, H);

    // 左：桌面 + 视线光斑
    ctx.save();
    drawStall(ctx, TABLE_W, H, { lampX: 70 });
    const spotX = 60 + spot * (TABLE_W - 120);
    const spotY = 300;

    // 光斑
    const g = ctx.createRadialGradient(spotX, spotY, 8, spotX, spotY, 130);
    g.addColorStop(0, 'rgba(255,236,180,0.75)');
    g.addColorStop(1, 'rgba(255,236,180,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(spotX, spotY, 130, 0, Math.PI * 2);
    ctx.fill();

    ORDER.forEach((k) => {
      const p = ITEM_POS[k];
      const px = (p.x / 900) * TABLE_W;
      const py = p.y - 40;
      const d = Math.hypot(px - spotX, py - spotY);
      const wgt = Math.exp(-Math.pow(d / 92, 2));
      drawItem(ctx, k, px, p.y, p.s * 1.06, { glow: wgt > 0.55 ? 'rgba(255,236,180,0.9)' : undefined });
      // 命中的物品在头顶标一个细光圈，词响应单独画在右上角面板里
      if (wgt > 0.5) {
        ctx.save();
        ctx.strokeStyle = 'rgba(217,116,48,0.55)';
        ctx.lineWidth = 2;
        ctx.setLineDash([6, 5]);
        ctx.beginPath();
        ctx.ellipse(px, p.y - 2, 46, 12, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
    });

    ctx.fillStyle = C.muted;
    ctx.font = '21px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('摊主的视线扫过桌面，每个位置都在回答「我像哪个词」', 132, 44);

    // 词响应面板：固定位置，避免压住物品
    const near = ORDER.reduce(
      (acc, k) => {
        const p = ITEM_POS[k];
        const px = (p.x / 900) * TABLE_W;
        const d = Math.hypot(px - spotX, (p.y - 40) - spotY);
        return d < acc.d ? { k, d } : acc;
      },
      { k: 'cup' as ItemKind, d: Infinity },
    );
    const pnX = 556;
    const pnY = 96;
    ctx.fillStyle = 'rgba(255,253,248,0.92)';
    ctx.beginPath();
    ctx.roundRect(pnX, pnY, 272, 190, 12);
    ctx.fill();
    ctx.strokeStyle = 'rgba(31,42,58,0.12)';
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.fillStyle = C.ink;
    ctx.font = '600 20px system-ui, sans-serif';
    ctx.fillText(`扫到：${LABEL[near.k]}`, pnX + 16, pnY + 32);
    WORDS.forEach((w, i) => {
      const val = cross ? AFFINITY[near.k][i] * Math.exp(-Math.pow(near.d / 92, 2)) : AFFINITY[near.k][i] * 0.22;
      ctx.fillStyle = C.muted;
      ctx.font = '19px system-ui, sans-serif';
      ctx.fillText(w, pnX + 16, pnY + 74 + i * 38);
      drawBar(ctx, pnX + 48, pnY + 60 + i * 38, 150, 14, val, {
        tone: cross ? C.orange : 'rgba(31,42,58,0.35)',
      });
      ctx.fillStyle = C.ink;
      ctx.font = '18px system-ui, sans-serif';
      ctx.fillText(val.toFixed(2), pnX + 208, pnY + 73 + i * 38);
    });
    ctx.restore();

    // 右侧：六层增强器
    ctx.save();
    ctx.translate(890, 0);
    ctx.fillStyle = C.ink;
    ctx.font = '600 26px system-ui, sans-serif';
    ctx.fillText('每层做三件事', 10, 46);

    for (let i = 0; i < 6; i += 1) {
      const y = 72 + i * 62;
      ctx.beginPath();
      ctx.roundRect(10, y, 520, 50, 10);
      ctx.fillStyle = i === 0 ? 'rgba(217,116,48,0.10)' : 'rgba(255,253,248,0.85)';
      ctx.fill();
      ctx.strokeStyle = i === 0 ? C.orange : 'rgba(31,42,58,0.16)';
      ctx.lineWidth = i === 0 ? 2.5 : 1.6;
      ctx.stroke();
      ctx.fillStyle = C.muted;
      ctx.font = '20px system-ui, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(`增强器第 ${i + 1} 层`, 26, y + 32);
      // 三个小格：看图 / 看词 / 互相看
      const tags = ['看图', '看词', cross ? '互相看' : '—'];
      tags.forEach((t, k) => {
        const tx = 210 + k * 104;
        ctx.beginPath();
        ctx.roundRect(tx, y + 11, 92, 28, 6);
        ctx.fillStyle =
          k === 2 ? (cross ? 'rgba(217,116,48,0.20)' : 'rgba(31,42,58,0.08)') : 'rgba(43,95,158,0.12)';
        ctx.fill();
        ctx.fillStyle = k === 2 && !cross ? C.muted : C.ink;
        ctx.font = '18px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(t, tx + 46, y + 31);
      });
    }
    ctx.restore();

    // 分隔线
    ctx.save();
    ctx.strokeStyle = 'rgba(31,42,58,0.12)';
    ctx.setLineDash([10, 8]);
    ctx.beginPath();
    ctx.moveTo(872, 20);
    ctx.lineTo(872, H - 24);
    ctx.stroke();
    ctx.restore();
  }, [spot, cross]);

  const spotItem = ORDER.find((k) => {
    const p = ITEM_POS[k];
    const px = (p.x / 900) * TABLE_W;
    return Math.abs(px - (60 + spot * (TABLE_W - 120))) < 46;
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <canvas ref={ref} style={{ display: 'block' }} />
      <div style={{ display: 'flex', alignItems: 'center', gap: 22 }}>
        <span style={{ fontSize: 23, color: C.ink, whiteSpace: 'nowrap' }}>视线位置</span>
        <input
          type="range"
          min={0}
          max={1}
          step={0.005}
          value={spot}
          onChange={(e) => setSpot(Number(e.target.value))}
          style={{ flex: 1, maxWidth: 520, accentColor: C.orange }}
        />
        <button
          onClick={() => setCross((v) => !v)}
          style={{
            fontSize: 23,
            padding: '8px 18px',
            borderRadius: 10,
            border: `2px solid ${cross ? C.orange : 'rgba(31,42,58,0.2)'}`,
            background: cross ? 'rgba(217,116,48,0.12)' : '#fffdf8',
            color: C.ink,
            cursor: 'pointer',
            whiteSpace: 'nowrap',
          }}
        >
          双向交叉注意力：{cross ? '开' : '关'}
        </button>
        <span style={{ fontSize: 21, color: cross ? C.green : C.red, whiteSpace: 'nowrap' }}>
          {cross
            ? spotItem === 'cup'
              ? '扫到杯子时，「杯」「蓝」「把」同时亮'
              : '词条跟着物品走'
            : '词和物各自为政，对不上'}
        </span>
      </div>
    </div>
  );
}
