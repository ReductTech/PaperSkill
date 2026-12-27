import React, { useEffect, useMemo, useRef, useState } from 'react';
import { C, ITEM_LABEL, ITEM_POS, drawBox, setupCanvas, type ItemKind } from './gd-kit';

const W = 1440;
const H = 476;
const COLS = 24;
const ROWS = 14;
const CELL = 30;
const GX = 28;
const GY = 22;

const WORDS = ['杯', '拖鞋', '收音机'] as const;
const AFF: Record<ItemKind, number[]> = {
  cup: [0.96, 0.05, 0.05],
  radio: [0.05, 0.05, 0.96],
  slipper: [0.05, 0.96, 0.05],
  lamp: [0.12, 0.06, 0.06],
  frame: [0.1, 0.06, 0.06],
  plant: [0.06, 0.08, 0.05],
};
const ORDER: ItemKind[] = ['cup', 'radio', 'slipper', 'lamp', 'frame', 'plant'];

export function GdQuerySelect() {
  const ref = useRef<HTMLCanvasElement>(null);
  const [wi, setWi] = useState(0);

  // 每个格子的相似度：对六件物品取“亲和度 × 距离衰减”的最大值
  const scores = useMemo(() => {
    const out: number[] = [];
    for (let r = 0; r < ROWS; r += 1) {
      for (let c = 0; c < COLS; c += 1) {
        const px = GX + c * CELL + CELL / 2;
        const py = GY + r * CELL + CELL / 2;
        let best = 0;
        ORDER.forEach((k) => {
          const p = ITEM_POS[k];
          const ix = GX + ((p.x / 900) * (COLS * CELL));
          const iy = GY + (((p.y - 44) / 520) * (ROWS * CELL));
          const d = Math.hypot(px - ix, py - iy);
          const v = AFF[k][wi] * Math.exp(-Math.pow(d / 150, 2));
          if (v > best) best = v;
        });
        out.push(best);
      }
    }
    return out;
  }, [wi]);

  const top = useMemo(() => {
    const idx = scores.map((v, i) => ({ v, i })).sort((a, b) => b.v - a.v);
    return idx.slice(0, 12).map((x) => x.i);
  }, [scores]);

  const topSet = useMemo(() => new Set(top), [top]);

  useEffect(() => {
    const ctx = setupCanvas(ref.current as HTMLCanvasElement, W, H);
    if (!ctx) return;
    ctx.clearRect(0, 0, W, H);

    // 网格
    ctx.save();
    for (let r = 0; r < ROWS; r += 1) {
      for (let c = 0; c < COLS; c += 1) {
        const i = r * COLS + c;
        const v = scores[i];
        const x = GX + c * CELL;
        const y = GY + r * CELL;
        ctx.fillStyle = `rgba(43,95,158,${0.05 + 0.72 * v})`;
        ctx.fillRect(x + 1, y + 1, CELL - 2, CELL - 2);
        if (topSet.has(i)) {
          ctx.strokeStyle = C.flag;
          ctx.lineWidth = 2;
          ctx.strokeRect(x + 1.5, y + 1.5, CELL - 3, CELL - 3);
        }
      }
    }
    // 前 12 名的编号
    top.forEach((i, rank) => {
      const c = i % COLS;
      const r = Math.floor(i / COLS);
      ctx.fillStyle = '#fff';
      ctx.font = '600 14px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(String(rank + 1), GX + c * CELL + CELL / 2, GY + r * CELL + CELL / 2 + 5);
    });
    // 第一名：标出它落在谁身上
    const first = top[0];
    if (first !== undefined) {
      const c = first % COLS;
      const r = Math.floor(first / COLS);
      const owner = nearestOwner(GX + c * CELL + CELL / 2, GY + r * CELL + CELL / 2);
      drawBox(ctx, GX + c * CELL - 4, GY + r * CELL - 4, CELL + 8, CELL + 8, {
        tone: C.green,
        lw: 3,
      });
      ctx.fillStyle = C.green;
      ctx.font = '600 21px system-ui, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(`第 1 名落在${ITEM_LABEL[owner]}上`, GX, GY + ROWS * CELL + 30);
    }
    ctx.restore();

    // 右侧
    ctx.save();
    ctx.translate(830, 0);
    ctx.fillStyle = C.ink;
    ctx.font = '600 25px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('每个位置先问一句：跟你最像的是哪个词', 0, 44);

    ctx.fillStyle = 'rgba(31,42,58,0.06)';
    ctx.beginPath();
    ctx.roundRect(0, 66, 580, 92, 10);
    ctx.fill();
    ctx.fillStyle = C.ink;
    ctx.font = '600 30px ui-monospace, SFMono-Regular, Consolas, monospace';
    ctx.fillText('Top_Nq( Max(X_I · X_Tᵀ) )', 22, 122);
    ctx.fillStyle = C.muted;
    ctx.font = '18px system-ui, sans-serif';
    ctx.fillText('先对每个位置取它与所有词的最大相似度，再取前 Nq 个', 22, 194);

    ctx.fillStyle = C.ink;
    ctx.font = '21px system-ui, sans-serif';
    ctx.fillText('N_I 上万 · N_q = 900 · d = 256', 22, 236);

    ctx.fillStyle = C.muted;
    ctx.font = '20px system-ui, sans-serif';
    ctx.fillText('图中是教学缩小版：24 × 14 格，只标前 12 名', 22, 272);

    // 当前词
    ctx.fillStyle = C.orange;
    ctx.font = '600 24px system-ui, sans-serif';
    ctx.fillText(`当前查询词：${WORDS[wi]}`, 22, 330);
    ctx.fillStyle = C.ink;
    ctx.font = '20px system-ui, sans-serif';
    ctx.fillText('换一个词，热度分布整体搬家，小旗也跟着走', 22, 364);
    ctx.restore();

    // 分隔线
    ctx.save();
    ctx.strokeStyle = 'rgba(31,42,58,0.12)';
    ctx.setLineDash([10, 8]);
    ctx.beginPath();
    ctx.moveTo(812, 20);
    ctx.lineTo(812, H - 24);
    ctx.stroke();
    ctx.restore();
  }, [scores, top, topSet, wi]);

  function nearestOwner(px: number, py: number): ItemKind {
    let best: ItemKind = 'cup';
    let bd = Infinity;
    ORDER.forEach((k) => {
      const p = ITEM_POS[k];
      const ix = GX + (p.x / 900) * (COLS * CELL);
      const iy = GY + ((p.y - 44) / 520) * (ROWS * CELL);
      const d = Math.hypot(px - ix, py - iy);
      if (d < bd) { bd = d; best = k; }
    });
    return best;
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <canvas ref={ref} style={{ display: 'block' }} />
      <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
        <span style={{ fontSize: 23, color: C.muted }}>查询词</span>
        {WORDS.map((w, i) => (
          <button
            key={w}
            onClick={() => setWi(i)}
            style={{
              fontSize: 24,
              padding: '8px 22px',
              borderRadius: 10,
              border: `2px solid ${wi === i ? C.orange : 'rgba(31,42,58,0.18)'}`,
              background: wi === i ? 'rgba(217,116,48,0.12)' : '#fffdf8',
              color: C.ink,
              cursor: 'pointer',
            }}
          >
            {w}
          </button>
        ))}
        <span style={{ fontSize: 21, color: C.muted, marginLeft: 8 }}>
          小旗数量固定 12 面，位置由词决定
        </span>
      </div>
    </div>
  );
}
