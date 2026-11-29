import React, { useRef, useState } from 'react';
import type { WidgetProps } from './registry';
import { clearScene, drawBowl, drawSalt, drawClump, drawBar, drawSceneLabel, KV, useKvCanvas } from './kv-kit';

const W = 1080;
const H = 280;

export const M4Drag: React.FC<WidgetProps> = () => {
  const [x, setX] = useState(0.1);
  const areaRef = useRef<HTMLDivElement>(null);
  const scaled = x > 0.5;
  const range = scaled ? 0.5 : 0.1;
  const err = scaled ? 0.18 : 0.04;

  const ref = useKvCanvas((ctx, w, h) => {
    clearScene(ctx, w, h);
    drawBowl(ctx, 100, 90, 160, 100, 0.8);
    drawSceneLabel(ctx, 100, 80, '正常 token', KV.blue, 13);
    const bx = 220 + x * 620;
    drawBowl(ctx, bx, 110, 120, 80, scaled ? 0.9 : 0.1);
    drawSalt(ctx, bx + 40, 50, 24);
    if (scaled) drawClump(ctx, bx + 60, 170, 14);
    drawSceneLabel(ctx, bx - 20, 210, '淡 token', scaled ? KV.red : KV.orange, 13);
    drawBar(ctx, 120, 240, 840, 14, range / 0.5, scaled ? KV.red : KV.blue);
    drawSceneLabel(ctx, 120, 232, `范围 ${range.toFixed(2)} · 误差 ${err.toFixed(2)}`, scaled ? KV.red : KV.blue, 12);
  }, W, H);

  const setFromClientX = (clientX: number) => {
    const el = areaRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    setX(Math.max(0, Math.min(1, (clientX - rect.left) / rect.width)));
  };

  const text = scaled
    ? '假离群把范围撑到 0.5，误差 0.18。'
    : '范围 0.1，误差 0.04。';

  return (
    <div>
      <div
        ref={areaRef}
        style={{ cursor: 'grab' }}
        onPointerDown={(e) => {
          (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
          setFromClientX(e.clientX);
        }}
        onPointerMove={(e) => {
          if (e.buttons === 1) setFromClientX(e.clientX);
        }}
      >
        <canvas id="cv-m4-drag" ref={ref} width={W} height={H} />
      </div>
      <div className="step-ctrl">
        <button className="tiny" onClick={() => setX(scaled ? 0.1 : 0.8)}>
          {scaled ? '放回原处' : '拖到缩放台'}
        </button>
      </div>
      <div className={`feedback ${scaled ? 'bad' : ''}`}>{text}</div>
    </div>
  );
};

export default M4Drag;
