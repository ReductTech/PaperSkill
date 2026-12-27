import React, { useEffect, useRef, useState } from 'react';
import { C, book, card, roundRect, setupCanvas, text } from './yolo-kit';

const W = 1440;
const H = 430;

const LABELS = ['园艺', '文学', '童书', '杂志', '画册', '字典', '地图', '食谱'];

export function YoloReparam() {
  const ref = useRef<HTMLCanvasElement>(null);
  const [done, setDone] = useState(false);

  useEffect(() => {
    const ctx = setupCanvas(ref.current as HTMLCanvasElement, W, H);
    if (!ctx) return;
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = C.bg;
    ctx.fillRect(0, 0, W, H);

    // 书车
    ctx.fillStyle = C.wood;
    roundRect(ctx, 60, 320, 760, 16, 6);
    ctx.fill();
    ctx.strokeStyle = C.wood;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(80, 336);
    ctx.lineTo(80, 386);
    ctx.moveTo(800, 336);
    ctx.lineTo(800, 386);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(110, 392, 12, 0, Math.PI * 2);
    ctx.arc(770, 392, 12, 0, Math.PI * 2);
    ctx.stroke();

    for (let i = 0; i < 14; i += 1) {
      const bh = 96 - ((i * 21) % 4) * 8;
      book(ctx, 96 + i * 50, 320 - bh, 40, bh, i + 3, {
        label: done && i < LABELS.length ? LABELS[i] : undefined,
      });
    }
    text(ctx, done ? '书脊上直接写着词，取书不用再查卡片' : '书车上是要出库的书，还没贴词条', 80, 424, {
      size: 19,
      tone: done ? C.green : C.muted,
    });

    // 卡片盒 + 编码器
    card(ctx, 900, 70, 220, 66, '索引卡（词表）', { small: true, on: !done, tone: done ? C.line : C.orange });
    text(ctx, '部署时：', 1160, 96, { size: 20, tone: C.muted });

    ctx.save();
    ctx.globalAlpha = done ? 0.32 : 1;
    ctx.strokeStyle = done ? C.muted : C.blue;
    ctx.lineWidth = 2.5;
    ctx.setLineDash(done ? [8, 6] : []);
    roundRect(ctx, 1160, 110, 250, 78, 10);
    ctx.stroke();
    ctx.restore();
    text(ctx, 'CLIP 文本编码器', 1180, 142, { size: 21, tone: done ? C.muted : C.blue, weight: '600' });
    text(ctx, done ? '已移除' : '每次推理都要跑', 1180, 172, { size: 18, tone: done ? C.green : C.red });

    // 数字
    const fps = done ? 52.0 : 17.6;
    const par = done ? 48 : 110;
    text(ctx, 'FPS（V100）', 900, 230, { size: 19, tone: C.muted });
    text(ctx, fps.toFixed(1), 900, 292, { size: 50, tone: done ? C.green : C.red, weight: '700' });
    text(ctx, '参数', 1080, 230, { size: 19, tone: C.muted });
    text(ctx, `${par}M`, 1080, 292, { size: 50, tone: C.ink, weight: '700' });
    text(ctx, done ? '重参数化后：词进了权重，编码器可以卸下' : '原始版本：每次都要先编码一遍词', 900, 336, {
      size: 19,
      tone: done ? C.green : C.muted,
    });
    text(ctx, '数值为 YOLO-World-L 在 LVIS 上的实测（Table 2）', 900, 402, { size: 17, tone: C.muted });
  }, [done]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <canvas ref={ref} />
      <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
        <button
          onClick={() => setDone((v) => !v)}
          style={{
            fontSize: 22,
            padding: '9px 22px',
            borderRadius: 10,
            border: `2px solid ${done ? C.green : C.orange}`,
            background: done ? 'rgba(34,141,92,0.12)' : 'rgba(240,126,71,0.12)',
            color: C.ink,
            cursor: 'pointer',
          }}
        >
          {done ? '取下词条，回到原始版本' : '把词贴到书脊上'}
        </button>
        <span style={{ fontSize: 20, color: C.muted }}>
          换词表时仍需重新编码一次，但之后每次取书都不再付出这笔开销
        </span>
      </div>
    </div>
  );
}
