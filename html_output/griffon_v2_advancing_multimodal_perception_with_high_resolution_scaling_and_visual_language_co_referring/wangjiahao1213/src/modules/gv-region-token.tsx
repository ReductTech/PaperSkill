import React, { useState } from 'react';
import { C, text, card, arrow, wrap, measure, useCanvas } from './gv-kit';

const CW = 1472;
const CH = 540;

export function GvRegionToken() {
  const [mode, setMode] = useState<'cls' | 'patch'>('cls');
  const cls = mode === 'cls';
  const slots = cls ? 1 : 256;

  const ref = useCanvas(
    (ctx) => {
      // ---- sample photo
      const ax = 40;
      card(ctx, ax, 6, 300, 300, { fill: '#fbfcfe', stroke: C.line, radius: 12 });
      text(ctx, '用户递的样品', ax + 24, 44, { size: 22, tone: C.muted });
      card(ctx, ax + 48, 64, 204, 168, { fill: C.paper, stroke: 'rgba(232,116,60,0.5)', radius: 8 });
      // a shelf patch with one highlighted object
      for (let i = 0; i < 4; i += 1) {
        ctx.fillStyle = 'rgba(166,152,120,0.35)';
        ctx.fillRect(ax + 62, 80 + i * 40, 176, 26);
      }
      ctx.save();
      ctx.strokeStyle = C.orange;
      ctx.lineWidth = 3;
      ctx.strokeRect(ax + 120, 96, 64, 50);
      ctx.restore();
      text(ctx, '224 × 224 输入', ax + 150, 264, { size: 21, tone: C.ink, align: 'center', weight: 600 });
      text(ctx, '16 × 16 = 256 个 patch', ax + 150, 292, { size: 20, tone: C.muted, align: 'center' });

      arrow(ctx, ax + 306, 156, ax + 344, 156, C.ink2, 2.4, 9);

      // ---- region encoder
      const bx = 392;
      card(ctx, bx, 6, 388, 300, { fill: '#fff', stroke: C.line, radius: 12 });
      text(ctx, '区域编码器', bx + 24, 44, { size: 22, tone: C.muted });
      text(ctx, 'EVA-CLIP-L/14', bx + 24, 78, { size: 24, tone: C.ink, weight: 600 });

      // patch grid -> one highlighted cell (CLS path) or all cells (patch path)
      const gx = bx + 40;
      const gy = 88;
      const cs = 11;
      for (let i = 0; i < 16; i += 1) {
        for (let j = 0; j < 16; j += 1) {
          const on = !cls;
          ctx.fillStyle = on ? 'rgba(232,116,60,0.45)' : 'rgba(39,68,110,0.10)';
          ctx.fillRect(gx + i * cs, gy + j * cs, cs - 1.2, cs - 1.2);
        }
      }
      if (cls) {
        ctx.save();
        ctx.strokeStyle = C.orange;
        ctx.lineWidth = 3;
        ctx.strokeRect(gx - 3, gy - 3, cs + 3, cs + 3);
        ctx.restore();
        text(ctx, '[CLS]', gx + cs + 14, gy + 14, { size: 20, tone: C.orange, weight: 700 });
      }

      text(ctx, cls ? '只留 [CLS]：1 个向量' : '全部 patch：256 个向量', bx + 24, 292, {
        size: 22,
        tone: cls ? C.orange : C.red,
        weight: 600,
      });

      arrow(ctx, bx + 394, 156, bx + 432, 156, C.ink2, 2.4, 9);

      // ---- sequence
      const sx = 848;
      card(ctx, sx, 6, 584, 300, { fill: '#fff', stroke: C.line, radius: 12 });
      text(ctx, '拼进指令序列', sx + 24, 44, { size: 22, tone: C.muted });
      const tx = sx + 24;
      const ty = 74;
      // text tokens before
      for (let i = 0; i < 7; i += 1) {
        card(ctx, tx + i * 40, ty, 34, 40, { fill: 'rgba(39,68,110,0.10)', stroke: 'transparent', radius: 6 });
      }
      // region slot
      if (cls) {
        card(ctx, tx + 7 * 40 + 6, ty, 46, 40, { fill: C.orange, stroke: 'transparent', radius: 6 });
        text(ctx, 'R', tx + 7 * 40 + 29, ty + 28, { size: 22, tone: '#fff', align: 'center', weight: 700 });
      } else {
        for (let i = 0; i < 8; i += 1) {
          card(ctx, tx + 7 * 40 + 6 + i * 18, ty, 15, 40, {
            fill: 'rgba(232,116,60,0.55)',
            stroke: 'transparent',
            radius: 3,
          });
        }
      }
      // text tokens after
      const afterX = tx + 7 * 40 + 6 + (cls ? 46 : 8 * 18) + 10;
      for (let i = 0; i < 4; i += 1) {
        card(ctx, afterX + i * 40, ty, 34, 40, { fill: 'rgba(39,68,110,0.10)', stroke: 'transparent', radius: 6 });
      }
      const seg1 = 'Find all objects similar to';
      const seg2 = '<region>';
      const seg3 = ' in the image?';
      const w1 = measure(ctx, seg1, 22, 500);
      const w2 = measure(ctx, seg2, 22, 700);
      text(ctx, seg1, tx, 152, { size: 22, tone: C.ink });
      text(ctx, seg2, tx + w1 + 4, 152, { size: 22, tone: C.orange, weight: 700 });
      text(ctx, seg3, tx + w1 + w2 + 8, 152, { size: 22, tone: C.ink });

      text(ctx, `这一个位置占 ${slots} 个 token`, sx + 24, 216, {
        size: 26,
        tone: cls ? C.orange : C.red,
        weight: 600,
      });
      text(
        ctx,
        cls ? '整条指令约 40 个位置，样品只占 1 个' : '光样品就吃掉 256 个位置，指令本身的预算被挤掉',
        sx + 24,
        250,
        { size: 20, tone: C.muted },
      );
      text(ctx, cls ? '省下的位置留给长输出' : '信息更全，但"找同类"这件事被细节淹没', sx + 24, 280, {
        size: 20,
        tone: cls ? C.green : C.red,
      });

      // ---- explanation
      card(ctx, 40, 318, 1392, 212, { fill: '#fff', stroke: C.line, radius: 12 });
      text(ctx, cls ? '为什么论文只取 [CLS]' : '如果整块都塞进去会怎样', 64, 362, {
        size: 32,
        tone: cls ? C.green : C.red,
        weight: 700,
      });
      const body = cls
        ? [
            'CLIP 的 [CLS] 在十亿级实例上预训练过，代表的是"这一类东西"，不是"这一块像素"。',
            '用它做指代，等于说"找和它同类的东西"；换一张图、换一个角度，指代依然稳。',
          ]
        : [
            '全部 patch 保留了纹理与位置细节，但 256 个位置会挤占指令与输出的预算。',
            '更麻烦的是像素级细节会让指代变"具体"：它记住的是这一块的表面，而不是这一类。',
          ];
      body.forEach((b, i) => {
        const lines = wrap(ctx, b, 1310, 26, 500);
        lines.slice(0, 2).forEach((ln, k) => {
          text(ctx, ln, 64, 400 + i * 42 + k * 30, { size: 26, tone: C.ink2 });
        });
      });
      text(ctx, '论文原话：丢掉其余 token，只用 [CLS] 表示这个物体，从而在类别层面指代。', 64, 504, {
        size: 22,
        tone: C.muted,
      });
    },
    [mode],
    { w: CW, h: CH },
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      <canvas ref={ref} />
      <div style={{ display: 'flex', alignItems: 'center', gap: 18, padding: '0 48px' }}>
        <span style={{ fontSize: 24, color: C.ink2 }}>样品怎么进序列</span>
        <button
          onClick={() => setMode('cls')}
          style={{
            fontSize: 24,
            padding: '5px 22px',
            borderRadius: 22,
            border: `1.5px solid ${cls ? C.orange : C.line}`,
            background: cls ? C.orange : '#fff',
            color: cls ? '#fff' : C.ink2,
            cursor: 'pointer',
            fontWeight: cls ? 600 : 500,
          }}
        >
          只取 [CLS]（论文）
        </button>
        <button
          onClick={() => setMode('patch')}
          style={{
            fontSize: 24,
            padding: '5px 22px',
            borderRadius: 22,
            border: `1.5px solid ${!cls ? C.red : C.line}`,
            background: !cls ? C.red : '#fff',
            color: !cls ? '#fff' : C.ink2,
            cursor: 'pointer',
            fontWeight: !cls ? 600 : 500,
          }}
        >
          全部 patch
        </button>
      </div>
    </div>
  );
}
