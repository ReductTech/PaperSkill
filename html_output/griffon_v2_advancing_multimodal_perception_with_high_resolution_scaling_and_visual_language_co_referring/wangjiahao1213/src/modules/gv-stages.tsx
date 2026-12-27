import React, { useState } from 'react';
import { C, text, card, wrap, useCanvas } from './gv-kit';

const CW = 1472;
const CH = 600;

const UNITS = ['高分辨率视觉编码器', '区域编码器', '投影器', 'LLM'];
const STAGES = [
  {
    no: 'I',
    name: '视觉-语言对齐',
    data: '558K 图文对',
    purpose: '先把高分辨率特征接到词空间上，只练那台缩印机。',
    train: [false, false, true, false],
    note: '编码器与 LLM 冻结；本阶段没有视觉提示，所以区域编码器也不参与。',
  },
  {
    no: 'II',
    name: '共同指代预训练',
    data: '12M 多任务实例',
    purpose: '整机开练：定位、计数、指代一起学。',
    train: [true, false, true, true],
    note: '区域编码器保持冻结，其余全部更新；文本指代与视觉指代数据同时进。',
  },
  {
    no: 'III',
    name: '指令微调',
    data: '近 900K 指令',
    purpose: '学会听懂不同的问法，同时不把视觉部分练坏。',
    train: [false, false, true, true],
    note: '高分辨率编码器与区域编码器都冻结，只训 LLM 与投影器。',
  },
];

export function GvStages() {
  const [sel, setSel] = useState(0);
  const ref = useCanvas(
    (ctx) => {
      const mx = 64;
      const my = 54;
      const colW = 172;
      const rowH = 108;

      // header
      UNITS.forEach((u, i) => {
        const lines = wrap(ctx, u, colW - 4, 16, 500);
        lines.slice(0, 3).forEach((ln, k) => {
          text(ctx, ln, mx + 104 + i * colW, my + 8 + k * 22, {
            size: 16,
            tone: C.ink2,
            align: 'center',
          });
        });
      });

      STAGES.forEach((st, r) => {
        const y = my + 78 + r * rowH;
        const on = r === sel;
        if (on) {
          card(ctx, mx - 6, y - 12, 96 + 4 * colW + 6, rowH - 20, {
            fill: 'rgba(39,68,110,0.05)',
            stroke: 'transparent',
            radius: 10,
          });
        }
        text(ctx, st.no, mx + 24, y + 44, { size: 34, tone: on ? C.blue : C.muted, weight: 700 });
        text(ctx, st.data, mx + 24, y + 72, { size: 17, tone: C.muted });

        st.train.forEach((t, c) => {
          const cx = mx + 104 + c * colW + colW / 2 - 62;
          const cy = y + 8;
          if (t) {
            card(ctx, cx, cy, 124, 52, { fill: C.green, stroke: 'transparent', radius: 8 });
            text(ctx, '训练', cx + 62, cy + 34, {
              size: 22,
              tone: '#fff',
              align: 'center',
              weight: 600,
            });
          } else {
            card(ctx, cx, cy, 124, 52, {
              fill: '#f1f4f9',
              stroke: 'rgba(104,119,143,0.35)',
              radius: 8,
              dash: [5, 4],
            });
            text(ctx, '冻结', cx + 62, cy + 34, {
              size: 22,
              tone: C.muted,
              align: 'center',
            });
          }
        });
      });

      // legend
      text(ctx, '实心＝这一阶段参数在更新；虚线＝保持不动', mx, my + 78 + 3 * rowH + 24, {
        size: 20,
        tone: C.muted,
      });

      // ---- detail panel
      const st = STAGES[sel];
      const px = 840;
      card(ctx, px, 20, 596, 492, { fill: '#fff', stroke: C.blue, width: 2, radius: 12 });
      text(ctx, `阶段 ${st.no}`, px + 28, 62, { size: 24, tone: C.blue, weight: 600 });
      text(ctx, st.name, px + 28, 110, { size: 34, tone: C.ink, weight: 700 });
      text(ctx, st.data, px + 28, 150, { size: 26, tone: C.blue, weight: 600 });

      const pl = wrap(ctx, st.purpose, 540, 26, 500);
      pl.slice(0, 2).forEach((ln, i) => text(ctx, ln, px + 28, 200 + i * 34, { size: 26, tone: C.ink2 }));

      card(ctx, px + 28, 282, 540, 176, { fill: C.faint, stroke: C.line, radius: 10 });
      text(ctx, '这一阶段冻结了什么', px + 48, 318, { size: 20, tone: C.muted });
      const nl = wrap(ctx, st.note, 490, 22, 500);
      nl.slice(0, 3).forEach((ln, i) => text(ctx, ln, px + 48, 354 + i * 30, { size: 22, tone: C.ink2 }));

      text(ctx, '三个阶段都用同一套位置编码插值方式，不换编码器。', px + 28, 488, {
        size: 22,
        tone: C.muted,
      });

      // bottom hint
      text(ctx, '点左侧任意一行，看这一阶段在做什么', 64, 556, { size: 22, tone: C.muted });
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
        const r = Math.floor((y - 132) / 108);
        if (r >= 0 && r < 3) setSel(r);
      }}
      style={{ cursor: 'pointer' }}
    />
  );
}
