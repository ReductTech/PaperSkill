import React, { useEffect, useRef, useState } from 'react';
import { C, roundRect, setupCanvas, text } from './yolo-kit';

const W = 1440;
const H = 500;

type Pt = { name: string; ap: number; fps: number; par: string; backbone: string; verdict: string; ours: boolean };

const PTS: Pt[] = [
  {
    name: 'GLIP-T',
    ap: 26.0,
    fps: 0.12,
    par: '232M',
    backbone: 'Swin-T + ATSS',
    verdict: '开放词表的第一代代表\n把检测当短语定位\n准，但慢',
    ours: false,
  },
  {
    name: 'GLIPv2-T',
    ap: 29.0,
    fps: 0.12,
    par: '232M',
    backbone: 'Swin-T + ATSS',
    verdict: '同一路线的加强版\n精度上去了\n速度没变',
    ours: false,
  },
  {
    name: 'Grounding DINO-T',
    ap: 25.6,
    fps: 1.5,
    par: '172M',
    backbone: 'Swin-T + DINO',
    verdict: '语言引导更彻底\n能接描述与指代\n但只有 1.5 FPS',
    ours: false,
  },
  {
    name: 'DetCLIP-T',
    ap: 34.4,
    fps: 2.3,
    par: '155M',
    backbone: 'Swin-T',
    verdict: '靠大规模图文预训练\n堆出高精度\n依旧要重骨干',
    ours: false,
  },
  {
    name: 'YOLO-World-L',
    ap: 35.4,
    fps: 52.0,
    par: '48M',
    backbone: 'YOLOv8-L',
    verdict: '同样 35 上下\n却有 52 FPS\n融合搬进了 PAN',
    ours: true,
  },
];

const GX = 130;
const GY = 64;
const GW = 940;
const GH = 320;

const xOf = (fps: number) => GX + ((Math.log10(Math.max(0.1, fps)) + 1) / 3) * GW;
const yOf = (ap: number) => GY + GH - ((ap - 24) / 14) * GH;

