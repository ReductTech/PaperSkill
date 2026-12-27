import React, { useState } from 'react';
import { C, text, card, wrap, useCanvas } from './qw-kit';

const CW = 1472;
const CH = 470;

type Tab = 'ocr' | 'doc' | 'gui';

const TABS: Record<Tab, {
  name: string; title: string; max: number; ours: [string, number][]; rivals: [string, number][]; note: string;
}> = {
  ocr: {
    name: '认字',
    title: 'OCRBench（综合认字，满分 1000）',
    max: 1000,
    ours: [['Qwen2.5-VL-72B', 885], ['Qwen2.5-VL-7B', 864], ['Qwen2.5-VL-3B', 797]],
    rivals: [['GPT-4o', 736], ['Gemini 1.5 Pro', 754], ['Claude 3.5 Sonnet', 788], ['InternVL2.5-78B', 854]],
    note: '连 3B 档（797）也高于表里三家闭源对手的最高 788。',
  },
  doc: {
    name: '文档解析',
    title: 'CC-OCR（多场景、多语言文档解析）',
    max: 100,
    ours: [['Qwen2.5-VL-72B', 79.8], ['Qwen2.5-VL-7B', 77.8], ['Qwen2.5-VL-3B', 74.5]],
    rivals: [['GPT-4o', 66.9], ['Gemini 1.5 Pro', 73.0], ['Claude 3.5 Sonnet', 62.5], ['InternVL2.5-78B', 64.7]],
    note: '同表 CC-OCR：72B 79.8，对手最高 Gemini 1.5 Pro 73.0（高 6.8 点）。正文的 9.6 / 20.6 点出自 OCRBench_v2 英/中两语种，不是 CC-OCR。',
  },
  gui: {
    name: 'GUI 定位',
    title: 'ScreenSpot Pro（界面元素定位）',
    max: 100,
    ours: [['Qwen2.5-VL-72B', 43.6]],
    rivals: [['Claude', 17.1], ['Aguvis-72B', 23.6], ['Qwen2-VL-72B', 1.6]],
    note: '同一张表里 ScreenSpot 为 87.1；Android Control High/Low EM 为 67.36 / 93.7。',
  },
};

export function QwOcr() {
  const [tab, setTab] = useState<Tab>('ocr');
  const d = TABS[tab];

  const ref = useCanvas(
    (ctx) => {
      text(ctx, d.title, 48, 52, { size: 26, tone: C.ink, weight: 700 });
      let y = 96;
      const bx = 360;
      const bw = 720;
      d.ours.forEach(([label, v], i) => {
        text(ctx, label, 48, y + 22, { size: 22, tone: C.ink, weight: 700 });
        card(ctx, bx, y, bw, 28, { fill: C.faint, stroke: 'transparent', radius: 6 });
        card(ctx, bx, y, (v / d.max) * bw, 28, { fill: C.green, stroke: 'transparent', radius: 6 });
        text(ctx, String(v), bx + (v / d.max) * bw + 12, y + 22, { size: 22, tone: C.green, weight: 700 });
        y += 46;
      });
      y += 6;
      d.rivals.forEach(([label, v], i) => {
        text(ctx, label, 48, y + 22, { size: 20, tone: C.ink2 });
        card(ctx, bx, y + 4, bw, 22, { fill: C.faint, stroke: 'transparent', radius: 6 });
        card(ctx, bx, y + 4, (v / d.max) * bw, 22, { fill: 'rgba(104,119,143,0.55)', stroke: 'transparent', radius: 6 });
        text(ctx, String(v), bx + (v / d.max) * bw + 12, y + 22, { size: 20, tone: C.ink2, weight: 600 });
        y += 42;
      });

      // right note
      card(ctx, 1140, 110, 284, 264, { fill: C.faint, stroke: 'transparent', radius: 12 });
      text(ctx, '读法提示', 1164, 146, { size: 19, tone: C.muted });
      const staticLines = ['绿色：Qwen2.5-VL 三档', '灰色：同表其他模型', '数值来自 Table 5 / Table 9'];
      staticLines.forEach((ln, k) => text(ctx, ln, 1164, 180 + k * 24, { size: 17, tone: C.muted }));
      const nl = wrap(ctx, d.note, 232, 17);
      nl.forEach((ln, k) => text(ctx, ln, 1164, 268 + k * 22, { size: 17, tone: C.ink2 }));

      // bottom source line
      text(ctx, '来源：Table 5（OCR/文档，p13）与 Table 9（GUI，p15）。数值照录，未四舍五入。', 48, 456, { size: 17, tone: C.muted });
    },
    [tab],
    { w: CW, h: CH },
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      <canvas ref={ref} />
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '0 48px' }}>
        {(['ocr', 'doc', 'gui'] as Tab[]).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            style={{
              fontSize: 21, padding: '6px 20px', borderRadius: 18, cursor: 'pointer',
              border: '1.5px solid ' + C.green,
              background: tab === t ? C.green : '#fff', color: tab === t ? '#fff' : C.green,
              fontWeight: tab === t ? 700 : 500,
            }}
          >
            {TABS[t].name}
          </button>
        ))}
        <span style={{ fontSize: 19, color: C.muted, marginLeft: 10 }}>切三组：认字 / 文档解析 / 屏幕元素定位</span>
      </div>
    </div>
  );
}
