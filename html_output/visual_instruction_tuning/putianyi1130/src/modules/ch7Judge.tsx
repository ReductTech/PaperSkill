import React, { useState } from 'react';
import type { WidgetProps } from './registry';
import { useStaticScene } from './useScene';
import { SEM, clearScene, drawSceneLabel, drawNumber, roundRect } from './sceneKit';

// §7-1 裁判四步：triplet -> two answers -> judge -> relative score.
// §7-2 两个基准：same ruler, different question banks; never compare across them.

const W = 1080;
const H = 280;

const STEPS = [
  {
    tip: '第 1 步 三元组',
    text: '每组样本是「图像 + 真值文本描述 + 问题」；参考预测由纯文本 GPT-4 拿真值描述生成，作为近似的理论上界（pp.6–7）。',
  },
  {
    tip: '第 2 步 两个回答',
    text: '候选模型（如 LLaVA）看图答题；参考预测只用文本描述答题。两边的输入不同，评的是回答本身（p7）。',
  },
  {
    tip: '第 3 步 裁判打分',
    text: '裁判也是纯文本 GPT-4：它只看到问题、文本形式的视觉信息和两个回答，按有用性、相关性、准确性与细节程度打 1–10 分（p7）。',
  },
  {
    tip: '第 4 步 相对分',
    text: '报告相对于“以真值描述为输入的纯文本 GPT-4”的相对分。85.1 就是 LLaVA-Bench (COCO) 上的相对分，不是准确率（p7 Table 4）。',
  },
];

export const Ch7Judge: React.FC<WidgetProps> = () => {
  const [step, setStep] = useState(0);

  const canvasRef = useStaticScene(
    W,
    H,
    (ctx) => {
      clearScene(ctx, W, H);
      const labels = ['三元组', '两个回答', '裁判', '相对分'];
      const xs = [60, 320, 580, 840];
      xs.forEach((x, i) => {
        const active = i === step;
        const done = i < step;
        roundRect(ctx, x, 92, 160, 88, 10);
        ctx.fillStyle = active ? 'rgba(39,68,110,0.12)' : SEM.white;
        ctx.fill();
        ctx.strokeStyle = active ? SEM.blue : done ? SEM.green : SEM.line;
        ctx.lineWidth = active ? 4 : 2;
        ctx.stroke();
        drawSceneLabel(ctx, x + 16, 130, labels[i], active ? SEM.blue : SEM.ink, 14);
        if (i < 3) {
          ctx.strokeStyle = i < step ? SEM.green : SEM.line;
          ctx.lineWidth = i < step ? 4 : 2;
          ctx.beginPath();
          ctx.moveTo(x + 164, 136);
          ctx.lineTo(xs[i + 1] - 8, 136);
          ctx.stroke();
        }
      });
      if (step === 2) {
        drawNumber(ctx, 660, 220, '1–10', SEM.purple, 22);
      }
      if (step === 3) {
        drawNumber(ctx, 880, 220, '85.1', SEM.green, 24);
      }
    },
    [step]
  );

  return (
    <div>
      <canvas ref={canvasRef} width={W} height={H} />
      <div className="ctrl">
        <label>
          {STEPS[step].tip} <span className="val">{step + 1}/4</span>
        </label>
        <button className="btn ghost" onClick={() => setStep((s) => Math.max(0, s - 1))} disabled={step === 0}>
          上一步
        </button>
        <button
          className="btn"
          onClick={() => setStep((s) => Math.min(3, s + 1))}
          disabled={step === 3}
        >
          下一步
        </button>
        <button className="btn ghost" onClick={() => setStep(0)}>
          重置
        </button>
      </div>
      <div className={`feedback ${step === 3 ? 'good' : ''}`}>{STEPS[step].text}</div>
    </div>
  );
};

// ---------- §7-2 ----------

const BENCHES = {
  coco: {
    label: 'LLaVA-Bench (COCO)',
    rows: [
      { name: 'LLaVA 全量', v: 85.1, color: SEM.green },
      { name: '仅对话', v: 73.8, color: SEM.blue },
      { name: '无指令微调', v: 21.5, color: SEM.red },
    ],
    note: '同一题库、同一裁判下的相对分：三类数据全用 85.1，只用对话 73.8，不做指令微调 21.5（p7 Table 4）。',
  },
  wild: {
    label: 'LLaVA-Bench (In-the-Wild)',
    rows: [
      { name: 'LLaVA', v: 67.3, color: SEM.green },
      { name: 'BLIP-2', v: 38.1, color: SEM.blue },
      { name: 'OpenFlamingo', v: 19.1, color: SEM.muted },
    ],
    note: '野外基准故意造难、用来暴露弱点：LLaVA 67.3，BLIP-2 38.1，OpenFlamingo 19.1（p7 Table 5）；与 85.1 题库不同，不可直接比。',
  },
};

type BenchKey = keyof typeof BENCHES;

const BX = 300;
const BW = 620;

export const Ch7Bench: React.FC<WidgetProps> = () => {
  const [bench, setBench] = useState<BenchKey>('coco');
  const data = BENCHES[bench];

  const canvasRef = useStaticScene(
    W,
    H,
    (ctx) => {
      clearScene(ctx, W, H);
      data.rows.forEach((r, i) => {
        const y = 44 + i * 70;
        drawSceneLabel(ctx, 60, y + 24, r.name, SEM.ink, 14);
        ctx.fillStyle = 'rgba(39,68,110,0.07)';
        ctx.fillRect(BX, y, BW, 44);
        ctx.fillStyle = r.color;
        ctx.fillRect(BX, y, Math.max(10, (r.v / 100) * BW), 44);
        drawNumber(ctx, BX + BW + 46, y + 22, r.v.toFixed(1), SEM.ink, 18);
      });
      drawSceneLabel(ctx, 60, 254, '相对分', SEM.muted, 13);
      drawSceneLabel(ctx, 860, 254, data.label === 'LLaVA-Bench (COCO)' ? 'COCO' : '野外', SEM.blue, 13);
    },
    [bench]
  );

  return (
    <div>
      <canvas ref={canvasRef} width={W} height={H} />
      <div className="ctrl">
        <label>基准</label>
        <div className="chip-row">
          <button className={`chip ${bench === 'coco' ? 'active' : ''}`} onClick={() => setBench('coco')}>
            COCO 版
          </button>
          <button className={`chip ${bench === 'wild' ? 'active' : ''}`} onClick={() => setBench('wild')}>
            In-the-Wild 版
          </button>
        </div>
      </div>
      <div className={`feedback ${bench === 'wild' ? 'warn' : ''}`}>{data.note}</div>
    </div>
  );
};
