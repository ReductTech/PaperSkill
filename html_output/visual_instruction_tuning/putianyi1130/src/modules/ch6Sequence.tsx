import React, { useState } from 'react';
import type { WidgetProps } from './registry';
import { useStaticScene } from './useScene';
import { SEM, clearScene, drawSceneLabel, drawNumber, roundRect, drawCloth } from './sceneKit';

// §6 多轮序列与损失。 Slider changes the number of turns; the image patch appears
// exactly once. The 计损 toggle colours only the assistant answers.

const W = 1080;
const H = 280;

const SEQ_X = 60;
const SEQ_W = 960;

export const Ch6Sequence: React.FC<WidgetProps> = () => {
  const [turns, setTurns] = useState(2);
  const [mask, setMask] = useState(true);

  const canvasRef = useStaticScene(
    W,
    H,
    (ctx) => {
      clearScene(ctx, W, H);
      const segW = SEQ_W / turns;
      for (let t = 1; t <= turns; t++) {
        const base = SEQ_X + segW * (t - 1);
        const pad = 8;
        const wInner = segW - pad * 2;
        const y = 116;

        // Human block
        roundRect(ctx, base + pad, y, wInner * 0.46, 54, 8);
        ctx.fillStyle = 'rgba(104,119,143,0.14)';
        ctx.fill();
        ctx.strokeStyle = SEM.line;
        ctx.lineWidth = 2;
        ctx.stroke();
        drawSceneLabel(ctx, base + pad + 8, y + 28, 'Human', SEM.muted, 12);

        // Assistant block (loss)
        roundRect(ctx, base + pad + wInner * 0.5, y, wInner * 0.5, 54, 8);
        ctx.fillStyle = mask ? 'rgba(34,141,92,0.18)' : 'rgba(104,119,143,0.10)';
        ctx.fill();
        ctx.strokeStyle = mask ? SEM.green : SEM.line;
        ctx.lineWidth = mask ? 3 : 2;
        ctx.stroke();
        drawSceneLabel(
          ctx,
          base + pad + wInner * 0.5 + 8,
          y + 28,
          'Assistant',
          mask ? SEM.green : SEM.muted,
          12
        );

        // image patch: only on the first turn
        if (t === 1) {
          drawCloth(ctx, base + pad, 40, Math.min(64, wInner * 0.4), 46, 'rgba(240,126,71,0.22)', false);
          ctx.strokeStyle = SEM.orange;
          ctx.lineWidth = 2;
          ctx.strokeRect(base + pad, 40, Math.min(64, wInner * 0.4), 46);
          drawSceneLabel(ctx, base + pad + 4, 96, '图像', SEM.orange, 12);
        }
      }
      drawSceneLabel(ctx, SEQ_X, 200, '一条序列', SEM.ink, 13);
      drawNumber(ctx, SEQ_X + SEQ_W - 40, 202, '图像×1', SEM.orange, 15);
    },
    [turns, mask]
  );

  return (
    <div>
      <canvas ref={canvasRef} width={W} height={H} />
      <div className="ctrl">
        <label>
          轮数 T <span className="val">{turns}</span>
        </label>
        <input
          type="range"
          min={1}
          max={4}
          value={turns}
          onChange={(e) => setTurns(Number(e.target.value))}
          aria-label="对话轮数"
        />
        <button className={`chip ${mask ? 'active' : ''}`} onClick={() => setMask((m) => !m)}>
          计损范围
        </button>
      </div>
      <div className={`feedback ${mask ? 'good' : 'warn'}`}>
        {mask
          ? '只有助手的回答 token 计入损失，Human 与 <STOP> 都不算；图像只在第 1 轮出现一次（p5 Table 2、式(2)(3)）。'
          : '关掉计损提示后，整条序列看起来一样长——但训练时只有右侧那几块会被问责。把轮数拖到 4 看看图像仍然只有一块。'}
      </div>
    </div>
  );
};
