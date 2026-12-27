import React, { useState } from 'react';
import { C, text, card, useCanvas } from './qw-kit';

const CW = 1472;
const CH = 560;
const LAYERS = 32;
const FULL = new Set([6, 14, 22, 30]); // 0-based indices for the 1-based layers 7 / 15 / 23 / 31
const GX = 24;
const GY = 16;
const WIN = 8;

export function QwWindow() {
  const [layer, setLayer] = useState(8);
  const isFull = FULL.has(layer);
  const N = GX * GY; // schematic patch grid (represents any native-size patch count)
  const winCount = 64;

  const ref = useCanvas(
    (ctx) => {
      // layer strip on top
      text(ctx, '32 层 ViT', 48, 44, { size: 21, tone: C.muted });
      const sx = 48;
      const sy = 58;
      const sw = 22;
      const sh = 30;
      for (let i = 0; i < LAYERS; i += 1) {
        const x = sx + i * (sw + 3);
        const on = i === layer;
        card(ctx, x, sy, sw, sh, {
          fill: on ? C.blue : FULL.has(i) ? C.greenSoft : C.faint,
          stroke: on ? C.blue : FULL.has(i) ? 'rgba(34,141,92,0.5)' : C.line,
          radius: 6,
          width: on ? 2 : 1.2,
        });
        text(ctx, String(i + 1), x + sw / 2, sy + sh / 2 + 1, {
          size: 12,
          tone: on ? '#fff' : FULL.has(i) ? C.green : C.muted,
          align: 'center',
          baseline: 'middle',
          weight: on ? 700 : 500,
        });
      }
      text(ctx, '固定为第 7、15、23、31 层做全注意力（1-based，不是随机四层）；其余 28 层窗口注意力', 48, 122, { size: 19, tone: C.ink2 });

      // attention-area grid
      const gx0 = 48;
      const gy0 = 150;
      const cell = 17;
      const gw = GX * cell;
      const gh = GY * cell;
      card(ctx, gx0 - 8, gy0 - 8, gw + 16, gh + 16, { fill: '#fff', stroke: C.line, radius: 8 });
      for (let y = 0; y < GY; y += 1) {
        for (let x = 0; x < GX; x += 1) {
          const inWinX = Math.floor(x / WIN) === 1;
          const inWinY = Math.floor(y / WIN) === 1;
          const hot = isFull || (inWinX && inWinY);
          ctx.fillStyle = hot ? (isFull ? 'rgba(39,68,110,0.22)' : 'rgba(34,141,92,0.28)') : 'rgba(238,242,247,0.9)';
          ctx.fillRect(gx0 + x * cell + 1, gy0 + y * cell + 1, cell - 2, cell - 2);
        }
      }
      if (!isFull) {
        // outline the window
        ctx.save();
        ctx.strokeStyle = C.green;
        ctx.lineWidth = 3;
        ctx.strokeRect(gx0 + WIN * cell, gy0 + WIN * cell, WIN * cell, WIN * cell);
        ctx.restore();
        text(ctx, '一个窗口：112×112 px = 8×8 个 14px patch；每个 patch 只看这 64 个邻居', gx0, gy0 + gh + 48, { size: 19, tone: C.green, weight: 600 });
      }
      text(ctx, isFull ? '整张图互看（32 层里只有 4 层这样）' : '窗口内互看（其余 28 层）', gx0, gy0 + gh + 20, { size: 19, tone: isFull ? C.blue : C.green, weight: 600 });

      // numbers
      const rx = 880;
      const rw = 544;
      card(ctx, rx, 44, rw, 150, { fill: C.faint, stroke: 'transparent', radius: 12 });
      text(ctx, '算一笔注意力账（示意，6144 个 patch）', rx + 24, 80, { size: 21, tone: C.muted });
      text(ctx, '全注意力：N²  ≈ 37.7M 对', rx + 24, 118, { size: 24, tone: isFull ? C.blue : C.ink2, weight: 600 });
      text(ctx, '窗口注意力：N × 64 ≈ 0.39M 对', rx + 24, 152, { size: 24, tone: isFull ? C.ink2 : C.green, weight: 600 });
      text(ctx, '差 96 倍，且随图变长只线性涨', rx + 24, 180, { size: 19, tone: C.ink2 });

      card(ctx, rx, 212, rw, 120, { fill: '#fff', stroke: C.line, radius: 12 });
      text(ctx, '窗口 112×112：小于窗口的图不补边', rx + 24, 248, { size: 21, tone: C.ink, weight: 600 });
      text(ctx, '保持原分辨率直接算，不为了凑窗口而', rx + 24, 282, { size: 20, tone: C.ink2 });
      text(ctx, '把整张图补成正方形再缩回去。', rx + 24, 310, { size: 20, tone: C.ink2 });

      card(ctx, rx, 346, rw, 196, { fill: C.greenSoft, stroke: 'rgba(34,141,92,0.25)', radius: 12 });
      text(ctx, '为什么配比是 28 窗口 + 4 全局：取舍出来的（讲解）', rx + 24, 380, { size: 19, tone: C.green, weight: 700 });
      text(ctx, '全改全局：纯亏本。4 层全局 + 28 层窗口堆叠已能', rx + 24, 408, { size: 18, tone: C.ink2 });
      text(ctx, '传遍全图，再加全局只多花算力、换不来精度。', rx + 24, 432, { size: 18, tone: C.ink2 });
      text(ctx, '全改窗口：信息局部化，窗口互不相通、远处串不起来。', rx + 24, 456, { size: 18, tone: C.ink2 });
      text(ctx, '所以 28 层开窗 + 4 层看全场，是算力与信息范围的取舍。', rx + 24, 480, { size: 18, tone: C.ink2 });
      text(ctx, '论文无消融证明 4 最优；这是按信息通路与算力算的账。', rx + 24, 510, { size: 15, tone: C.muted });
    },
    [layer],
    { w: CW, h: CH },
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      <canvas ref={ref} />
      <div style={{ display: 'flex', alignItems: 'center', gap: 18, padding: '0 48px' }}>
        <span style={{ fontSize: 22, color: C.ink2 }}>看第几层</span>
        <input
          type="range"
          min={0}
          max={31}
          step={1}
          value={layer}
          onChange={(e) => setLayer(Number(e.target.value))}
          style={{ flex: 1, accentColor: C.blue }}
        />
        <span style={{ fontSize: 22, color: isFull ? C.green : C.ink, fontWeight: 700, minWidth: 150 }}>
          第 {layer + 1} 层 · {isFull ? '全注意力' : '窗口注意力'}
        </span>
      </div>
    </div>
  );
}
