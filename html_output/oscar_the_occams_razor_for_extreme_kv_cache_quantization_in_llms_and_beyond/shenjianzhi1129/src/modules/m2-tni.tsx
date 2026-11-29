import React, { useRef, useState } from 'react';
import type { WidgetProps } from './registry';
import { clearScene, drawPot, drawClump, drawBowl, drawSceneLabel, drawLegend, KV, useKvCanvas } from './kv-kit';

const W = 1080;
const H = 280;
const N = 32;
const NORMS = Array.from({ length: N }, (_, i) => (i === 3 ? 0.08 : i === 11 ? 0.12 : i === 19 ? 0.15 : 0.8 + ((i * 7) % 30) / 100));

export const M2Tni: React.FC<WidgetProps> = () => {
  const [pos, setPos] = useState(0);
  const areaRef = useRef<HTMLDivElement>(null);
  const idx = Math.min(N - 1, Math.round(pos * (N - 1)));
  const v = NORMS[idx];
  const low = v < 0.25;

  const ref = useKvCanvas((ctx, w, h) => {
    clearScene(ctx, w, h);
    drawPot(ctx, 50, 60, 220, 130, 0.8);
    drawClump(ctx, 110, 150, 15);
    drawClump(ctx, 190, 140, 11);
    drawSceneLabel(ctx, 50, 50, 'Key 结块', KV.red, 13);
    const x0 = 330;
    const step = 22;
    NORMS.forEach((n, i) => {
      const bh = 16 + n * 70;
      drawBowl(ctx, x0 + i * step, 210 - bh, 14, bh, n);
      if (i === idx) {
        ctx.strokeStyle = KV.orange;
        ctx.lineWidth = 2;
        ctx.strokeRect(x0 + i * step - 2, 210 - bh - 2, 18, bh + 4);
      }
    });
    drawSceneLabel(ctx, x0, 40, '每碗咸淡 = token 范数', KV.ink, 13);
    drawLegend(ctx, x0, 260, [
      { label: '普通', color: KV.blue },
      { label: '低范数', color: KV.orange },
    ]);
  }, W, H);

  const setFromClientX = (clientX: number) => {
    const el = areaRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    setPos(Math.max(0, Math.min(1, (clientX - rect.left) / rect.width)));
  };

  const text = low
    ? `范数只有 ${v.toFixed(2)}，是注意力汇；它会把按通道量化的范围撑大。`
    : `范数 ${v.toFixed(2)}，正常。`;

  return (
    <div>
      <div
        ref={areaRef}
        style={{ cursor: 'ew-resize' }}
        onPointerDown={(e) => {
          (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
          setFromClientX(e.clientX);
        }}
        onPointerMove={(e) => {
          if (e.buttons === 1) setFromClientX(e.clientX);
        }}
      >
        <canvas id="cv-m2-tni" ref={ref} width={W} height={H} />
      </div>
      <div className="ctrl">
        <label>
          检查位置 <span className="val">{(pos * 100).toFixed(0)}%</span>
        </label>
        <input type="range" min={0} max={100} value={Math.round(pos * 100)} onChange={(e) => setPos(Number(e.target.value) / 100)} />
      </div>
      <div className={`feedback ${low ? 'bad' : 'good'}`}>{text}</div>
    </div>
  );
};

export default M2Tni;
