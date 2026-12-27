import React, { useEffect, useRef } from 'react';
import { C, roundRect, setupCanvas, text } from './yolo-kit';

const W = 1440;
const H = 470;

const CX = [60, 520, 980];
const CW = 440;

export function YoloExpResult() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const ctx = setupCanvas(ref.current as HTMLCanvasElement, W, H);
    if (!ctx) return;
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = C.bg;
    ctx.fillRect(0, 0, W, H);

    // 标题
    text(ctx, '我们这边的三条观察', 60, 54, { size: 26, tone: C.ink, weight: '700' });

    const col = (i: number, tone: string) => {
      ctx.fillStyle = 'rgba(255,255,255,0.72)';
      roundRect(ctx, CX[i], 78, CW, 316, 12);
      ctx.fill();
      ctx.strokeStyle = 'rgba(39,68,110,0.12)';
      ctx.lineWidth = 1.4;
      ctx.stroke();
      return tone;
    };

    // 1 速度
    col(0, C.green);
    ctx.fillStyle = 'rgba(34,141,92,0.13)';
    roundRect(ctx, CX[0] + 22, 100, 132, 34, 17);
    ctx.fill();
    text(ctx, '明显更快', CX[0] + 88, 123, { size: 18, tone: C.green, align: 'center', weight: '700' });

    const bars = [
      { n: 'GLIP-T', v: 0.12, tone: 'rgba(39,68,110,0.4)' },
      { n: 'GD-T', v: 1.5, tone: 'rgba(39,68,110,0.55)' },
      { n: 'YOLO-World', v: 52.0, tone: C.green },
    ];
    bars.forEach((b, i) => {
      const y = 168 + i * 52;
      const w = Math.max(12, ((Math.log10(b.v) + 1) / 3) * 250);
      ctx.fillStyle = b.tone;
      roundRect(ctx, CX[0] + 22, y, w, 22, 5);
      ctx.fill();
      text(ctx, b.n, CX[0] + 22, y - 8, { size: 16, tone: C.muted });
      text(ctx, b.v < 1 ? b.v.toFixed(2) : b.v.toFixed(1), CX[0] + 22 + w + 10, y + 17, {
        size: 17,
        tone: C.ink,
        weight: '600',
      });
    });
    text(ctx, '论文口径（Table 2，V100 无 TensorRT）', CX[0] + 22, 322, { size: 15, tone: C.muted });
    text(ctx, '整段视频能实时跑，不用抽帧等结果。', CX[0] + 22, 352, { size: 17, tone: C.ink });

    // 2 大物体
    col(1, C.green);
    ctx.fillStyle = 'rgba(34,141,92,0.13)';
    roundRect(ctx, CX[1] + 22, 100, 100, 34, 17);
    ctx.fill();
    text(ctx, '稳定', CX[1] + 72, 123, { size: 18, tone: C.green, align: 'center', weight: '700' });

    ctx.fillStyle = '#cbb79a';
    roundRect(ctx, CX[1] + 120, 164, 170, 138, 6);
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.22)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(CX[1] + 205, 164);
    ctx.lineTo(CX[1] + 205, 302);
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.fillRect(CX[1] + 192, 222, 6, 20);
    ctx.fillRect(CX[1] + 212, 222, 6, 20);

    ctx.strokeStyle = C.green;
    ctx.lineWidth = 3.2;
    ctx.strokeRect(CX[1] + 110, 156, 190, 154);
    ctx.save();
    ctx.strokeStyle = 'rgba(34,141,92,0.35)';
    ctx.lineWidth = 1.6;
    ctx.setLineDash([6, 5]);
    ctx.strokeRect(CX[1] + 105, 152, 200, 162);
    ctx.strokeRect(CX[1] + 114, 159, 182, 148);
    ctx.restore();

    text(ctx, '三帧之间框几乎不动，边界也贴。', CX[1] + 22, 350, { size: 17, tone: C.ink });
    text(ctx, '大物体的特征在 P5 上还占得满格，最容易。', CX[1] + 22, 376, { size: 16, tone: C.muted });

    // 3 小目标
    col(2, C.red);
    ctx.fillStyle = 'rgba(196,63,82,0.12)';
    roundRect(ctx, CX[2] + 22, 100, 132, 34, 17);
    ctx.fill();
    text(ctx, '会漏检', CX[2] + 88, 123, { size: 18, tone: C.red, align: 'center', weight: '700' });

    ctx.fillStyle = '#dcc9a8';
    roundRect(ctx, CX[2] + 90, 164, 260, 138, 6);
    ctx.fill();
    // 硬币
    ctx.fillStyle = '#c9a227';
    ctx.beginPath();
    ctx.arc(CX[2] + 150, 250, 16, 0, Math.PI * 2);
    ctx.fill();
    // 图钉
    ctx.fillStyle = C.red;
    ctx.beginPath();
    ctx.arc(CX[2] + 262, 214, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(CX[2] + 261, 214, 3, 18);

    ctx.strokeStyle = 'rgba(196,63,82,0.85)';
    ctx.setLineDash([6, 5]);
    ctx.lineWidth = 2;
    ctx.strokeRect(CX[2] + 128, 228, 44, 44);
    ctx.setLineDash([]);
    text(ctx, '分数压在 0.25 以下', CX[2] + 128, 322, { size: 16, tone: C.red });

    text(ctx, '图钉、硬币：要么没框，要么框被阈值刷掉。', CX[2] + 22, 350, { size: 17, tone: C.ink });
    text(ctx, '这是这次最值得追的一条。', CX[2] + 22, 376, { size: 16, tone: C.muted });

    // 底部：稀有组
    ctx.fillStyle = 'rgba(39,68,110,0.05)';
    roundRect(ctx, 60, 404, 1320, 46, 10);
    ctx.fill();
    text(
      ctx,
      '稀有物体组：定性上与论文一致——稀有类本来就偏弱（论文 APr 27.6 对高频 38.0，Table 2）；此组本次只做定性记录。',
      80,
      434,
      { size: 17, tone: C.muted },
    );
  }, []);

  return <canvas ref={ref} />;
}
