import React, { useState } from 'react';
import { C, text, card, dot, useCanvas } from './qw-kit';

const CW = 1472;
const CH = 470;

const ITEMS = [
  {
    t: '专用检测器还更强',
    v: 'ODinW：43.1 vs 55.0',
    d: 'Table 6 同表：Qwen2.5-VL-72B 43.1，Grounding DINO 55.0；7B / 3B 为 37.3 / 37.5。通用 VLM 在开放词表检测上还没追平专用模型，正文自己也写 "surpassing most LVLMs"。',
    src: 'Table 6（p13–14）、§3.3.3',
  },
  {
    t: '点定位的对手只有一家',
    v: '67.5 vs Molmo 69.2',
    d: 'PointGrounding 是自建基准（self-curated），表里只有 Molmo-72B 一个对照且略高。7B / 3B 为 67.3 / 58.3。只能说“能做点定位”，不能说“点定位最强”。',
    src: '§3.3.3、Table 6、Table 7 前文',
  },
  {
    t: '全文没有消融实验',
    v: '0 个 ablation 表',
    d: '技术报告没有单模块拆解：Window Attention、4 合 1 合并、绝对时间各自贡献多少，报告未给数字。引用时不要说“实验证明某模块关键”，它只有设计叙述与整体成绩。',
    src: '全文检索无 ablation；§2.1–2.2 为设计说明',
  },
  {
    t: '视频评测带预算',
    v: '≤768 帧 · ≤24,576 token',
    d: '所有视频评测都限定每段最多看 768 帧、总 token 不超过 24,576。“小时级视频”是这套预算下的抽帧结果，不是把几小时原速全塞进去。',
    src: '§3.3.4（p14）',
  },
  {
    t: '成本与配比没公开',
    v: '无 GPU 小时 / 无配比表',
    d: '报告只给了各阶段 token 总量（1.5T / 2T / 0.6T），没给 GPU 小时和具体数据配比（只说调整过组成与比例），也没窗口消融；SFT 只写“约 200 万条，50% 纯文本 / 50% 多模态”。',
    src: '§2.2.1–2.3.1、Table 2',
  },
];

export function QwLimits() {
  const [sel, setSel] = useState(0);
  const it = ITEMS[sel];

  const ref = useCanvas(
    (ctx) => {
      // list on the left
      ITEMS.forEach((row, i) => {
        const y = 28 + i * 78;
        const on = i === sel;
        card(ctx, 40, y, 600, 66, {
          fill: on ? C.blueSoft : '#fff',
          stroke: on ? C.blue : C.line,
          radius: 10,
          width: on ? 1.8 : 1.2,
        });
        dot(ctx, 68, y + 33, on ? 7 : 5, on ? C.blue : C.muted);
        text(ctx, row.t, 90, y + 28, { size: 22, tone: on ? C.blue : C.ink, weight: on ? 700 : 500 });
        text(ctx, row.v, 90, y + 52, { size: 18, tone: on ? C.ink2 : C.muted });
      });

      // detail on the right
      card(ctx, 680, 28, 748, 396, { fill: C.faint, stroke: 'transparent', radius: 14 });
      text(ctx, it.t, 712, 78, { size: 28, tone: C.ink, weight: 700 });
      text(ctx, it.v, 712, 118, { size: 24, tone: C.red, weight: 700 });
      // wrapped paragraph
      let line = '';
      let y = 174;
      const maxW = 680;
      for (const ch of it.d) {
        const test = line + ch;
        ctx.save();
        ctx.font = `400 21px "Noto Sans SC", "PingFang SC", "Microsoft YaHei", sans-serif`;
        const w = ctx.measureText(test).width;
        ctx.restore();
        if (w > maxW && line) {
          text(ctx, line, 712, y, { size: 21, tone: C.ink2 });
          y += 34;
          line = ch;
        } else line = test;
      }
      if (line) text(ctx, line, 712, y, { size: 21, tone: C.ink2 });
      text(ctx, `证据位置：${it.src}`, 712, 396, { size: 18, tone: C.muted });

      text(ctx, '点左边任意一条看细节', 40, 452, { size: 18, tone: C.muted });
    },
    [sel],
    { w: CW, h: CH },
  );

  return (
    <canvas
      ref={ref}
      style={{ cursor: 'pointer' }}
      onClick={(e) => {
        const r = (e.target as HTMLCanvasElement).getBoundingClientRect();
        const y = ((e.clientY - r.top) / r.height) * CH;
        const idx = Math.floor((y - 28) / 78);
        if (idx >= 0 && idx < ITEMS.length) setSel(idx);
      }}
    />
  );
}
