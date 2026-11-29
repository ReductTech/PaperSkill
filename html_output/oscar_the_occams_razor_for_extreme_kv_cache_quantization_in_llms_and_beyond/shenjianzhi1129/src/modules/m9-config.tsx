import React, { useState } from 'react';
import type { WidgetProps } from './registry';
import { clearScene, drawJar, drawBar, drawSceneLabel, drawLegend, KV, useKvCanvas } from './kv-kit';

const W = 1080;
const H = 280;
type Bits = 2 | 3 | 4;
type G = 32 | 128;
const COMP: Record<Bits, number> = { 2: 8, 3: 5.3, 4: 4 };
const ACC: Record<Bits, number> = { 2: 0.98, 3: 0.99, 4: 0.995 };

export const M9Config: React.FC<WidgetProps> = () => {
  const [bits, setBits] = useState<Bits>(2);
  const [G, setG] = useState<G>(32);

  const ref = useKvCanvas((ctx, w, h) => {
    clearScene(ctx, w, h);
    for (let i = 0; i < 3; i++) {
      const b = ([2, 3, 4] as Bits[])[i];
      drawJar(ctx, 60 + i * 120, 60, 80, 100, b === bits ? 0.8 : 0.4);
      drawSceneLabel(ctx, 78 + i * 120, 180, `${b}bit`, b === bits ? KV.purple : KV.ink, 13);
    }
    drawBar(ctx, 520, 90, 480, 24, COMP[bits] / 8, KV.purple);
    drawBar(ctx, 520, 150, 480, 24, ACC[bits], KV.green);
    drawSceneLabel(ctx, 520, 80, `压缩 ${COMP[bits]}×`, KV.ink, 12);
    drawSceneLabel(ctx, 520, 140, `精度保持 ${(ACC[bits] * 100).toFixed(1)}%`, KV.ink, 12);
    drawSceneLabel(ctx, 60, 230, `组大小 G=${G}`, KV.blue, 13);
    drawLegend(ctx, 520, 230, [
      { label: '压缩', color: KV.purple },
      { label: '精度', color: KV.green },
    ]);
  }, W, H);

  const text =
    bits === 2
      ? `INT2、G=${G}：8× 压缩，论文主结果近无损；LongBench 用 32，OCR/DocVQA/MMAU 用 128。`
      : `${bits}bit 更保守，压缩 ${COMP[bits]}×，精度略高。`;

  return (
    <div>
      <canvas id="cv-m9-config" ref={ref} width={W} height={H} />
      <div className="chip-row">
        {([2, 3, 4] as Bits[]).map((b) => (
          <button key={b} className={`chip ${bits === b ? 'selected' : ''}`} onClick={() => setBits(b)}>
            {b}bit
          </button>
        ))}
      </div>
      <div className="chip-row">
        {([32, 128] as G[]).map((g) => (
          <button key={g} className={`chip ${G === g ? 'selected' : ''}`} onClick={() => setG(g)}>
            G = {g}
          </button>
        ))}
      </div>
      <div className={`feedback ${bits === 2 ? 'good' : ''}`}>{text}</div>
    </div>
  );
};

export default M9Config;
