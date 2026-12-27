import React, { useEffect, useRef } from 'react';
import { C, book, box, plank, setupCanvas, text } from './yolo-kit';

const W = 300;
const H = 250;

const COLS = [
  {
    title: '它能做到',
    tone: C.green,
    items: ['用名词、短语甚至一句描述指定要找的东西', '13M 的小模型也能 74 FPS 跑开放词表', '同一套权重可微调成闭集检测或实例分割'],
  },
  {
    title: '它要付的代价',
    tone: C.orange,
    items: ['小目标弱：图钉、硬币这类容易漏（本次实测）', '稀有类仍偏弱：APr 27.6 对 APf 38.0', '换一套词要重新编码，重参数化后还得重烤'],
  },
  {
    title: '别误读这三件事',
    tone: C.purple,
    items: ['LVIS 用的是 Fixed AP，不能与普通 AP 横比', '速度是单张 V100、无 TensorRT 的结果', '我们的对照实验是定性观察，别当基准'],
  },
];

export function YoloLimits() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const ctx = setupCanvas(ref.current as HTMLCanvasElement, W, H);
    if (!ctx) return;
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = C.bg;
    ctx.fillRect(0, 0, W, H);
    plank(ctx, 16, 190, 268, 8);
    for (let i = 0; i < 9; i += 1) {
      const bh = 92 - ((i * 31) % 4) * 9;
      book(ctx, 26 + i * 28, 190 - bh, 22, bh, i + 2, { dim: i !== 5 });
    }
    box(ctx, 26 + 5 * 28 - 6, 190 - 96 - 8, 34, 104, { tone: C.green, label: '你要的', lw: 2.5 });
    text(ctx, '框住的是它，但不保证是同一本', 150, 232, { size: 15, tone: C.muted, align: 'center' });
  }, []);

  return (
    <div style={{ display: 'flex', gap: 26, alignItems: 'flex-start' }}>
      <div style={{ flex: 1, display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 20 }}>
        {COLS.map((c) => (
          <div key={c.title} style={{ borderTop: `4px solid ${c.tone}`, paddingTop: 12 }}>
            <div style={{ fontSize: 27, fontWeight: 700, color: c.tone, marginBottom: 14 }}>{c.title}</div>
            {c.items.map((t) => (
              <div key={t} style={{ fontSize: 22, color: C.ink, lineHeight: 1.5, marginBottom: 16, paddingLeft: 14, position: 'relative' }}>
                <span style={{ position: 'absolute', left: 0, color: c.tone }}>·</span>
                {t}
              </div>
            ))}
          </div>
        ))}
      </div>
      <canvas ref={ref} style={{ borderRadius: 12, flex: '0 0 300px' }} />
    </div>
  );
}
