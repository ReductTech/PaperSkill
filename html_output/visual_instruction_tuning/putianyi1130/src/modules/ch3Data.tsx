import React, { useState } from 'react';
import type { WidgetProps } from './registry';
import { useStaticScene } from './useScene';
import { SEM, clearScene, drawSceneLabel, drawNumber, roundRect, drawCloth } from './sceneKit';

// §3-1 一条样本的养成：image -> symbolic context -> text-only GPT-4 -> three responses.
// §3-2 三类数据的配比：five training-data variants from Table 4 (p7), relative scores.

const W = 1080;
const H = 280;

const STEPS = [
  {
    tip: '第 1 步 一张图',
    text: '一张 COCO 图像 Xv 带着它自带的描述 Xc。图文对到处都有，缺的是“指令”这一层（p3）。',
  },
  {
    tip: '第 2 步 写成文字',
    text: '把图像符号化成文字：5 句图像描述 + 若干边界框，坐标是归一化的 [x1, y1, x2, y2]（p3；Table 14 p23）。',
  },
  {
    tip: '第 3 步 交给出题人',
    text: '纯文本 GPT-4 只读这段文字，全程没看过图；整条流水线里只有少量种子示例靠人写（p3）。',
  },
  {
    tip: '第 4 步 三类回答',
    text: '三类回答一起收：对话 58K、详细描述 23K、复杂推理 77K，合计 158K 条（p4）。',
  },
];

