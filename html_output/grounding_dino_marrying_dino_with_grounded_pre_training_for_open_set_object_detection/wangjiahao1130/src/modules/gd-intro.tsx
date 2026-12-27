import React, { useEffect, useRef } from 'react';
import { C, drawBox, drawItem, drawFlag, drawNote, drawStall, drawVendor, setupCanvas } from './gd-kit';

const W = 860;
const H = 500;

const ITEMS: [Parameters<typeof drawItem>[1], number, number, number][] = [
  ['cup', 128, 408, 0.95],
  ['radio', 258, 402, 0.9],
  ['slipper', 372, 420, 0.9],
  ['lamp', 486, 396, 0.85],
  ['frame', 590, 402, 0.8],
  ['plant', 690, 392, 0.72],
];

const MAP = [
  { left: '桌上这一堆杂物', right: '输入：一张图像' },
  { left: '买家说的那句话', right: '输入：一段文本（类别名或描述）' },
  { left: '摊主圈出来的那件', right: '输出：（框，名词短语）成对出现' },
];

/** 第一页：把生活场景与论文的输入输出形式并排放在一起。 */
export function GdIntro() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const ctx = setupCanvas(ref.current as HTMLCanvasElement, W, H);
    if (!ctx) return;
    ctx.clearRect(0, 0, W, H);
    drawStall(ctx, W, H, { lampX: 90 });

    ITEMS.forEach(([k, x, y, s]) => {
      drawItem(ctx, k, x, y, s);
    });

    drawVendor(ctx, 790, 446, 0.9, { arm: Math.PI * 0.44 });

    drawNote(ctx, 36, 24, 210, 132, ['装热水的', '有把儿的', '蓝的'], { title: '买家的话', size: 19 });
    drawNote(ctx, 268, 24, 176, 118, ['杯子', '台灯', '相框'], { title: '摊主的清单', size: 18 });

    // 三个候选旗 + 最终框
    drawFlag(ctx, 258, 350, { scale: 0.9, tone: C.flag });
    drawFlag(ctx, 372, 368, { scale: 0.9, tone: C.flag });
    drawFlag(ctx, 128, 356, { scale: 0.9, tone: C.green });
    drawBox(ctx, 92, 330, 78, 88, { tone: C.green, label: 'cup', lw: 3 });

    ctx.save();
    ctx.fillStyle = 'rgba(255,253,248,0.9)';
    ctx.fillRect(452, 22, 340, 34);
    ctx.fillStyle = C.ink;
    ctx.font = '20px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('一句话进来，一个框出去', 464, 46);
    ctx.restore();
  }, []);

  return (
    <div style={{ display: 'flex', gap: 28, alignItems: 'flex-start' }}>
      <canvas ref={ref} style={{ display: 'block' }} />

      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div style={{ fontSize: 22, color: C.muted }}>画面里的三样东西，正好对应论文的三样东西</div>

        {MAP.map((m, i) => (
          <div
            key={m.left}
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr 40px 1.15fr',
              alignItems: 'center',
              gap: 10,
              padding: '12px 14px',
              borderRadius: 12,
              background: i === 2 ? 'rgba(47,143,91,0.08)' : 'rgba(255,255,255,0.55)',
              border: `1px solid ${i === 2 ? 'rgba(47,143,91,0.25)' : 'rgba(31,42,58,0.10)'}`,
            }}
          >
            <div style={{ fontSize: 24, color: C.ink }}>{m.left}</div>
            <div style={{ fontSize: 24, color: C.muted, textAlign: 'center' }}>→</div>
            <div style={{ fontSize: 22, color: i === 2 ? C.green : C.ink, fontWeight: i === 2 ? 600 : 400 }}>
              {m.right}
            </div>
          </div>
        ))}

        <div style={{ fontSize: 23, color: C.ink, lineHeight: 1.5, marginTop: 4 }}>
          所以「找杯子」既可以问成一小串类别名（开放集检测），也可以问成一句描述（指代检测）——
          论文用同一个模型接住两种问法；但指代要做得准，还得加 RefC 这类数据（见第 12 页）。
        </div>
        <div style={{ fontSize: 21, color: C.muted, lineHeight: 1.45 }}>
          下面先把老办法的硬限制摆出来：清单是写死的，描述不是。
        </div>
      </div>
    </div>
  );
}
