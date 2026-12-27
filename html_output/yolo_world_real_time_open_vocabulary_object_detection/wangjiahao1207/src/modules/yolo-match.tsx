import React, { useEffect, useRef, useState } from 'react';
import { SymbolHint } from '../components/SymbolHint';
import { C, book, box, roundRect, setupCanvas, text } from './yolo-kit';

const W = 1440;
const H = 440;

const WORDS = ['园艺', '文学', '童书'];
// 教学用的固定嵌入（4 维），不代表论文权重
const WV = [
  [0.9, 0.2, -0.3, 0.1],
  [-0.2, 0.85, 0.3, -0.1],
  [0.1, -0.3, 0.8, 0.45],
];
const BV = [
  [0.86, 0.18, -0.22, 0.05],
  [-0.18, 0.8, 0.26, -0.05],
  [0.08, -0.26, 0.76, 0.5],
];

const ALPHA = 12;
const BETA = 0;
const BOOK_X = [160, 470, 780];
const BOOK_Y = 250;

function norm(v: number[]) {
  const n = Math.hypot(...v) || 1;
  return v.map((x) => x / n);
}
function dot(a: number[], b: number[]) {
  return a.reduce((s, x, i) => s + x * b[i], 0);
}

export function YoloMatch() {
  const ref = useRef<HTMLCanvasElement>(null);
  const [cx, setCx] = useState(470);
  const [dragging, setDragging] = useState(false);

  useEffect(() => {
    const ctx = setupCanvas(ref.current as HTMLCanvasElement, W, H);
    if (!ctx) return;
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = C.bg;
    ctx.fillRect(0, 0, W, H);

    // 桌面
    ctx.fillStyle = 'rgba(146,64,14,0.08)';
    roundRect(ctx, 60, 300, 860, 24, 8);
    ctx.fill();

    // 最近的一本
    let k = 0;
    let bd = Infinity;
    BOOK_X.forEach((bx, i) => {
      const d = Math.abs(bx + 45 - cx);
      if (d < bd) {
        bd = d;
        k = i;
      }
    });

    BOOK_X.forEach((bx, i) => {
      book(ctx, bx, BOOK_Y - 150, 90, 150, i + 2, { dim: false, glow: i === k ? 0.18 : 0 });
      text(ctx, WORDS[i], bx + 45, BOOK_Y + 34, { size: 20, tone: i === k ? C.ink : C.muted, align: 'center' });
    });

    // 取书框（可拖）
    const offset = Math.min(1, Math.abs(cx - (BOOK_X[k] + 45)) / 160);
    box(ctx, cx - 62, BOOK_Y - 168, 124, 178, { tone: C.green, label: '取书框', lw: 3 });

    // 相似度
    const e = norm(BV[k].map((v, i) => (i === 0 ? v - offset * 0.5 : v + offset * (i === 2 ? 0.45 : 0.1))));
    const logits = WV.map((w) => ALPHA * dot(e, norm(w)) + BETA);
    const mx = Math.max(...logits);
    const exps = logits.map((l) => Math.exp(l - mx));
    const sum = exps.reduce((a, b) => a + b, 0);
    const probs = exps.map((v) => v / sum);
    const top = probs.indexOf(Math.max(...probs));

    const px = 960;
    text(ctx, '这一框和三个词有多像', px, 66, { size: 24, tone: C.ink, weight: '600' });
    probs.forEach((p, i) => {
      const y = 110 + i * 62;
      text(ctx, WORDS[i], px, y + 22, { size: 21, tone: i === top ? C.ink : C.muted });
      ctx.fillStyle = 'rgba(39,68,110,0.08)';
      roundRect(ctx, px + 90, y, 300, 26, 5);
      ctx.fill();
      ctx.fillStyle = i === top ? C.green : 'rgba(39,68,110,0.32)';
      roundRect(ctx, px + 90, y, Math.max(4, 300 * p), 26, 5);
      ctx.fill();
      text(ctx, `${(p * 100).toFixed(0)}%`, px + 400, y + 21, { size: 21, tone: i === top ? C.green : C.muted, weight: '600' });
    });

    text(ctx, `偏离 ${(offset * 100).toFixed(0)}%`, px, 330, { size: 22, tone: offset > 0.45 ? C.red : C.muted });
    text(ctx, offset > 0.45 ? '框一偏，"园艺"的分数就被别的词抢走' : '框贴住那本书时，正确的词得分最高', px, 366, {
      size: 20,
      tone: offset > 0.45 ? C.red : C.green,
    });
  }, [cx]);

  const pos = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    return (e.clientX - r.left) * (W / r.width);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <canvas
        ref={ref}
        style={{ cursor: dragging ? 'grabbing' : 'grab', touchAction: 'none' }}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          setDragging(true);
          setCx(pos(e));
        }}
        onPointerMove={(e) => {
          if (dragging) setCx(pos(e));
        }}
        onPointerUp={() => setDragging(false)}
        onPointerCancel={() => setDragging(false)}
      />
      <div style={{ display: 'flex', gap: 18, alignItems: 'center', flexWrap: 'wrap' }}>
        <span style={{ fontSize: 26, color: C.ink }}>
          s<sub>k,j</sub> = <SymbolHint meaning="可学习的缩放因子">α</SymbolHint> · L2(
          <SymbolHint meaning="第 k 个框的对象嵌入">e<sub>k</sub></SymbolHint>) · L2(
          <SymbolHint meaning="第 j 个词的文本嵌入">w<sub>j</sub></SymbolHint>)<sup>⊤</sup> +{' '}
          <SymbolHint meaning="可学习的偏移因子">β</SymbolHint>
        </span>
        <span style={{ fontSize: 20, color: C.muted }}>拖动绿框到某本书上，看三个词的得分怎么变</span>
      </div>
    </div>
  );
}
