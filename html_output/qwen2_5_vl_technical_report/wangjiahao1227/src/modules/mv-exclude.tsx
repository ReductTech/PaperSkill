import React, { useState } from 'react';
import { C, text, card, dot, caliper, hRuler, useCanvas, W, H } from './mv-kit';

const ITEMS = [
  { q: '① 脚本逻辑？', how: '坐标顺序、画框位置', ok: '排除：坐标顺序一致，画框也对得上数字' },
  { q: '② 解析出错？', how: '输出数值的像素量纲', ok: '排除：预测值与真值同为像素量纲，无缩放错位' },
  { q: '③ 偶然抖动？', how: '重跑同一条输入', ok: '排除：两次重跑预测一致，不是偶然' },
];

/** s04 — rule out experimental error step by step before blaming the model. */
export function MvExclude() {
  const [step, setStep] = useState(0);

  const ref = useCanvas(
    (ctx) => {
      // checklist card
      card(ctx, 40, 26, 700, 448, { fill: C.paper, stroke: C.line, radius: 14 });
      text(ctx, '排除法：先把「实验做错了」排干净', 66, 68, { size: 22, tone: C.ink, weight: 700 });

      ITEMS.forEach((it, i) => {
        const y = 92 + i * 122;
        const done = step > i;
        card(ctx, 62, y, 656, 106, {
          fill: '#fff',
          stroke: done ? 'rgba(34,141,92,0.45)' : C.line,
          radius: 12,
          width: done ? 2 : 1.4,
        });
        // status icon
        dot(ctx, 96, y + 56, 19, done ? C.green : 'rgba(104,119,143,0.18)');
        text(ctx, done ? '✓' : String(i + 1), 96, y + 57, { size: done ? 22 : 20, tone: done ? '#fff' : C.muted, align: 'center', baseline: 'middle', weight: 700 });
        text(ctx, it.q, 128, y + 38, { size: 22, tone: done ? C.green : C.ink, weight: 700 });
        text(ctx, done ? it.ok : `怎么查：${it.how}`, 128, y + 72, { size: 17, tone: done ? C.ink2 : C.muted });
        if (done) {
          card(ctx, 596, y + 14, 106, 30, { fill: C.greenSoft, stroke: 'rgba(34,141,92,0.4)', radius: 15 });
          text(ctx, '已排除', 649, y + 34, { size: 16, tone: C.green, align: 'center', weight: 700 });
        } else {
          card(ctx, 596, y + 14, 106, 30, { fill: C.faint, stroke: C.line, radius: 15 });
          text(ctx, '待查', 649, y + 34, { size: 16, tone: C.muted, align: 'center', weight: 600 });
        }
      });

      // right panel
      const rx = 790;
      card(ctx, rx, 26, 640, 448, { fill: '#fff', stroke: C.line, radius: 14 });
      text(ctx, '排除了工具，剩下的就是模型', rx + 28, 70, { size: 22, tone: C.ink, weight: 700 });
      // ruler visual with caliper sweep
      hRuler(ctx, rx + 28, 100, 584, 600, { h: 28, step: 50, labelStep: 100, fontSize: 13, tone: C.woodDark });
      caliper(ctx, rx + 28 + (120 / 600) * 584, 168, ((360 - 120) / 600) * 584, C.blue, { label: '真值宽 240', size: 16 });
      text(ctx, `已排除 ${step} / 3 项`, rx + 28, 232, { size: 26, tone: step === 3 ? C.green : C.blue, weight: 700 });

      if (step < 3) {
        text(ctx, `还剩 ${3 - step} 项没排除完，先别急着怪模型。`, rx + 28, 276, { size: 19, tone: C.muted });
        text(ctx, '每排除一项，左边那行就点亮。', rx + 28, 308, { size: 18, tone: C.muted });
      } else {
        card(ctx, rx + 28, 256, 584, 118, { fill: C.greenSoft, stroke: 'rgba(34,141,92,0.45)', radius: 12 });
        text(ctx, '结论', rx + 48, 288, { size: 17, tone: C.green, weight: 700 });
        text(ctx, '这是模型的真实偏差，', rx + 48, 326, { size: 26, tone: C.green, weight: 700 });
        text(ctx, '不是实验 bug。', rx + 48, 360, { size: 26, tone: C.green, weight: 700 });
        text(ctx, '接下来要问：偏差往哪偏、跟什么有关？', rx + 28, 420, { size: 19, tone: C.ink2 });
        text(ctx, '（此处结论仅指本实验设置：800×600 测试图，作者实测）', rx + 28, 452, { size: 15, tone: C.muted });
      }
    },
    [step],
    { w: W, h: H },
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      <canvas ref={ref} />
      <div style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '0 48px' }}>
        <button
          onClick={() => setStep((s) => Math.min(3, s + 1))}
          disabled={step === 3}
          style={{
            fontSize: 20,
            padding: '7px 28px',
            borderRadius: 20,
            border: `1.5px solid ${step === 3 ? C.line : C.blue}`,
            background: step === 3 ? C.faint : C.blue,
            color: step === 3 ? C.muted : '#fff',
            cursor: step === 3 ? 'default' : 'pointer',
            fontWeight: 600,
          }}
        >
          {step === 3 ? '三项都排除了' : `排除下一项（${step + 1}/3）`}
        </button>
        <button
          onClick={() => setStep(0)}
          style={{ fontSize: 19, padding: '6px 20px', borderRadius: 18, border: `1.5px solid ${C.line}`, background: '#fff', color: C.ink2, cursor: 'pointer' }}
        >
          重新排查
        </button>
        <span style={{ fontSize: 18, color: C.muted }}>作者实测流程，非论文数据</span>
      </div>
    </div>
  );
}
