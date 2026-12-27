import React, { useState } from 'react';
import { C, text, card, wrap, measure, useCanvas } from './gv-kit';

const CW = 1472;
const CH = 530;

const BOXES: { k: string; b: number[] }[] = [
  { k: 'chair', b: [0.561, 0.512, 0.648, 0.753] },
  { k: 'chair', b: [0.454, 0.512, 0.551, 0.743] },
  { k: 'chair', b: [0.646, 0.523, 0.693, 0.714] },
  { k: 'chair', b: [0.496, 0.515, 0.53, 0.542] },
  { k: 'plant', b: [0.37, 0.335, 0.409, 0.498] },
  { k: 'person', b: [0.645, 0.37, 0.728, 0.694] },
];

export function GvNoHead() {
  const [n, setN] = useState(12);
  const [k, setK] = useState(2);
  const shown = BOXES.slice(0, k);
  const text0 = shown.map((b) => `${b.k}-[${b.b.map((v) => v.toFixed(3)).join(', ')}]`).join(' & ');

  const ref = useCanvas(
    (ctx) => {
      // ---------------- left: fixed slots
      card(ctx, 40, 4, 700, 448, { fill: '#fff', stroke: C.line, radius: 12 });
      text(ctx, '检测器：先排好 N 个槽位', 64, 44, { size: 22, tone: C.muted });
      text(ctx, `N = ${n}`, 64, 84, { size: 30, tone: C.blue, weight: 700 });

      const cols = 8;
      const sw = 76;
      const sh = 54;
      const gx = 64;
      const gy = 104;
      const gap = 8;
      for (let i = 0; i < n; i += 1) {
        const cx = gx + (i % cols) * (sw + gap);
        const cy = gy + Math.floor(i / cols) * (sh + 10);
        const used = i < BOXES.length;
        card(ctx, cx, cy, sw, sh, {
          fill: used ? C.blueSoft : '#fbfcfe',
          stroke: used ? 'rgba(39,68,110,0.4)' : 'rgba(104,119,143,0.3)',
          dash: used ? undefined : [4, 4],
          radius: 6,
          width: 1.1,
        });
        if (used) {
          ctx.save();
          ctx.strokeStyle = C.blue;
          ctx.lineWidth = 1.3;
          ctx.strokeRect(cx + 12, cy + 16, 30, 20);
          ctx.restore();
          text(ctx, '0.8', cx + 48, cy + 24, { size: 13, tone: C.orange, weight: 600 });
          text(ctx, '分', cx + 48, cy + 42, { size: 12, tone: C.muted });
        }
      }

      const miss = Math.max(0, BOXES.length - n);
      const idle = Math.max(0, n - BOXES.length);
      text(ctx, `图里其实有 ${BOXES.length} 个目标`, 64, 330, { size: 21, tone: C.ink2 });
      text(ctx, miss > 0 ? `漏掉 ${miss} 个：槽位不够，多出来的目标没地方放` : `空转 ${idle} 个槽位：填不满，白算`, 64, 366, {
        size: 21,
        tone: miss > 0 ? C.red : C.muted,
      });
      text(ctx, '每个槽位还得自带一个置信度，才能排序、才能卡阈值。', 64, 402, { size: 20, tone: C.muted });

      // ---------------- right: one sentence, stop when done
      card(ctx, 780, 4, 652, 448, { fill: '#fff', stroke: C.line, radius: 12 });
      text(ctx, '生成式：一句一句念，念完就停', 804, 44, { size: 22, tone: C.muted });

      card(ctx, 804, 64, 604, 116, { fill: C.faint, stroke: 'transparent', radius: 8 });
      const lines = wrap(ctx, text0 || '（还没开口）', 572, 16, 500);
      lines.slice(0, 4).forEach((ln, i) => text(ctx, ln, 820, 94 + i * 22, { size: 16, tone: C.ink }));

      // thumbnail
      const sx = 804;
      const sy = 196;
      const sw2 = 268;
      const sh2 = 146;
      card(ctx, sx, sy, sw2, sh2, { fill: C.paper, stroke: C.line, radius: 8 });
      shown.forEach((b) => {
        ctx.save();
        ctx.strokeStyle = C.green;
        ctx.lineWidth = 1.8;
        ctx.strokeRect(sx + b.b[0] * sw2, sy + b.b[1] * sh2, (b.b[2] - b.b[0]) * sw2, (b.b[3] - b.b[1]) * sh2);
        ctx.restore();
      });
      if (!shown.length) {
        text(ctx, '还没念出第一个框', sx + sw2 / 2, sy + sh2 / 2 + 6, { size: 17, tone: C.muted, align: 'center' });
      }

      const rx = 1096;
      text(ctx, `已念 ${k} 个`, rx, 224, { size: 24, tone: C.green, weight: 700 });
      text(ctx, '没有 N：', rx, 264, { size: 21, tone: C.muted });
      text(ctx, '框数是内容决定的', rx, 292, { size: 21, tone: C.ink2 });
      text(ctx, '没有阈值：', rx, 330, { size: 21, tone: C.muted });
      text(ctx, '顺序就是优先级', rx, 358, { size: 21, tone: C.ink2 });
      text(ctx, k >= BOXES.length ? '已经念完，停在最后一个 ]。' : '再念一个，句子就长一格。', rx, 404, {
        size: 19,
        tone: k >= BOXES.length ? C.green : C.orange,
      });

      // ---------------- takeaway
      card(ctx, 40, 462, 1392, 58, { fill: C.faint, stroke: C.line, radius: 10 });
      text(ctx, '槽位是“先有位置再找内容”，句子是“找到内容才写位置”：这是两者最根本的差别。', 64, 500, {
        size: 23,
        tone: C.ink2,
      });
    },
    [n, k],
    { w: CW, h: CH },
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      <canvas ref={ref} />
      <div style={{ display: 'flex', alignItems: 'center', gap: 18, padding: '0 48px' }}>
        <span style={{ fontSize: 22, color: C.ink2, minWidth: 76 }}>槽位数 N</span>
        <input
          type="range"
          min={4}
          max={24}
          step={1}
          value={n}
          onChange={(e) => setN(Number(e.target.value))}
          style={{ width: 460, accentColor: C.blue }}
        />
        <button
          onClick={() => setK((v) => (v >= BOXES.length ? 0 : v + 1))}
          style={{
            fontSize: 22,
            padding: '6px 22px',
            borderRadius: 20,
            border: `1.5px solid ${C.green}`,
            background: C.green,
            color: '#fff',
            cursor: 'pointer',
            fontWeight: 600,
          }}
        >
          {k >= BOXES.length ? '重念一遍' : '念下一个框'}
        </button>
        <span style={{ fontSize: 20, color: C.muted }}>右边不用调 N，框数由句子里写了几个决定</span>
      </div>
    </div>
  );
}
