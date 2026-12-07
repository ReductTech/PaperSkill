import React, { useState } from 'react';
import type { WidgetProps } from './registry';
import { clearScene, drawDoor, drawBar, drawSceneLabel, drawLegend, QR, useQrCanvas } from './qr-kit';

const W = 1080;
const H = 280;
type Bits = 4 | 6 | 8;
type Group = 'none' | '128' | '64';
const PPL4: Record<Group, number> = { none: 6.10, '128': 5.93, '64': 5.88 };

export const M9Config: React.FC<WidgetProps> = () => {
  const [bits, setBits] = useState<Bits>(4);
  const [group, setGroup] = useState<Group>('none');
  const ppl = bits === 4 ? PPL4[group] : 5.50;
  const near = bits !== 4;

  const ref = useQrCanvas((ctx, w, h) => {
    clearScene(ctx, w, h);
    const dw = 50 + (bits - 4) * 25;
    drawDoor(ctx, 300 - dw / 2, 60, dw, 150);
    drawSceneLabel(ctx, 200, 50, `门宽 ${bits}bit`, QR.ink, 14);
    drawBar(ctx, 520, 90, 480, 22, near ? 0.96 : 1 - (ppl - 5.4) / 1, QR.green);
    drawBar(ctx, 520, 150, 480, 22, (16 - bits) / 12, QR.purple);
    drawSceneLabel(ctx, 520, 80, near ? 'PPL 近无损' : `PPL ${ppl.toFixed(2)}`, QR.ink, 12);
    drawSceneLabel(ctx, 520, 140, `压缩 ${(16 / bits).toFixed(1)}×`, QR.ink, 12);
    drawLegend(ctx, 520, 230, [
      { label: '精度', color: QR.green },
      { label: '压缩', color: QR.purple },
    ]);
  }, W, H);

  const text =
    bits === 4
      ? `4bit、组 ${group === 'none' ? '无' : group}：PPL ${ppl.toFixed(2)}，压缩 4×。`
      : `${bits}bit：论文报告 6/8bit 近无损（8bit RTN 5.50 vs 5.47），压缩 ${(16 / bits).toFixed(1)}×。`;

  return (
    <div>
      <canvas id="cv-m9-config" ref={ref} width={W} height={H} />
      <div className="chip-row">
        {([4, 6, 8] as Bits[]).map((b) => (
          <button key={b} className={`chip ${bits === b ? 'selected' : ''}`} onClick={() => setBits(b)}>
            {b}bit
          </button>
        ))}
      </div>
      <div className="chip-row">
        {(['none', '128', '64'] as Group[]).map((g) => (
          <button key={g} className={`chip ${group === g ? 'selected' : ''}`} onClick={() => setGroup(g)}>
            {g === 'none' ? '无组' : g + 'G'}
          </button>
        ))}
      </div>
      <div className={`feedback ${bits === 4 ? 'good' : ''}`}>{text}</div>
    </div>
  );
};

export default M9Config;
