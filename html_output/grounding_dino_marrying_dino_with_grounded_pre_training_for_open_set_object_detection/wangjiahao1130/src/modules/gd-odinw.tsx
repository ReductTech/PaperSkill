import React, { useEffect, useRef, useState } from 'react';
import { C, setupCanvas } from './gd-kit';

const W = 1440;
const H = 456;

// 12 个数据集的示意点位（论文只报告汇总值，点位为教学示意）
const PTS = [12, 14, 16, 18, 20, 21, 22, 23, 25, 27, 30, 34];
const MODELS = [
  { name: 'GLIPv2-T', avg: 22.3, med: 8.9, size: '232M', tone: 'rgba(31,42,58,0.35)' },
  { name: 'Grounding DINO T', avg: 22.3, med: 11.9, size: '172M', tone: C.orange },
  { name: 'Florence', avg: 25.8, med: 14.3, size: '≈841M', tone: 'rgba(31,42,58,0.22)' },
  { name: 'Grounding DINO L', avg: 26.1, med: 18.4, size: '341M · 含 COCO/RefC', tone: C.green },
];

export function GdOdinw() {
  const ref = useRef<HTMLCanvasElement>(null);
  const [view, setView] = useState<'avg' | 'med'>('med');
  const [sel, setSel] = useState<number | null>(null);

  useEffect(() => {
    const ctx = setupCanvas(ref.current as HTMLCanvasElement, W, H);
    if (!ctx) return;
    ctx.clearRect(0, 0, W, H);

    // 左：散点
    ctx.save();
    ctx.fillStyle = C.ink;
    ctx.font = '600 26px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('35 个数据集上的表现', 40, 46);
    ctx.fillStyle = C.muted;
    ctx.font = '20px system-ui, sans-serif';
    ctx.fillText('每个点是一个数据集（点位为示意，论文只报汇总值）', 40, 76);

    const gx = 76;
    const gy = 100;
    const gw = 700;
    const gh = 290;
    ctx.strokeStyle = 'rgba(31,42,58,0.18)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(gx, gy, gw, gh);

    // 参考线：均值与中位数
    const avgVal = PTS.reduce((a, b) => a + b, 0) / PTS.length;
    const medVal = [...PTS].sort((a, b) => a - b)[Math.floor(PTS.length / 2)];
    const yOf = (v: number) => gy + gh - (v / 40) * gh;

    ctx.save();
    ctx.setLineDash([9, 7]);
    ctx.strokeStyle = view === 'avg' ? C.orange : 'rgba(31,42,58,0.25)';
    ctx.lineWidth = view === 'avg' ? 2.5 : 1.5;
    ctx.beginPath();
    ctx.moveTo(gx, yOf(avgVal));
    ctx.lineTo(gx + gw, yOf(avgVal));
    ctx.stroke();
    ctx.strokeStyle = view === 'med' ? C.blue : 'rgba(31,42,58,0.25)';
    ctx.lineWidth = view === 'med' ? 2.5 : 1.5;
    ctx.beginPath();
    ctx.moveTo(gx, yOf(medVal));
    ctx.lineTo(gx + gw, yOf(medVal));
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    PTS.forEach((v, i) => {
      const x = gx + 30 + i * ((gw - 60) / (PTS.length - 1));
      const y = yOf(v);
      const on = sel === i;
      ctx.beginPath();
      ctx.arc(x, y, on ? 11 : 8, 0, Math.PI * 2);
      ctx.fillStyle = on ? C.orange : 'rgba(43,95,158,0.7)';
      ctx.fill();
      ctx.strokeStyle = '#fffdf8';
      ctx.lineWidth = 2;
      ctx.stroke();
    });

    ctx.fillStyle = C.muted;
    ctx.font = '19px system-ui, sans-serif';
    ctx.fillText('数据集（按项目排列）', gx, gy + gh + 30);
    ctx.save();
    ctx.translate(44, gy + gh / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.textAlign = 'center';
    ctx.fillText('AP（%）', 0, 0);
    ctx.restore();

    if (sel !== null) {
      ctx.fillStyle = C.ink;
      ctx.font = '21px system-ui, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(`示意点 ${sel + 1}：AP ≈ ${PTS[sel]}（不代表某个具体数据集的真实成绩）`, 40, 440);
    }
    ctx.restore();

    // 右：平均 / 中位数对照
    ctx.save();
    ctx.translate(860, 0);
    ctx.fillStyle = C.ink;
    ctx.font = '600 26px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('平均打平，中位数多三点', 20, 44);
    ctx.fillStyle = C.muted;
    ctx.font = '17px system-ui, sans-serif';
    ctx.fillText('打平与三点差指 T 行（22.3 / 11.9 对 22.3 / 8.9）', 20, 70);

    MODELS.forEach((m, i) => {
      const y = 96 + i * 76;
      const v = view === 'avg' ? m.avg : m.med;
      ctx.fillStyle = C.ink;
      ctx.font = '21px system-ui, sans-serif';
      ctx.fillText(m.name, 20, y + 18);
      ctx.fillStyle = C.muted;
      ctx.font = '18px system-ui, sans-serif';
      ctx.fillText(m.size, 20, y + 44);
      ctx.fillStyle = m.tone;
      ctx.beginPath();
      ctx.roundRect(258, y, v * 11.5, 28, 5);
      ctx.fill();
      ctx.fillStyle = C.ink;
      ctx.font = '600 22px system-ui, sans-serif';
      ctx.fillText(v.toFixed(1), 258 + v * 11.5 + 10, y + 21);
    });

    ctx.fillStyle = C.muted;
    ctx.font = '21px system-ui, sans-serif';
    ctx.fillText(
      view === 'avg' ? '平均值：GD-T 与 GLIPv2 持平' : '中位数：GD-T 高 3 个点，说明更少数据集崩掉',
      20,
      428,
    );
    ctx.restore();

    ctx.save();
    ctx.strokeStyle = 'rgba(31,42,58,0.12)';
    ctx.setLineDash([10, 8]);
    ctx.beginPath();
    ctx.moveTo(836, 20);
    ctx.lineTo(836, H - 16);
    ctx.stroke();
    ctx.restore();
  }, [view, sel]);

  const hit = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - r.left) * (W / r.width);
    const y = (e.clientY - r.top) * (H / r.height);
    const gx = 76;
    const gy = 100;
    const gw = 700;
    const gh = 290;
    if (x < gx || x > gx + gw || y < gy || y > gy + gh) return;
    let best = -1;
    let bd = Infinity;
    PTS.forEach((v, i) => {
      const px = gx + 30 + i * ((gw - 60) / (PTS.length - 1));
      const py = gy + gh - (v / 40) * gh;
      const d = Math.hypot(px - x, py - y);
      if (d < bd) { bd = d; best = i; }
    });
    if (bd < 30) setSel(best);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <canvas ref={ref} onClick={hit} style={{ display: 'block', cursor: 'pointer' }} />
      <div style={{ display: 'flex', gap: 12 }}>
        {(['avg', 'med'] as const).map((k) => (
          <button
            key={k}
            onClick={() => setView(k)}
            style={{
              fontSize: 23,
              padding: '8px 22px',
              borderRadius: 10,
              border: `2px solid ${view === k ? C.orange : 'rgba(31,42,58,0.18)'}`,
              background: view === k ? 'rgba(217,116,48,0.12)' : '#fffdf8',
              color: C.ink,
              cursor: 'pointer',
            }}
          >
            {k === 'avg' ? '看平均值' : '看中位数'}
          </button>
        ))}
        <span style={{ fontSize: 21, color: C.muted, alignSelf: 'center', marginLeft: 8 }}>
          平均值容易被少数高分数据集拉高，中位数看的是「一半以上数据集能做到多少」
        </span>
      </div>
    </div>
  );
}
