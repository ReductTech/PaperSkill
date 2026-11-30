import React, { useRef, useState } from 'react';
import type { WidgetProps } from './registry';
import { clearScene, drawBar, drawSceneLabel, KV, useKvCanvas } from './kv-kit';

const W = 1080;
const H = 280;
type M = 'kivi' | 'turbo' | 'oscar';
const DATA: Record<M, { name: string; acc: number; cost: number; note: string; color: string }> = {
  kivi: { name: 'KIVI', acc: 47.95, cost: 81.9, note: '47.95，开销最低 81.9M，但精度略低。', color: KV.blue },
  turbo: { name: 'TurboQuant+', acc: 47.56, cost: 247.9, note: '47.56，开销 247.9M，性价比差。', color: KV.red },
  oscar: { name: 'OScaR', acc: 48.74, cost: 123.0, note: '48.74，开销 123.0M，帕累托前沿。', color: KV.green },
};

export const M9Compare: React.FC<WidgetProps> = () => {
  const [m, setM] = useState<M | null>(null);
  const areaRef = useRef<HTMLDivElement>(null);
  const d = m ? DATA[m] : null;

  const ref = useKvCanvas((ctx, w, h) => {
    clearScene(ctx, w, h);
    (['kivi', 'turbo', 'oscar'] as M[]).forEach((k, i) => {
      const active = m === k;
      const y = 64 + i * 62;
      ctx.strokeStyle = active ? DATA[k].color : KV.border;
      ctx.lineWidth = active ? 4 : 1.5;
      ctx.beginPath();
      ctx.moveTo(70, y);
      ctx.lineTo(600, y);
      ctx.stroke();
      drawSceneLabel(ctx, 70, y - 10, DATA[k].name, active ? DATA[k].color : KV.ink, 13);
    });
    if (d) {
      drawBar(ctx, 660, 80, 340, 22, d.acc / 55, KV.green);
      drawBar(ctx, 660, 140, 340, 22, d.cost / 260, d.cost > 200 ? KV.red : KV.purple);
      drawSceneLabel(ctx, 660, 70, `LongBench ${d.acc}`, KV.ink, 12);
      drawSceneLabel(ctx, 660, 130, `解码 ${d.cost}M`, KV.ink, 12);
    }
    drawSceneLabel(ctx, 70, 250, d ? d.note : '点一条路线，比较精度与开销。', d ? d.color : KV.muted, 13);
  }, W, H);

  const onClick = (clientY: number) => {
    const el = areaRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const y = ((clientY - rect.top) / rect.height) * H;
    setM(y < 95 ? 'kivi' : y < 157 ? 'turbo' : 'oscar');
  };

  return (
    <div>
      <div ref={areaRef} style={{ cursor: 'pointer' }} onClick={(e) => onClick(e.clientY)}>
        <canvas id="cv-m9-compare" ref={ref} width={W} height={H} />
      </div>
      <div className="chip-row">
        <button className={`chip ${m === 'kivi' ? 'selected' : ''}`} onClick={() => setM('kivi')}>
          KIVI
        </button>
        <button className={`chip ${m === 'turbo' ? 'selected' : ''}`} onClick={() => setM('turbo')}>
          TurboQuant+
        </button>
        <button className={`chip ${m === 'oscar' ? 'selected' : ''}`} onClick={() => setM('oscar')}>
          OScaR
        </button>
      </div>
      <div className={`feedback ${m === 'oscar' ? 'good' : m === 'turbo' ? 'bad' : ''}`}>{d ? d.note : '点一条路线，比较精度与开销。'}</div>
    </div>
  );
};

export default M9Compare;
