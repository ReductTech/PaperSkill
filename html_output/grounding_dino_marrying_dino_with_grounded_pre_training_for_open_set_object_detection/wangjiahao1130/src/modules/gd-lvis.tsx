import React, { useEffect, useRef, useState } from 'react';
import { C, setupCanvas } from './gd-kit';

const W = 1440;
const H = 452;
const GROUPS = ['总体 AP', '稀有类', '常见类', '高频类'];
const GLIP = [26.0, 20.8, 21.4, 31.0];
const GD = [25.6, 14.4, 19.6, 32.2];
const MAXV = 36;

export function GdLvis() {
  const ref = useRef<HTMLCanvasElement>(null);
  const [gi, setGi] = useState(1);

  useEffect(() => {
    const ctx = setupCanvas(ref.current as HTMLCanvasElement, W, H);
    if (!ctx) return;
    ctx.clearRect(0, 0, W, H);

    const baseY = 356;
    const groupW = 168;
    const startX = 96;

    // 基线
    ctx.save();
    ctx.strokeStyle = 'rgba(31,42,58,0.25)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(startX - 30, baseY);
    ctx.lineTo(startX + groupW * 4, baseY);
    ctx.stroke();
    ctx.restore();

    GROUPS.forEach((g, i) => {
      const gx = startX + i * groupW;
      const on = gi === i;
      // 两根柱
      const pairs: [number, string, string][] = [
        [GLIP[i], 'rgba(31,42,58,0.32)', 'GLIP-T'],
        [GD[i], on ? C.orange : 'rgba(217,116,48,0.75)', 'GD-T'],
      ];
      pairs.forEach(([v, tone, name], k) => {
        const h = (v / MAXV) * 268;
        const bx = gx + 16 + k * 58;
        ctx.save();
        ctx.fillStyle = tone;
        ctx.beginPath();
        ctx.roundRect(bx, baseY - h, 46, h, 4);
        ctx.fill();
        ctx.fillStyle = k === 1 ? C.orange : C.ink;
        ctx.font = '600 20px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(v.toFixed(1), bx + 23, baseY - h - 10);
        if (on) {
          ctx.fillStyle = C.muted;
          ctx.font = '18px system-ui, sans-serif';
          ctx.fillText(name, bx + 23, baseY + 52);
        }
        ctx.restore();
      });
      // 组名
      ctx.save();
      ctx.fillStyle = on ? C.ink : C.muted;
      ctx.font = on ? '600 23px system-ui, sans-serif' : '22px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(g, gx + 62, baseY + 28);
      ctx.restore();
    });

    // 标题与图例
    ctx.save();
    ctx.fillStyle = C.ink;
    ctx.font = '600 26px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('LVIS 零样本：分组长尾，差异藏不住', 40, 46);
    ctx.fillStyle = 'rgba(31,42,58,0.32)';
    ctx.fillRect(40, 66, 22, 12);
    ctx.fillStyle = C.muted;
    ctx.font = '20px system-ui, sans-serif';
    ctx.fillText('GLIP-T', 70, 78);
    ctx.fillStyle = C.orange;
    ctx.fillRect(160, 66, 22, 12);
    ctx.fillStyle = C.muted;
    ctx.fillText('Grounding DINO T', 190, 78);
    ctx.fillStyle = C.ink;
    ctx.font = '19px system-ui, sans-serif';
    ctx.fillText('对照行：GLIP-T 用 O365+GoldG+Cap4M，GD-T 只用 O365+GoldG', 40, 442);
    ctx.restore();

    // 右侧说明
    ctx.save();
    ctx.translate(880, 0);
    const diff = GD[gi] - GLIP[gi];
    ctx.fillStyle = C.ink;
    ctx.font = '600 25px system-ui, sans-serif';
    ctx.fillText(GROUPS[gi], 20, 130);
    ctx.fillStyle = diff >= 0 ? C.green : C.red;
    ctx.font = '600 44px system-ui, sans-serif';
    ctx.fillText(`${diff >= 0 ? '+' : ''}${diff.toFixed(1)} 点`, 20, 196);
    ctx.fillStyle = C.ink;
    ctx.font = '22px system-ui, sans-serif';
    const lines =
      gi === 0
        ? ['总评略低 0.4 点，', '单看总分看不出问题。']
        : gi === 1
          ? ['稀有类落后 6.4 点。', '论文认为这与 DETR 类', '架构本身有关，', '不是缺数据造成的。']
          : gi === 2
            ? ['常见类落后 1.8 点，', '但高频类反超 1.2 点。']
            : ['高频类反超 1.2 点，', '说明它更偏向常见物体。'];
    lines.forEach((ln, i) => {
      ctx.fillStyle = C.muted;
      ctx.fillText(ln, 20, 240 + i * 34);
    });
    ctx.fillStyle = 'rgba(191,63,80,0.08)';
    ctx.beginPath();
    ctx.roundRect(16, 380, 500, 52, 8);
    ctx.fill();
    ctx.fillStyle = C.red;
    ctx.font = '20px system-ui, sans-serif';
    ctx.fillText('注意：L 模型的 33.9 含 COCO 与 RefC，不是纯零样本', 30, 412);
    ctx.restore();

    ctx.save();
    ctx.strokeStyle = 'rgba(31,42,58,0.12)';
    ctx.setLineDash([10, 8]);
    ctx.beginPath();
    ctx.moveTo(852, 20);
    ctx.lineTo(852, H - 20);
    ctx.stroke();
    ctx.restore();
  }, [gi]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <canvas ref={ref} style={{ display: 'block' }} />
      <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        <span style={{ fontSize: 23, color: C.ink, whiteSpace: 'nowrap' }}>看哪一组</span>
        <input
          type="range"
          min={0}
          max={3}
          step={1}
          value={gi}
          onChange={(e) => setGi(Number(e.target.value))}
          style={{ flex: 1, maxWidth: 560, accentColor: C.orange }}
        />
        <span style={{ fontSize: 22, color: C.orange, fontWeight: 600 }}>{GROUPS[gi]}</span>
      </div>
    </div>
  );
}
