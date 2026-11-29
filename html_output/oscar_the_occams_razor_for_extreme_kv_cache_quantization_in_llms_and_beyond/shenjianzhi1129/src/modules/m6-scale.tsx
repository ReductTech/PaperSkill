import React, { useState } from 'react';
import type { WidgetProps } from './registry';
import { clearScene, drawBowl, drawBar, drawSceneLabel, KV, useKvCanvas } from './kv-kit';

const W = 1080;
const H = 280;
type Mode = 'l2' | 'rsqrt' | 'max' | 'mean';
const DATA: Record<Mode, { name: string; score: number; note: string }> = {
  l2: { name: 'L2', score: 42.57, note: '42.57，稳定且最好。' },
  rsqrt: { name: 'rsqrt', score: 42.83, note: '42.83，与 L2 相当，硬件更快。' },
  max: { name: 'Max', score: 14.47, note: '14.47，被极端通道带崩。' },
  mean: { name: 'MeanAbs', score: 41.95, note: '41.95，能用但不是最优。' },
};

export const M6Scale: React.FC<WidgetProps> = () => {
  const [mode, setMode] = useState<Mode>('l2');
  const d = DATA[mode];

  const ref = useKvCanvas((ctx, w, h) => {
    clearScene(ctx, w, h);
    for (let i = 0; i < 6; i++) {
      const salt = mode === 'max' ? (i === 2 ? 1 : 0.15) : mode === 'mean' ? 0.45 + (i % 2) * 0.1 : 0.5;
      drawBowl(ctx, 70 + i * 64, 90, 48, 40, salt);
    }
    drawSceneLabel(ctx, 70, 80, mode === 'max' ? 'Max：一碗溢出' : '逐碗归一', mode === 'max' ? KV.red : KV.green, 13);
    drawBar(ctx, 560, 100, 440, 24, d.score / 50, mode === 'max' ? KV.red : KV.green);
    drawSceneLabel(ctx, 560, 90, `LongBench-E ${d.score}`, KV.ink, 12);
    drawSceneLabel(ctx, 70, 210, d.note, mode === 'max' ? KV.red : KV.ink, 13);
  }, W, H);

  const text = d.note;

  return (
    <div>
      <canvas id="cv-m6-scale" ref={ref} width={W} height={H} />
      <div className="chip-row">
        {(Object.keys(DATA) as Mode[]).map((k) => (
          <button key={k} className={`chip ${mode === k ? 'selected' : ''}`} onClick={() => setMode(k)}>
            {DATA[k].name}
          </button>
        ))}
      </div>
      <div className={`feedback ${mode === 'max' ? 'bad' : 'good'}`}>{text}</div>
    </div>
  );
};

export default M6Scale;
