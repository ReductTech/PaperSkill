import React, { useEffect, useRef, useState } from 'react';
import type { WidgetProps } from './registry';
import { useStaticScene } from './useScene';
import { clamp, easeOutCubic } from '../lib/canvasKit';
import { SEM, clearScene, drawSceneLabel, drawNumber, roundRect } from './sceneKit';

// §8-1 四个刻度：a verified result race on ScienceQA accuracy (Table 7, p9).
// §8-2 一袋图块：pick two items and watch the model invent a third object (p8).

const W = 1080;
const H = 280;

const ROWS = [
  { name: 'GPT-4 2-shot', v: 82.69, color: SEM.muted },
  { name: 'MM-CoT（前 SoTA）', v: 91.68, color: SEM.blue },
  { name: 'LLaVA', v: 90.92, color: SEM.blue },
  { name: 'LLaVA+补位', v: 90.97, color: SEM.blue },
  { name: 'LLaVA+裁判', v: 92.53, color: SEM.green },
];

const BX = 330;
const BW = 600;

export const Ch8Race: React.FC<WidgetProps> = () => {
  const [progress, setProgress] = useState(0);
  const [running, setRunning] = useState(false);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    if (!running) return;
    const start = performance.now();
    const tick = (now: number) => {
      const t = clamp((now - start) / 1600, 0, 1);
      setProgress(easeOutCubic(t));
      if (t < 1) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        setRunning(false);
      }
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [running]);

  const canvasRef = useStaticScene(
    W,
    H,
    (ctx) => {
      clearScene(ctx, W, H);
      ROWS.forEach((r, i) => {
        const y = 26 + i * 48;
        drawSceneLabel(ctx, 60, y + 18, r.name, SEM.ink, 13);
        ctx.fillStyle = 'rgba(39,68,110,0.06)';
        ctx.fillRect(BX, y, BW, 32);
        ctx.fillStyle = r.color;
        ctx.fillRect(BX, y, Math.max(2, (r.v / 100) * BW * progress), 32);
        if (progress >= 1) {
          drawNumber(ctx, BX + BW + 46, y + 16, r.v.toFixed(2), r.color, 16);
        }
      });
      drawSceneLabel(ctx, 60, 268, 'ScienceQA 准确率 %', SEM.muted, 13);
    },
    [progress]
  );

  return (
    <div>
      <canvas ref={canvasRef} width={W} height={H} />
      <div className="ctrl">
        <button className="btn" onClick={() => { setProgress(0); setRunning(true); }} disabled={running}>
          {running ? '对比中…' : progress >= 1 ? '再跑一次' : '开始对比'}
        </button>
        <label>口径：ScienceQA 测试集准确率（%），越高越好</label>
      </div>
      <div className={`feedback ${progress >= 1 ? 'good' : ''}`}>
        {progress >= 1
          ? '92.53 是 LLaVA 与纯文本 GPT-4 裁判的集成成绩；单模型 90.92，GPT-4 兜底 90.97，此前 SoTA 是 91.68（p9 Table 7）。说“LLaVA 92.53%”必须带上“+ GPT-4 裁判”。'
          : '五条刻度都来自 ScienceQA 测试集（准确率 %，越高越好）。点“开始对比”，注意最后一条比其他条多出来的是什么。'}
      </div>
    </div>
  );
};

// ---------- §8-2 ----------

const ITEMS = [
  { id: 'plain', name: '原味', x: 170, note: 'Fage 脱脂酸奶' },
  { id: 'berry', name: '蓝莓', x: 470, note: 'Fage 蓝莓酸奶' },
  { id: 'straw', name: '草莓', x: 770, note: '一盒草莓（水果）' },
];

const HIT_W = 200;

export const Ch8Bag: React.FC<WidgetProps> = () => {
  const [picked, setPicked] = useState<string[]>([]);

  const toggle = (id: string) => {
    setPicked((prev) => (prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id]));
  };

  const straw = picked.includes('straw');
  const yogurt = picked.includes('plain') || picked.includes('berry');
  const wrong = straw && yogurt;

  const canvasRef = useStaticScene(
    W,
    H,
    (ctx) => {
      clearScene(ctx, W, H);
      // fridge body
      roundRect(ctx, 80, 20, 920, 232, 12);
      ctx.fillStyle = 'rgba(255,255,255,0.7)';
      ctx.fill();
      ctx.strokeStyle = SEM.line;
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.strokeStyle = 'rgba(104,119,143,0.35)';
      ctx.lineWidth = 2;
      [92, 180].forEach((y) => {
        ctx.beginPath();
        ctx.moveTo(96, y);
        ctx.lineTo(984, y);
        ctx.stroke();
      });
      ITEMS.forEach((it) => {
        const on = picked.includes(it.id);
        roundRect(ctx, it.x, 104, HIT_W, 64, 8);
        ctx.fillStyle = on ? 'rgba(240,126,71,0.22)' : 'rgba(184,201,167,0.18)';
        ctx.fill();
        ctx.strokeStyle = on ? SEM.orange : SEM.dark;
        ctx.lineWidth = on ? 3 : 2;
        ctx.stroke();
        drawSceneLabel(ctx, it.x + 12, 136, it.name, on ? SEM.orange : SEM.ink, 16);
      });
      if (wrong) {
        drawNumber(ctx, 540, 218, 'yes', SEM.red, 26);
      }
    },
    [picked, wrong]
  );

  const feedback = wrong
    ? '模型答“有”——冰箱里只有原味和蓝莓味酸奶，外加一盒草莓。它把“草莓”和“酸奶”两个图块拼成了一个不存在的物体：这就是“一袋图块”（p8）。'
    : straw && !yogurt
    ? '草莓是水果，不是酸奶口味；只选它时答案应当是否定的（p8 Table 6）。'
    : picked.length === 0
    ? '先点两样东西：冰箱里有一盒草莓、原味酸奶、蓝莓酸奶。看看模型的答案会不会把“草莓”与“酸奶”合成第三样。'
    : '这次的选择还不足以让模型拼错。把“草莓”和任意一款酸奶一起选上试试。';

  const onClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = e.currentTarget;
    const rect = canvas.getBoundingClientRect();
    const x = ((e.clientX - rect.left) * W) / rect.width;
    const y = ((e.clientY - rect.top) * H) / rect.height;
    if (y < 104 || y > 168) return;
    const hit = ITEMS.find((it) => x >= it.x && x <= it.x + HIT_W);
    if (hit) toggle(hit.id);
  };

  return (
    <div>
      <canvas ref={canvasRef} width={W} height={H} onClick={onClick} style={{ cursor: 'pointer' }} />
      <div className="ctrl">
        <label>冰箱里有什么</label>
        <div className="chip-row">
          {ITEMS.map((it) => (
            <button
              key={it.id}
              className={`chip ${picked.includes(it.id) ? 'active' : ''}`}
              onClick={() => toggle(it.id)}
            >
              {it.name}（{it.note}）
            </button>
          ))}
        </div>
      </div>
      <div className={`feedback ${wrong ? 'bad' : picked.length > 0 ? 'good' : ''}`}>{feedback}</div>
    </div>
  );
};
