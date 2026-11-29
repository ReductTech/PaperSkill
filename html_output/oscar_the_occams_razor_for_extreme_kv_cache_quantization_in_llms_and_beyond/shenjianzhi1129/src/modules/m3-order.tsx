import React, { useState } from 'react';
import type { WidgetProps } from './registry';
import { clearScene, drawPot, drawClump, drawBowl, drawLadle, drawBar, drawSceneLabel, drawLegend, KV, useKvCanvas } from './kv-kit';

const W = 1080;
const H = 280;
type Cfg = 'base' | 'scale' | 'rot' | 'both';
const DATA: Record<Cfg, { name: string; score: number; note: string }> = {
  base: { name: 'INT2 基线', score: 22.64, note: '结块和淡碗都在。' },
  scale: { name: '只缩放', score: 17.61, note: '淡碗被放大成假离群值，更糟。' },
  rot: { name: '只旋转', score: 37.74, note: '结块散了，但咸淡还不齐。' },
  both: { name: 'OScaR', score: 38.36, note: '搅匀 + 调味，最好。' },
};

export const M3Order: React.FC<WidgetProps> = () => {
  const [cfg, setCfg] = useState<Cfg>('base');
  const d = DATA[cfg];

  const ref = useKvCanvas((ctx, w, h) => {
    clearScene(ctx, w, h);
    drawPot(ctx, 60, 60, 240, 130, 0.8);
    if (cfg === 'base' || cfg === 'scale') drawClump(ctx, 130, 150, 16);
    if (cfg === 'both') drawLadle(ctx, 170, 100, 14, -0.5);
    for (let i = 0; i < 5; i++) drawBowl(ctx, 350 + i * 50, 140, 40, 30, cfg === 'both' || cfg === 'rot' ? 0.5 : 0.1 + i * 0.2);
    drawBar(ctx, 650, 100, 360, 24, d.score / 45, cfg === 'both' ? KV.green : cfg === 'scale' ? KV.red : KV.orange);
    drawSceneLabel(ctx, 650, 90, `WorldSense ${d.score}`, KV.ink, 12);
    drawSceneLabel(ctx, 60, 230, d.note, cfg === 'scale' ? KV.red : cfg === 'both' ? KV.green : KV.ink, 13);
    drawLegend(ctx, 650, 220, [
      { label: '分数', color: KV.green },
      { label: '结块', color: KV.red },
    ]);
  }, W, H);

  const text = d.note;

  return (
    <div>
      <canvas id="cv-m3-order" ref={ref} width={W} height={H} />
      <div className="chip-row">
        {(Object.keys(DATA) as Cfg[]).map((k) => (
          <button key={k} className={`chip ${cfg === k ? 'selected' : ''}`} onClick={() => setCfg(k)}>
            {DATA[k].name}
          </button>
        ))}
      </div>
      <div className={`feedback ${cfg === 'scale' ? 'bad' : cfg === 'both' ? 'good' : ''}`}>{text}</div>
    </div>
  );
};

export default M3Order;