export function YoloGap() {
  const ref = useRef<HTMLCanvasElement>(null);
  const [sel, setSel] = useState(4);

  useEffect(() => {
    const ctx = setupCanvas(ref.current as HTMLCanvasElement, W, H);
    if (!ctx) return;
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = C.bg;
    ctx.fillRect(0, 0, W, H);

    // 两个区带
    ctx.fillStyle = 'rgba(196,63,82,0.055)';
    ctx.fillRect(GX, GY, xOf(10) - GX, GH);
    ctx.fillStyle = 'rgba(34,141,92,0.06)';
    ctx.fillRect(xOf(10), GY, GX + GW - xOf(10), GH);

    // 网格
    [24, 28, 32, 36].forEach((v) => {
      const y = yOf(v);
      ctx.strokeStyle = 'rgba(39,68,110,0.10)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(GX, y);
      ctx.lineTo(GX + GW, y);
      ctx.stroke();
      text(ctx, String(v), GX - 12, y + 6, { size: 17, tone: C.muted, align: 'right' });
    });
    [0.1, 1, 10, 100].forEach((v) => {
      const x = xOf(v);
      ctx.strokeStyle = 'rgba(39,68,110,0.10)';
      ctx.beginPath();
      ctx.moveTo(x, GY);
      ctx.lineTo(x, GY + GH);
      ctx.stroke();
      text(ctx, v === 0.1 ? '0.1' : String(v), x, GY + GH + 26, { size: 17, tone: C.muted, align: 'center' });
    });

    ctx.strokeStyle = 'rgba(39,68,110,0.28)';
    ctx.lineWidth = 1.4;
    ctx.strokeRect(GX, GY, GW, GH);

    ctx.save();
    ctx.translate(64, GY + GH / 2);
    ctx.rotate(-Math.PI / 2);
    text(ctx, 'LVIS 零样本 AP', 0, 0, { size: 18, tone: C.muted, align: 'center' });
    ctx.restore();

    // 区带标签
    text(ctx, '慢：重骨干 + 每张图都融合一次', GX + 16, GY + 30, { size: 19, tone: C.red, weight: '600' });
    text(ctx, '实时区', xOf(10) + 18, GY + 30, { size: 19, tone: C.green, weight: '600' });

    // 同精度、20 倍
    const d = PTS[3];
    const y = PTS[4];
    ctx.save();
    ctx.strokeStyle = 'rgba(34,141,92,0.7)';
    ctx.setLineDash([7, 6]);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(xOf(d.fps) + 16, yOf(d.ap));
    ctx.lineTo(xOf(y.fps) - 18, yOf(y.ap));
    ctx.stroke();
    ctx.restore();
    text(ctx, '同精度，20× 更快', (xOf(d.fps) + xOf(y.fps)) / 2, yOf(d.ap) - 22, {
      size: 18,
      tone: C.green,
      align: 'center',
      weight: '600',
    });

    // 点
    PTS.forEach((p, i) => {
      const px = xOf(p.fps);
      const py = yOf(p.ap);
      const on = i === sel;
      ctx.fillStyle = p.ours ? C.green : on ? C.blue : 'rgba(39,68,110,0.55)';
      ctx.beginPath();
      ctx.arc(px, py, p.ours ? 11 : on ? 10 : 8, 0, Math.PI * 2);
      ctx.fill();
      if (on) {
        ctx.strokeStyle = p.ours ? 'rgba(34,141,92,0.35)' : 'rgba(39,68,110,0.28)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(px, py, 19, 0, Math.PI * 2);
        ctx.stroke();
      }
      const ly = p.name === 'Grounding DINO-T' ? py + 34 : py - 20;
      text(ctx, p.name, px, ly, {
        size: on ? 19 : 17,
        tone: on ? C.ink : C.muted,
        align: 'center',
        weight: on ? '700' : '600',
      });
    });

    // 右侧读数
    const p = PTS[sel];
    ctx.fillStyle = 'rgba(39,68,110,0.06)';
    roundRect(ctx, 1100, 92, 310, 300, 12);
    ctx.fill();
    text(ctx, p.name, 1124, 132, { size: 23, tone: p.ours ? C.green : C.ink, weight: '700' });
    text(ctx, p.backbone, 1124, 164, { size: 17, tone: C.muted });
    text(ctx, `参数 ${p.par}`, 1124, 192, { size: 17, tone: C.muted });

    text(ctx, p.fps < 1 ? p.fps.toFixed(2) : p.fps.toFixed(1), 1124, 252, {
      size: 44,
      tone: p.ours ? C.green : C.blue,
      weight: '700',
    });
    ctx.font = '700 44px system-ui, sans-serif';
    const fw = ctx.measureText(p.fps < 1 ? p.fps.toFixed(2) : p.fps.toFixed(1)).width;
    text(ctx, 'FPS', 1124 + fw + 8, 252, { size: 19, tone: C.muted });

    text(ctx, `${p.ap.toFixed(1)} AP（LVIS 零样本）`, 1124, 292, { size: 20, tone: C.ink, weight: '600' });

    p.verdict.split('\n').forEach((ln, i) => text(ctx, ln, 1124, 330 + i * 26, { size: 17, tone: C.muted }));

    text(ctx, '数据取自 Table 2：LVIS minival Fixed AP，单卡 V100、无 TensorRT', 60, 470, {
      size: 18,
      tone: C.muted,
    });
  }, [sel]);

  const onClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - r.left) * (W / r.width);
    const y = (e.clientY - r.top) * (H / r.height);
    let best = -1;
    let dist = 1e9;
    PTS.forEach((p, i) => {
      const dd = Math.hypot(x - xOf(p.fps), y - yOf(p.ap));
      if (dd < dist) {
        dist = dd;
        best = i;
      }
    });
    if (best >= 0 && dist < 46) setSel(best);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      <canvas ref={ref} onClick={onClick} style={{ cursor: 'pointer' }} />
      <div style={{ fontSize: 18, color: C.muted }}>
        横轴是每秒帧数（对数），纵轴是 LVIS 零样本 AP。点任意圆点看它的骨干与判断：左边两个数量级，右边才是能上线的位置。
      </div>
    </div>
  );
}
