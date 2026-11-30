import React, { useState } from 'react';
import type { WidgetProps } from './registry';
import { useStaticScene } from './useScene';
import { SEM, clearScene, drawSceneLabel, drawNumber, roundRect } from './sceneKit';

// §5 两阶段训练。 Three states: only stage 1, both stages, and the ablation that
// skips pre-training. The accuracy bars come from Table 8 (p9), not from a model.

const W = 1080;
const H = 280;

const STAGES = [
  {
    id: 's1',
    chip: '只 Stage 1',
    tip: '只有投影层在动',
    text: 'Stage 1：595K 图文对、1 epoch、lr 2e-3、batch 128；只有投影矩阵 W 可训练，视觉编码器与 LLM 都冻结（p5）。',
    cls: '',
  },
  {
    id: 'both',
    chip: 'Stage 1 + 2',
    tip: '完整两阶段',
    text: 'Stage 1 + Stage 2：再在 158K 指令数据上训 3 epoch、lr 2e-5、batch 32，θ = {W, φ}；ScienceQA 90.92（p5；p9 Table 8）。',
    cls: 'good',
  },
  {
    id: 'scratch',
    chip: '跳过预训练',
    tip: '从零直接微调',
    text: '跳过预训练、直接在 ScienceQA 上从零训练：85.81，比完整流程低 5.11（p9 Table 8）——对齐阶段不是可有可无的。',
    cls: 'bad',
  },
];

const BAR_X = 600;
const BAR_W = 400;

export const Ch5Training: React.FC<WidgetProps> = () => {
  const [stage, setStage] = useState(0);
  const s = STAGES[stage];

  const canvasRef = useStaticScene(
    W,
    H,
    (ctx) => {
      clearScene(ctx, W, H);
      const boxes = [
        { y: 34, name: '视觉编码器', state: '冻结', color: SEM.muted },
        { y: 116, name: '投影 W', state: '可训练', color: SEM.orange },
        { y: 198, name: 'LLM', state: stage === 1 ? '可训练' : '冻结', color: stage === 1 ? SEM.orange : SEM.muted },
      ];
      boxes.forEach((b) => {
        roundRect(ctx, 60, b.y, 300, 62, 10);
        ctx.fillStyle = SEM.white;
        ctx.fill();
        ctx.strokeStyle = b.color;
        ctx.lineWidth = 3;
        ctx.stroke();
        drawSceneLabel(ctx, 80, b.y + 24, b.name, SEM.ink, 15);
        ctx.fillStyle = b.color;
        ctx.beginPath();
        ctx.arc(330, b.y + 31, 8, 0, Math.PI * 2);
        ctx.fill();
      });

      // accuracy bars: best 90.92 and scratch 85.81
      const rows: Array<{ label: string; v: number; color: string }> = [
        { label: '两阶段', v: 90.92, color: stage === 2 ? SEM.line : SEM.green },
        { label: '从零训', v: 85.81, color: stage === 2 ? SEM.red : SEM.line },
      ];
      rows.forEach((r, i) => {
        const y = 74 + i * 96;
        ctx.fillStyle = 'rgba(39,68,110,0.07)';
        ctx.fillRect(BAR_X, y, BAR_W, 40);
        const w = ((r.v - 80) / 12) * BAR_W;
        ctx.fillStyle = r.color;
        ctx.fillRect(BAR_X, y, Math.max(8, w), 40);
        drawNumber(ctx, BAR_X + BAR_W + 44, y + 20, r.v.toFixed(2), SEM.ink, 18);
      });
      drawSceneLabel(ctx, BAR_X, 46, '准确率 %', SEM.muted, 13);
      if (stage === 2) {
        drawNumber(ctx, BAR_X + BAR_W - 40, 214, '-5.11', SEM.red, 18);
      }
    },
    [stage]
  );

  return (
    <div>
      <canvas ref={canvasRef} width={W} height={H} />
      <div className="ctrl">
        <label>{s.tip}</label>
        <div className="chip-row">
          {STAGES.map((x, i) => (
            <button key={x.id} className={`chip ${i === stage ? 'active' : ''}`} onClick={() => setStage(i)}>
              {x.chip}
            </button>
          ))}
        </div>
      </div>
      <div className={`feedback ${s.cls}`}>{s.text}</div>
    </div>
  );
};
