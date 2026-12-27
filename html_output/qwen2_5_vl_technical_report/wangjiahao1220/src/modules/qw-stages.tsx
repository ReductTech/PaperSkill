import React, { useState } from 'react';
import { C, text, card, useCanvas } from './qw-kit';

const CW = 1472;
const CH = 450;

const STAGES = [
  {
    key: 'p1', name: '① 视觉预训练', tokens: '1.5T', seq: '8,192', train: '只训 ViT', tone: C.blue,
    data: ['图文描述（caption）', '视觉知识', 'OCR 文字'],
    note: '把新 ViT 和语言模型对齐：只锻炼眼睛，先不动 LLM。',
  },
  {
    key: 'p2', name: '② 多模态预训练', tokens: '2T', seq: '8,192', train: 'ViT + LLM 全部解冻', tone: C.green,
    data: ['纯文本 · 图文交错', 'VQA · 视频定位', '多模态数学 · 多任务', 'Agent 任务'],
    note: '数据一下变杂：从认图扩展到解题、看视频、点屏幕。',
  },
  {
    key: 'p3', name: '③ 长上下文预训练', tokens: '0.6T', seq: '32,768', train: 'ViT + LLM 全部解冻', tone: C.purple,
    data: ['长视频', '长 Agent 轨迹', '长文档'],
    note: '序列从 8K 拉到 32K，专练“一次看很长”的任务。',
  },
  {
    key: 'post', name: '④ 后训练', tokens: 'SFT 约 2M 条 + DPO', seq: '—', train: 'ViT 冻结', tone: C.orange,
    data: ['SFT：一半纯文本 / 一半多模态', 'DPO：图文 + 纯文本偏好', '拒绝采样补推理'],
    note: '只调 LLM 侧：SFT 教听话，DPO 教偏好；ViT 冻结不参与。',
  },
];

export function QwStages() {
  const [i, setI] = useState(0);
  const s = STAGES[i];
  const total = 1.5 + 2 + 0.6;

  const ref = useCanvas(
    (ctx) => {
      // timeline of pre-training by tokens
      const x0 = 48;
      const tw = 1376;
      const pre = STAGES.slice(0, 3);
      let cx = x0;
      pre.forEach((st, k) => {
        const w = (parseFloat(st.tokens) / total) * (tw - 0);
        const on = i === k;
        card(ctx, cx + 2, 24, w - 6, 88, {
          fill: on ? st.tone : '#fff',
          stroke: on ? st.tone : C.line,
          radius: 10,
          width: on ? 1 : 1.4,
        });
        text(ctx, st.tokens, cx + w / 2, 62, { size: 30, tone: on ? '#fff' : st.tone, align: 'center', weight: 700 });
        text(ctx, st.name.replace('① ', '').replace('② ', '').replace('③ ', ''), cx + w / 2, 92, { size: 18, tone: on ? '#fff' : C.ink2, align: 'center' });
        cx += w;
      });
      text(ctx, '预训练合计约 4.1T token（摘要与 Table 1 写 4.1T；§2.2.1 写约 4T，从 Qwen2-VL 的 1.2T 扩来）', x0, 140, { size: 19, tone: C.ink2 });

      // selected stage details
      card(ctx, 48, 164, 1376, 258, { fill: C.faint, stroke: 'transparent', radius: 14 });
      text(ctx, s.name, 80, 208, { size: 28, tone: s.tone, weight: 700 });
      text(ctx, s.note, 80, 244, { size: 21, tone: C.ink2 });

      // 3 stat columns
      const cols = [
        ['数据量', s.tokens],
        ['序列长度', s.seq],
        ['训练哪些模块', s.train],
      ];
      cols.forEach(([k, v], k2) => {
        const x = 80 + k2 * 300;
        text(ctx, k, x, 296, { size: 18, tone: C.muted });
        text(ctx, v, x, 338, { size: 26, tone: C.ink, weight: 700 });
      });

      // data chips
      text(ctx, '这阶段吃什么', 960, 292, { size: 18, tone: C.muted });
      s.data.forEach((d, k) => {
        const y = 316 + k * 26;
        ctx.fillStyle = 'rgba(34,141,92,0.5)';
        ctx.fillRect(960, y - 10, 7, 7);
        text(ctx, d, 978, y, { size: 19, tone: C.ink });
      });
    },
    [i],
    { w: CW, h: CH },
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      <canvas ref={ref} />
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '0 48px', flexWrap: 'wrap' }}>
        {STAGES.map((st, k) => (
          <button
            key={st.key}
            onClick={() => setI(k)}
            style={{
              fontSize: 20, padding: '6px 18px', borderRadius: 18, cursor: 'pointer',
              border: '1.5px solid ' + st.tone,
              background: i === k ? st.tone : '#fff',
              color: i === k ? '#fff' : st.tone,
              fontWeight: i === k ? 700 : 500,
            }}
          >
            {st.name}
          </button>
        ))}
        <span style={{ fontSize: 18, color: C.muted, marginLeft: 6 }}>点阶段看它吃什么、训哪里</span>
      </div>
    </div>
  );
}