export const Ch3Sample: React.FC<WidgetProps> = () => {
  const [step, setStep] = useState(0);

  const canvasRef = useStaticScene(
    W,
    H,
    (ctx) => {
      clearScene(ctx, W, H);
      // photograph
      roundRect(ctx, 50, 44, 220, 184, 10);
      ctx.fillStyle = SEM.white;
      ctx.fill();
      ctx.strokeStyle = SEM.line;
      ctx.lineWidth = 2;
      ctx.stroke();
      drawCloth(ctx, 66, 60, 188, 120, 'rgba(184,201,167,0.45)', false);
      ctx.fillStyle = 'rgba(118,144,106,0.55)';
      ctx.fillRect(80, 140, 70, 36);
      ctx.fillRect(164, 128, 76, 48);
      if (step >= 1) {
        ctx.strokeStyle = SEM.orange;
        ctx.lineWidth = 2;
        ctx.strokeRect(80, 140, 70, 36);
        ctx.strokeRect(164, 128, 76, 48);
        ctx.strokeRect(66, 60, 188, 40);
      }
      drawSceneLabel(ctx, 56, 34, step >= 1 ? '框+描述' : '图像', SEM.ink, 13);

      // symbolic context card
      roundRect(ctx, 300, 44, 300, 184, 10);
      ctx.fillStyle = step >= 1 ? SEM.white : 'rgba(255,255,255,0.45)';
      ctx.fill();
      ctx.strokeStyle = step >= 1 ? SEM.blue : SEM.line;
      ctx.lineWidth = step >= 1 ? 3 : 2;
      ctx.stroke();
      if (step >= 1) {
        for (let i = 0; i < 5; i++) {
          ctx.strokeStyle = 'rgba(39,68,110,0.35)';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(316, 72 + i * 20);
          ctx.lineTo(316 + 190 + (i % 3) * 34, 72 + i * 20);
          ctx.stroke();
        }
        drawSceneLabel(ctx, 316, 190, '5 句 + 框', SEM.blue, 13);
      } else {
        drawSceneLabel(ctx, 316, 130, '待符号化', SEM.muted, 13);
      }

      // GPT-4 box
      roundRect(ctx, 640, 108, 130, 62, 10);
      ctx.fillStyle = step >= 2 ? 'rgba(124,58,237,0.12)' : SEM.white;
      ctx.fill();
      ctx.strokeStyle = step >= 2 ? SEM.purple : SEM.line;
      ctx.lineWidth = step >= 2 ? 3 : 2;
      ctx.stroke();
      drawSceneLabel(ctx, 662, 140, 'GPT-4', step >= 2 ? SEM.purple : SEM.muted, 15);

      // responses
      const resps = ['对话', '详细描述', '复杂推理'];
      resps.forEach((r, i) => {
        const on = step >= 3;
        roundRect(ctx, 810, 44 + i * 64, 214, 52, 8);
        ctx.fillStyle = on ? 'rgba(34,141,92,0.12)' : 'rgba(255,255,255,0.6)';
        ctx.fill();
        ctx.strokeStyle = on ? SEM.green : SEM.line;
        ctx.lineWidth = on ? 3 : 2;
        ctx.stroke();
        drawSceneLabel(ctx, 826, 70 + i * 64, r, on ? SEM.green : SEM.muted, 14);
        if (on) drawNumber(ctx, 990, 70 + i * 64, ['58K', '23K', '77K'][i], SEM.green, 15);
      });

      // flow arrows
      const arrow = (x1: number, y1: number, x2: number, y2: number, on: boolean) => {
        if (!on) return;
        ctx.strokeStyle = SEM.blue;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(x2, y2, 4, 0, Math.PI * 2);
        ctx.fillStyle = SEM.blue;
        ctx.fill();
      };
      arrow(272, 136, 296, 136, step >= 1);
      arrow(600, 136, 638, 136, step >= 2);
      arrow(772, 136, 806, 136, step >= 3);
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
          onClick={() => setStep((s) => Math.min(STEPS.length - 1, s + 1))}
          disabled={step === STEPS.length - 1}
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

// ---------- §3-2 ----------

const COMBOS = [
  {
    id: 'full',
    label: '三类全用',
    values: [83.1, 75.3, 96.5, 85.1],
    note: '三类数据齐备时相对分最高，85.1（p7 Table 4）。',
  },
  {
    id: 'dc',
    label: '详细+推理',
    values: [81.5, 73.3, 90.8, 81.9],
    note: '只留详细描述与复杂推理：81.9，比全量低 3.2（p7 Table 4）。',
  },
  {
    id: 'mix',
    label: '对话+5%+10%',
    values: [81.0, 68.4, 91.5, 80.5],
    note: '对话为主、少量详细描述与推理：80.5，比全量低 4.4（p7 Table 4）。',
  },
  {
    id: 'conv',
    label: '仅对话',
    values: [76.5, 59.8, 84.9, 73.8],
    note: '只用对话：73.8，比全量低 11.3——对话练接口，描述练细看，推理练串起来（p7）。',
  },
  {
    id: 'none',
    label: '无指令微调',
    values: [22.0, 24.0, 18.5, 21.5],
    note: '不做指令微调只有 21.5，比全量低 63.6：指令微调本身就带来 50 分以上跃升（p7）。',
  },
];

const ROW_LABELS = ['对话', '详细描述', '复杂推理', '全部'];
const BAR_X = 210;
const BAR_MAX = 760;

export const Ch3Mix: React.FC<WidgetProps> = () => {
  const [combo, setCombo] = useState(0);
  const row = COMBOS[combo];

  const canvasRef = useStaticScene(
    W,
    H,
    (ctx) => {
      clearScene(ctx, W, H);
      ROW_LABELS.forEach((label, i) => {
        const y = 44 + i * 56;
        const v = row.values[i];
        drawSceneLabel(ctx, 70, y + 22, label, SEM.ink, 15);
        ctx.fillStyle = 'rgba(39,68,110,0.08)';
        ctx.fillRect(BAR_X, y, BAR_MAX, 34);
        const w = (v / 100) * BAR_MAX;
        ctx.fillStyle = i === 3 ? SEM.green : SEM.blue;
        ctx.fillRect(BAR_X, y, w, 34);
        drawNumber(ctx, BAR_X + BAR_MAX + 46, y + 17, v.toFixed(1), i === 3 ? SEM.green : SEM.ink, 18);
      });
      drawSceneLabel(ctx, 70, 258, '相对分（越高越好，不是准确率）', SEM.muted, 13);
    },
    [combo]
  );

  return (
    <div>
      <canvas ref={canvasRef} width={W} height={H} />
      <div className="ctrl">
        <label>训练数据</label>
        <div className="chip-row">
          {COMBOS.map((c, i) => (
            <button key={c.id} className={`chip ${i === combo ? 'active' : ''}`} onClick={() => setCombo(i)}>
              {c.label}
            </button>
          ))}
        </div>
      </div>
      <div className={`feedback ${combo === 0 ? 'good' : combo === 4 ? 'bad' : 'warn'}`}>{row.note}</div>
    </div>
  );
};
