import React, { useState } from 'react';
import { C, text, card, useCanvas } from './qw-kit';

const CW = 1472;
const CH = 488;
const DUR = [10, 60, 300, 600, 1800, 3600, 7200, 10800]; // seconds: 10s … 3h
const LABEL = ['10 秒', '1 分钟', '5 分钟', '10 分钟', '30 分钟', '1 小时', '2 小时', '3 小时'];

export function QwVideo() {
  const [di, setDi] = useState(4);
  const [fps, setFps] = useState(1);
  const dur = DUR[di];
  const rawFrames = Math.ceil(dur * fps);
  const frames = Math.min(rawFrames, 768);
  const tokens = frames * 32; // 24576 / 768 = 32 平均, 示意
  const capped = rawFrames > 768;
  const eff = frames / dur;

  const ref = useCanvas(
    (ctx) => {
      // timeline strip
      const x0 = 48;
      const x1 = 1420;
      const ty = 150;
      card(ctx, x0, ty - 26, x1 - x0, 78, { fill: C.faint, stroke: 'transparent', radius: 12 });
      text(ctx, `视频时长 ${LABEL[di]}`, x0 + 4, ty - 40, { size: 24, tone: C.ink, weight: 700 });
      text(ctx, `抽 ${fps} 帧/秒`, x0 + 240, ty - 40, { size: 20, tone: C.muted });
      // frames as ticks (aggregate if too many)
      const n = Math.min(768, rawFrames);
      const show = Math.min(64, n);
      for (let i = 0; i < show; i += 1) {
        const fx = x0 + 24 + (i / Math.max(1, show - 1)) * (x1 - x0 - 48);
        ctx.fillStyle = capped ? 'rgba(196,63,82,0.55)' : 'rgba(39,68,110,0.55)';
        ctx.fillRect(fx - 1.5, ty - 10, 3, 46);
      }
      text(ctx, `共 ${rawFrames} 帧 → ${capped ? '被截到 768 帧' : `${frames} 帧`}`, x0, ty + 86, { size: 21, tone: capped ? C.red : C.ink2 });

      // stats cards
      const cy = 272;
      card(ctx, 48, cy, 400, 162, { fill: capped ? C.redSoft : C.faint, stroke: 'transparent', radius: 12 });
      text(ctx, '实际喂进去', 76, cy + 40, { size: 19, tone: C.muted });
      text(ctx, `${frames}`, 76, cy + 104, { size: 52, tone: capped ? C.red : C.blue, weight: 700 });
      text(ctx, '帧（上限 768）', 76 + 130, cy + 100, { size: 22, tone: C.ink2 });
      text(ctx, capped ? `等效 ${eff.toFixed(2)} 帧/秒，内容被跳着看` : '没撞上限：可以按原帧率喂', 76, cy + 150, { size: 18, tone: C.ink2 });

      card(ctx, 476, cy, 420, 162, { fill: C.faint, stroke: 'transparent', radius: 12 });
      text(ctx, '视频 token（上限 24,576）', 504, cy + 40, { size: 19, tone: C.muted });
      text(ctx, `${tokens.toLocaleString()}`, 504, cy + 104, { size: 46, tone: tokens > 24576 ? C.red : C.green, weight: 700 });
      text(ctx, `按每帧约 32 个 token 估（24,576 ÷ 768，示意）`, 504, cy + 148, { size: 17, tone: C.muted });

      // explanation
      card(ctx, 924, cy, 496, 168, { fill: '#fff', stroke: C.line, radius: 12 });
      text(ctx, '论文的约束（§3.3.4）', 952, cy + 34, { size: 20, tone: C.ink, weight: 700 });
      text(ctx, '所有评测都把每段视频最多看 768 帧，', 952, cy + 70, { size: 19, tone: C.ink2 });
      text(ctx, '总视频 token 不超过 24,576。', 952, cy + 96, { size: 19, tone: C.ink2 });
      text(ctx, '“能看几分钟到几小时”靠的是动态抽帧，', 952, cy + 126, { size: 19, tone: C.ink2 });
      text(ctx, '不是固定 1 fps 硬扫。', 952, cy + 150, { size: 19, tone: C.ink2 });

      text(ctx, '小时级视频按每秒 1 帧会撞上限；扔进 768 帧预算里，靠的是动态抽帧（按内容决定哪一秒多看几帧）。', 48, 476, { size: 19, tone: C.muted });
    },
    [di, fps],
    { w: CW, h: CH },
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      <canvas ref={ref} />
      <div style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '0 48px' }}>
        <span style={{ fontSize: 21, color: C.ink2 }}>时长</span>
        <input type="range" min={0} max={DUR.length - 1} step={1} value={di} onChange={(e) => setDi(Number(e.target.value))} style={{ flex: 1, accentColor: C.blue }} />
        <span style={{ fontSize: 21, color: C.ink, fontWeight: 600, minWidth: 80 }}>{LABEL[di]}</span>
        <span style={{ fontSize: 21, color: C.ink2, marginLeft: 12 }}>抽帧率</span>
        {[0.5, 1, 2, 4].map((f) => (
          <button
            key={f}
            onClick={() => setFps(f)}
            style={{
              fontSize: 19, padding: '5px 14px', borderRadius: 16, cursor: 'pointer',
              border: '1.5px solid ' + C.blue,
              background: fps === f ? C.blue : '#fff', color: fps === f ? '#fff' : C.blue,
              fontWeight: fps === f ? 700 : 500,
            }}
          >
            {f} fps
          </button>
        ))}
      </div>
    </div>
  );
}
