import React, { useEffect, useRef, useState } from 'react';
import { C, book, box, card, plank, roundRect, setupCanvas, text } from './yolo-kit';

const W = 1440;
const H = 600;

const ROWS = [
  { tag: '文学', y: 470 },
  { tag: '教辅', y: 340 },
  { tag: '童书', y: 210 },
];
const WORDS = [
  { w: '文学', hit: true },
  { w: '教辅', hit: true },
  { w: '童书', hit: true },
  { w: '园艺', hit: false },
];
const CARD_X = 900;
const CARD_Y = 150;
const CW = 300;
const CH = 74;

export function YoloClosedShelf() {
  const ref = useRef<HTMLCanvasElement>(null);
  const [sel, setSel] = useState<string | null>(null);

  useEffect(() => {
    const ctx = setupCanvas(ref.current as HTMLCanvasElement, W, H);
    if (!ctx) return;
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = C.bg;
    ctx.fillRect(0, 0, W, H);

    const hitWord = WORDS.find((x) => x.w === sel);
    const miss = sel !== null && !hitWord?.hit;

    // 书架
    ROWS.forEach((r) => {
      plank(ctx, 70, r.y, 700, 12);
      const active = sel === r.tag;
      for (let i = 0; i < 15; i += 1) {
        const bh = 96 - ((i * 17) % 5) * 8;
        book(ctx, 86 + i * 45, r.y - bh, 38, bh, i + r.y, {
          dim: sel !== null && !active,
          glow: active && (i === 4 || i === 9) ? 0.7 : 0,
        });
      }
      text(ctx, r.tag, 792, r.y + 9, { size: 24, tone: active ? C.blue : C.muted, weight: active ? '700' : '' });
      ctx.fillStyle = active ? C.blue : 'rgba(104,119,143,0.45)';
      ctx.fillRect(786, r.y - 6, 3, 24);
      if (active) {
        box(ctx, 86 + 4 * 45 - 6, r.y - 96 - 6, 50, 104, { tone: C.green, lw: 3 });
        box(ctx, 86 + 9 * 45 - 6, r.y - 96 - 6, 50, 104, { tone: C.green, lw: 3 });
      }
    });
    text(ctx, '架上的分类牌是固定的：说得出名字才取得到', 70, 548, { size: 22, tone: C.muted });

    // 读者的词
    text(ctx, '读者报的词', CARD_X, 112, { size: 24, tone: C.ink, weight: '600' });
    WORDS.forEach((it, i) => {
      const x = CARD_X;
      const y = CARD_Y + i * 96;
      const on = sel === it.w;
      card(ctx, x, y, CW, CH, it.w, { on, tone: on ? (it.hit ? C.green : C.red) : C.line });
      if (!it.hit && on) {
        ctx.save();
        ctx.strokeStyle = C.red;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(x + CW - 46, y + 22);
        ctx.lineTo(x + CW - 18, y + 50);
        ctx.moveTo(x + CW - 18, y + 22);
        ctx.lineTo(x + CW - 46, y + 50);
        ctx.stroke();
        ctx.restore();
      }
    });

    // 反馈
    if (sel) {
      ctx.fillStyle = miss ? 'rgba(196,63,82,0.08)' : 'rgba(34,141,92,0.08)';
      roundRect(ctx, 860, 540, 500, 52, 8);
      ctx.fill();
      text(
        ctx,
        miss ? '三排书架都没有这个词——不是找得慢，是词表里没有' : `这个词在词表里：${sel} 那一排被框了出来`,
        884,
        574,
        { size: 21, tone: miss ? C.red : C.green, weight: '600' },
      );
    }
  }, [sel]);

  const onClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - r.left) * (W / r.width);
    const y = (e.clientY - r.top) * (H / r.height);
    if (x < CARD_X || x > CARD_X + CW) return;
    const i = Math.floor((y - CARD_Y) / 96);
    if (i >= 0 && i < WORDS.length) setSel(WORDS[i].w);
  };

  return <canvas ref={ref} onClick={onClick} style={{ cursor: 'pointer' }} />;
}
