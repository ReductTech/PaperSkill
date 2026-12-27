import React, { useState } from 'react';
import { C, text, card, useCanvas } from './qw-kit';

const CW = 1472;
const CH = 508;
const OW = 1344;
const OH = 896;

function linesOfPhoto(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, blur: number) {
  ctx.save();
  ctx.globalAlpha = Math.max(0.22, 1 - blur * 0.75);
  for (let i = 0; i < 7; i += 1) {
    ctx.fillStyle = i % 2 ? 'rgba(39,68,110,0.36)' : 'rgba(104,119,143,0.26)';
    ctx.fillRect(x, y + i * (h / 8) + h * 0.06, w * (0.55 + ((i * 37) % 40) / 100), Math.max(2, h * 0.04));
  }
  ctx.restore();
}

export function QwShrink() {
  const [longSide, setLongSide] = useState(448);
  const k = longSide / OW;
  const th = Math.round(OH * k);
  const nativePatch = (OW / 14) * (OH / 14);
  const scaledPatch = Math.max(1, Math.round(longSide / 14)) * Math.max(1, Math.round(th / 14));
  const cut = 1 - scaledPatch / nativePatch;
  const blur = Math.min(1, Math.max(0, (640 - longSide) / 420));

  const ref = useCanvas(
    (ctx) => {
      // left: original
      const lx = 44;
      const ly = 66;
      const lw = 420;
      const lh = 248;
      card(ctx, lx, ly, lw, lh, { fill: '#fff', stroke: C.line, radius: 8, width: 1.3 });
      text(ctx, '原片 1344 × 896（示意画面）', lx + 12, ly + 28, { size: 20, tone: C.ink, weight: 600 });
      card(ctx, lx + 16, ly + 44, lw - 32, lh - 62, { fill: C.paper, stroke: C.line, radius: 4 });
      linesOfPhoto(ctx, lx + 34, ly + 58, lw - 68, lh - 100, 0);
      ctx.fillStyle = 'rgba(232,116,60,0.36)';
      ctx.beginPath();
      ctx.ellipse(lx + lw - 110, ly + lh - 92, 56, 38, 0, 0, Math.PI * 2);
      ctx.fill();
      text(ctx, '6144 patch → 4 合 1 → 1536 token', lx, ly + lh + 30, { size: 21, tone: C.green, weight: 600 });
      text(ctx, '标签、菜单小字、表格细线都还在', lx, ly + lh + 60, { size: 19, tone: C.ink2 });

      // center: arrow band with scaling
      text(ctx, '缩到长边', 540, 88, { size: 20, tone: C.muted });
      text(ctx, `${longSide}`, 540, 140, { size: 54, tone: C.red, weight: 700 });
      text(ctx, 'px', 660, 140, { size: 24, tone: C.red });
      const frac = 1 - cut;
      text(ctx, `只留原图 ${(frac * 100).toFixed(0)}% 的 patch`, 540, 176, { size: 19, tone: C.red });

      // calibration: absolute pixel coordinates do not change with resizing
      text(ctx, '坐标是绝对像素，', 540, 212, { size: 17, tone: C.green, weight: 700 });
      text(ctx, '不随缩放变；缩图丢的是', 540, 236, { size: 17, tone: C.ink2 });
      text(ctx, '细节和可读性，不是坐标尺度。', 540, 260, { size: 17, tone: C.ink2 });

      // right: resized
      const rx = 800;
      const ry = 66;
      const rw = 300;
      const rh = Math.max(40, Math.round((rw * th) / longSide));
      card(ctx, rx, ry, rw, rh + 0, { fill: '#fff', stroke: C.line, radius: 8, width: 1.3 });
      const px = rx + 8;
      const py = ry + 8;
      const pw = rw - 16;
      const ph = rh - 16;
      card(ctx, px, py, pw, ph, { fill: C.paper, stroke: C.line, radius: 4 });
      linesOfPhoto(ctx, px + 10, py + 10, pw - 20, ph - 20, blur);
      text(ctx, `缩后 ${longSide} × ${th}`, rx, ry + rh + 30, { size: 20, tone: C.ink, weight: 600 });
      text(ctx, blur > 0.5 ? '字已经糊成条了' : blur > 0.2 ? '细字开始含糊' : '和原片差不多', rx, ry + rh + 58, { size: 19, tone: blur > 0.2 ? C.red : C.green });

      // bottom strip: two patch grids comparison (sized by patch count)
      card(ctx, 44, 400, 1290, 96, { fill: C.faint, stroke: 'transparent', radius: 10 });
      text(ctx, '模型能看到的 patch：', 66, 436, { size: 20, tone: C.muted });
      const maxP = 6144;
      const w1 = Math.max(4, (6144 / maxP) * 520);
      const w2 = Math.max(4, (scaledPatch / maxP) * 520);
      card(ctx, 280, 420, w1, 22, { fill: C.green, stroke: 'transparent', radius: 4 });
      card(ctx, 280, 452, w2, 22, { fill: C.red, stroke: 'transparent', radius: 4 });
      text(ctx, '原尺寸：6144 个 patch', 280 + w1 + 12, 438, { size: 18, tone: C.green });
      text(ctx, `缩后：${scaledPatch} 个 patch（少掉 ${(cut * 100).toFixed(0)}%）`, 280 + w2 + 12, 470, { size: 18, tone: C.red });
    },
    [longSide],
    { w: CW, h: CH },
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      <canvas ref={ref} />
      <div style={{ display: 'flex', alignItems: 'center', gap: 20, padding: '0 48px' }}>
        <span style={{ fontSize: 23, color: C.ink2 }}>统一缩到长边</span>
        <input
          type="range"
          min={224}
          max={1024}
          step={28}
          value={longSide}
          onChange={(e) => setLongSide(Number(e.target.value))}
          style={{ flex: 1, accentColor: C.red }}
        />
        <span style={{ fontSize: 23, color: C.ink, fontWeight: 600, minWidth: 120 }}>{longSide} px</span>
      </div>
    </div>
  );
}
