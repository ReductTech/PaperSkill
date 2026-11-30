import React, { useState } from 'react';
import type { WidgetProps } from './registry';
import { useStaticScene } from './useScene';
import { SEM, clearScene, drawTape, drawPin, drawSceneLabel, drawNumber, roundRect } from './sceneKit';

// §1 三个数字的口径。 Learner picks a pin, then commits to a reading; the canvas
// colours the pin by verdict and the feedback names the page that decides it.

const W = 1080;
const H = 280;

type MetricId = 'k158' | 'rel851' | 'ens9253';
type Reading = 'count' | 'relative' | 'single' | 'ensemble';

const METRICS: Array<{
  id: MetricId;
  value: string;
  short: string;
  answer: Reading;
  good: string;
  bad: string;
}> = [
  {
    id: 'k158',
    value: '158K',
    short: '条数',
    answer: 'count',
    good: '对：158K 是 158K 条样本（58K 对话 + 23K 详细描述 + 77K 复杂推理），约 80K 张不重复图像（p4；p6）。',
    bad: '不对：158K 是样本条数，不是图像数，更不是准确率（p4）。',
  },
  {
    id: 'rel851',
    value: '85.1',
    short: '相对分',
    answer: 'relative',
    good: '对：85.1 是相对分——相对“以真值描述为输入的纯文本 GPT-4”的得分（p7 Table 4），不是准确率。',
    bad: '错了：把 85.1 当准确率，是这篇论文最常被误读的地方（p7 Table 4）。',
  },
  {
    id: 'ens9253',
    value: '92.53',
    short: '集成',
    answer: 'ensemble',
    good: '对：92.53 是 LLaVA 与纯文本 GPT-4 裁判的集成准确率；单模型是 90.92（p9 Table 7）。',
    bad: '错了：单模型 90.92、GPT-4 兜底 90.97，92.53 是加裁判后的集成成绩（p9 Table 7）。',
  },
];

const READINGS: Array<{ id: Reading; label: string }> = [
  { id: 'count', label: '样本条数' },
  { id: 'relative', label: '相对分' },
  { id: 'single', label: '单模型准确率' },
  { id: 'ensemble', label: '集成准确率' },
];

const PIN_X = [250, 540, 830];

export const Ch1Metrics: React.FC<WidgetProps> = () => {
  const [sel, setSel] = useState<MetricId>('k158');
  const [guess, setGuess] = useState<Reading | null>(null);

  const metric = METRICS.find((m) => m.id === sel) || METRICS[0];
  const selIndex = METRICS.findIndex((m) => m.id === sel);
  const correct = guess !== null && guess === metric.answer;

  const color = guess === null ? SEM.orange : correct ? SEM.green : SEM.red;

  const canvasRef = useStaticScene(
    W,
    H,
    (ctx) => {
      clearScene(ctx, W, H);
      drawTape(ctx, 150, 196, 930, SEM.wood, 12);
      METRICS.forEach((m, i) => {
        const active = m.id === sel;
        drawPin(ctx, PIN_X[i], 188, active ? color : SEM.muted);
        if (active) {
          ctx.strokeStyle = color;
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(PIN_X[i], 182, 22, 0, Math.PI * 2);
          ctx.stroke();
        }
      });
      roundRect(ctx, 420, 42, 240, 86, 12);
      ctx.fillStyle = SEM.white;
      ctx.fill();
      ctx.strokeStyle = color;
      ctx.lineWidth = 3;
      ctx.stroke();
      drawNumber(ctx, 540, 78, metric.value, color, 34);
      drawSceneLabel(ctx, 540 - 24, 110, metric.short, SEM.muted, 14);
      drawSceneLabel(ctx, 170, 150, '三种口径', SEM.ink, 14);
    },
    [sel, guess, color]
  );

  return (
    <div>
      <canvas ref={canvasRef} width={W} height={H} />
      <div className="ctrl">
        <label>数字</label>
        <div className="chip-row">
          {METRICS.map((m) => (
            <button
              key={m.id}
              className={`chip ${m.id === sel ? 'active' : ''}`}
              onClick={() => {
                setSel(m.id);
                setGuess(null);
              }}
            >
              {m.value}
            </button>
          ))}
        </div>
      </div>
      <div className="ctrl">
        <label>它是什么</label>
        <div className="chip-row">
          {READINGS.map((r) => (
            <button
              key={r.id}
              className={`chip ${guess === r.id ? (correct ? 'done' : 'active') : ''}`}
              onClick={() => setGuess(r.id)}
            >
              {r.label}
            </button>
          ))}
        </div>
      </div>
      <div className={`feedback ${guess === null ? '' : correct ? 'good' : 'bad'}`}>
        {guess === null
          ? '先选一个数字，再判断它是哪一种口径。三个数字里只有一个能当“准确率”念。'
          : correct
          ? metric.good
          : metric.bad}
      </div>
    </div>
  );
};
