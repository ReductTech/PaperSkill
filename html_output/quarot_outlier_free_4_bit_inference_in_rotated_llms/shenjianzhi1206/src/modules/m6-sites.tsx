import React, { useState } from 'react';
import type { WidgetProps } from './registry';
import { clearScene, drawSofa, drawBolt, drawArrow, drawSceneLabel, QR, useQrCanvas } from './qr-kit';

const W = 1080;
const H = 280;
type Site = 'res' | 'ffn' | 'vo' | 'qk';
const DATA: Record<Site, { name: string; note: string; color: string; where: string }> = {
  res: { name: '残差', note: '全局 Q 融进所有输入/输出权重，块间激活变 XQ。', color: QR.purple, where: '整体' },
  ffn: { name: 'FFN', note: 'down-proj 前在线 H，H 融进 W_down。', color: QR.purple, where: '柜格' },
  vo: { name: 'V-O', note: 'W_v 右乘 H、W_out 左乘 H，按头。', color: QR.purple, where: '抽屉' },
  qk: { name: 'Q-K', note: 'RoPE 后再按头旋转 Q/K，分数不变。', color: QR.orange, where: '门把手' },
};

export const M6Sites: React.FC<WidgetProps> = () => {
  const [site, setSite] = useState<Site>('res');
  const d = DATA[site];

  const ref = useQrCanvas((ctx, w, h) => {
    clearScene(ctx, w, h);
    drawSofa(ctx, 300, 140, 260, 100, 0, { outlier: false });
    if (site === 'res') drawArrow(ctx, 130, 240, 470, 240, d.color);
    if (site === 'ffn') drawBolt(ctx, 360, 150, 10);
    if (site === 'vo') drawBolt(ctx, 280, 130, 8);
    if (site === 'qk') drawBolt(ctx, 420, 110, 8);
    drawSceneLabel(ctx, 180, 50, `高亮：${d.where}`, d.color, 15);
    drawSceneLabel(ctx, 620, 90, d.name, d.color, 14);
    drawSceneLabel(ctx, 620, 120, d.note, QR.ink, 13);
    drawSceneLabel(ctx, 180, 210, site === 'qk' ? '在线旋转' : '离线融合', site === 'qk' ? QR.orange : QR.purple, 13);
  }, W, H);

  return (
    <div>
      <canvas id="cv-m6-sites" ref={ref} width={W} height={H} />
      <div className="chip-row">
        {(Object.keys(DATA) as Site[]).map((k) => (
          <button key={k} className={`chip ${site === k ? 'selected' : ''}`} onClick={() => setSite(k)}>
            {DATA[k].name}
          </button>
        ))}
      </div>
      <div className={`feedback ${site === 'qk' ? '' : 'good'}`}>{d.note}</div>
    </div>
  );
};

export default M6Sites;
