import React, { useEffect, useRef } from 'react';
import { C, drawBox, drawItem, drawStall, setupCanvas } from './gd-kit';

const W = 430;
const H = 430;

const COLS = [
  {
    title: '它能做',
    tone: C.green,
    items: ['用任意描述框出物体，不必重训分类头', '检测与指代共用一套结构，指代需 RefC 数据', '只给类别名也能当开放集检测器用'],
  },
  {
    title: '它做不到',
    tone: C.red,
    items: ['稀有类不如专用模型（LVIS 稀有落后 6.4）', '细粒度指代需要 RefC 这类数据', '文本最多 256 个 token'],
  },
  {
    title: '论文自认',
    tone: C.purple,
    items: ['稀有类偏低可能与 DETR 架构有关', '更大规模训练留作未来工作', '与 DetCLIPv2 仍有差距（数据规模不同）'],
  },
];

export function GdBoundary() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const ctx = setupCanvas(ref.current as HTMLCanvasElement, W, H);
    if (!ctx) return;
    ctx.clearRect(0, 0, W, H);
    drawStall(ctx, W, H, { lampX: 54 });

    drawItem(ctx, 'cup', 96, 300, 0.92);
    drawItem(ctx, 'plant', 214, 296, 0.72, { dim: true });
    drawItem(ctx, 'frame', 318, 300, 0.8, { dim: true });
    drawBox(ctx, 62, 190, 72, 116, { tone: C.green, label: 'cup' });

    ctx.fillStyle = 'rgba(255,253,248,0.88)';
    ctx.fillRect(0, 8, W, 34);
    ctx.fillStyle = C.ink;
    ctx.font = '19px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('框住的是它，但不一定是你要的那只', 14, 32);
  }, []);

  return (
    <div style={{ display: 'flex', gap: 26, alignItems: 'flex-start' }}>
      <div style={{ flex: 1, display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 18 }}>
        {COLS.map((c) => (
          <div key={c.title} style={{ borderTop: `4px solid ${c.tone}`, paddingTop: 12 }}>
            <div style={{ fontSize: 27, fontWeight: 700, color: c.tone, marginBottom: 12 }}>{c.title}</div>
            {c.items.map((t) => (
              <div
                key={t}
                style={{
                  fontSize: 22,
                  color: C.ink,
                  lineHeight: 1.45,
                  marginBottom: 14,
                  paddingLeft: 14,
                  position: 'relative',
                }}
              >
                <span style={{ position: 'absolute', left: 0, color: c.tone }}>·</span>
                {t}
              </div>
            ))}
          </div>
        ))}
        <div style={{ gridColumn: '1 / -1', marginTop: 6, padding: '14px 18px', borderRadius: 12, background: 'rgba(31,42,58,0.06)' }}>
          <span style={{ fontSize: 20, color: C.muted, marginRight: 14 }}>带走一句</span>
          <span style={{ fontSize: 24, fontWeight: 600, color: C.ink, lineHeight: 1.4 }}>
            它把「你描述的」框出来了，但不保证是「你要的」——开放集不等于万能。
          </span>
        </div>
      </div>
      <canvas ref={ref} style={{ display: 'block', borderRadius: 12 }} />
    </div>
  );
}
