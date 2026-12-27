import React, { useEffect, useRef, useState } from 'react';
import { SymbolHint } from '../components/SymbolHint';
import { C, book, card, lampCone, plank, roundRect, setupCanvas, text } from './yolo-kit';

const W = 1440;
const H = 430;

const ROWS = [372, 286, 200];
const BOOK_X = 70;
const BOOK_W = 42;
const BOOK_GAP = 52;
const N = 13;

export function YoloTcsp() {
  const ref = useRef<HTMLCanvasElement>(null);
  const [pos, setPos] = useState(0.42);
  const [on, setOn] = useState(true);

  const lampX = BOOK_X + 20 + pos * ((N - 1) * BOOK_GAP);

  useEffect(() => {
    const ctx = setupCanvas(ref.current as HTMLCanvasElement, W, H);
    if (!ctx) return;
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = C.bg;
    ctx.fillRect(0, 0, W, H);

    const gate = (i: number) => {
      if (!on) return 1;
      const bx = BOOK_X + 20 + i * BOOK_GAP;
      const d = (bx - lampX) / 150;
      return Math.exp(-d * d);
    };

    ROWS.forEach((y, ri) => {
      plank(ctx, 50, y, 800, 10);
      for (let i = 0; i < N; i += 1) {
        const bh = 74 - ((i * 23) % 4) * 8;
        const g = gate(i);
        book(ctx, BOOK_X + i * BOOK_GAP, y - bh, BOOK_W, bh, i + ri * 4, {
          glow: g * 0.85,
          dim: on && g < 0.22,
        });
      }
    });

    if (on) {
      lampCone(ctx, lampX, 404, 92, 232, 0.85);
      // 门控曲线
      ctx.save();
      ctx.strokeStyle = C.orange;
      ctx.lineWidth = 3;
      ctx.beginPath();
      for (let i = 0; i < N; i += 0.2) {
        const x = BOOK_X + 20 + i * BOOK_GAP;
        const d = (x - lampX) / 150;
        const g = Math.exp(-d * d);
        const yy = 410 - g * 42;
        if (i === 0) ctx.moveTo(x, yy);
        else ctx.lineTo(x, yy);
      }
      ctx.stroke();
      ctx.restore();
      text(ctx, '门控强度 δ(·) ∈ (0,1]，越亮越相关', 60, 62, { size: 19, tone: C.orange });
    } else {
      text(ctx, '词没接进来：所有位置权重相同', 60, 62, { size: 19, tone: C.red });
    }

    // 右侧：词卡 + 公式 + 读数
    text(ctx, '读者手里的词', 940, 74, { size: 22, tone: C.muted });
    card(ctx, 940, 92, 250, 70, '园艺', { on: on, tone: on ? C.orange : C.line });

    const gs = Array.from({ length: N }, (_, i) => gate(i));
    const mx = Math.max(...gs);
    const hot = gs.filter((g) => g > 0.5).length;

    text(ctx, on ? `最强 ${mx.toFixed(2)}` : '全为 1.00', 940, 210, { size: 28, tone: C.ink, weight: '700' });
    text(ctx, on ? `${hot} 本书被这个词提亮` : '没有谁更相关', 940, 248, { size: 22, tone: C.muted });

    // 柱状门控
    gs.forEach((g, i) => {
      const x = 940 + i * 34;
      const hgt = 150 * (on ? g : 0.15);
      ctx.fillStyle = on ? (g > 0.5 ? C.orange : 'rgba(240,126,71,0.35)') : 'rgba(104,119,143,0.3)';
      roundRect(ctx, x, 390 - hgt, 24, hgt, 4);
      ctx.fill();
    });
    text(ctx, '同一句话在 13 个位置上的门控值', 940, 414, { size: 16, tone: C.muted });
  }, [pos, on, lampX]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      <canvas ref={ref} />
      <div style={{ display: 'flex', gap: 20, alignItems: 'center', flexWrap: 'wrap' }}>
        <span style={{ fontSize: 22, color: C.ink }}>词卡位置</span>
        <input
          type="range"
          min={0}
          max={100}
          value={pos * 100}
          onChange={(e) => setPos(Number(e.target.value) / 100)}
          style={{ flex: 1, minWidth: 280, maxWidth: 520, accentColor: C.orange }}
        />
        <button
          onClick={() => setOn((v) => !v)}
          style={{
            fontSize: 22,
            padding: '8px 18px',
            borderRadius: 10,
            border: `2px solid ${on ? C.orange : 'rgba(33,50,74,0.18)'}`,
            background: on ? 'rgba(240,126,71,0.12)' : '#fffdf8',
            color: C.ink,
            cursor: 'pointer',
          }}
        >
          文本引导：{on ? '开' : '关'}
        </button>
      </div>
      <div style={{ fontSize: 27, color: C.ink, lineHeight: 1.25 }}>
        <SymbolHint meaning="第 l 层的图像特征，H×W×D">X</SymbolHint>
        <sub>l</sub>′ = <SymbolHint meaning="第 l 层图像特征">X</SymbolHint>
        <sub>l</sub> · δ( max<sub>j∈{'{'}1..C{'}'}</sub>(
        <SymbolHint meaning="第 l 层图像特征">X</SymbolHint>
        <sub>l</sub>
        <SymbolHint meaning="第 j 个词的文本嵌入，D 维">W</SymbolHint>
        <sub>j</sub>
        <sup>⊤</sup>)<sup>⊤</sup> )
      </div>
      <div style={{ fontSize: 18, color: C.muted }}>
        每个位置先算它跟哪个词最像，相似度过一次 sigmoid 当开关，再乘回自己的特征。
      </div>
    </div>
  );
}
