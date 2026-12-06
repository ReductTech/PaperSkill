// ch9-ana 路 类比动画（560×140，4.0 s 循环）
// 码头上挂着两块不同规则的记分榜：同一条船，换一把尺子名次就变了。
import React from 'react';
import type { WidgetProps } from './registry';
import { P, useScene, scene, boat, footer, label, rr, clamp, ease, lerp } from './fishKit';

const W = 560;
const H = 140;
const LOOP = 4000;

function board(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  title: string,
  big: string,
  small: string,
  color: string,
  glow: number
) {
  ctx.save();
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  ctx.globalAlpha = 0.92;
  rr(ctx, x, y, w, h, 8);
  ctx.fill();
  ctx.stroke();
  ctx.globalAlpha = 0.12 + 0.2 * glow;
  ctx.fillStyle = color;
  rr(ctx, x, y, w, 22, 8);
  ctx.fill();
  ctx.restore();
  label(ctx, title, x + 10, y + 15, { size: 10.5, color, bold: true });
  label(ctx, big, x + 10, y + 50, { size: 24, color: P.ink, bold: true });
  label(ctx, small, x + 10, y + 68, { size: 10, color: P.muted });
}

export const Ch9Ana: React.FC<WidgetProps> = () => {
  const ref = useScene(W, H, (ctx, t) => {
    const p = (t % LOOP) / LOOP;
    scene(ctx, W, H);

    // 码头的护栏
    ctx.fillStyle = 'rgba(39, 68, 110, 0.35)';
    ctx.fillRect(0, 14, W, 2);

    const move = ease(clamp((p - 0.2) / 0.55, 0, 1));
    const onRight = move > 0.5;

    board(ctx, 44, 22, 208, 80, 'VOC 07+12 · mAP@0.5', '69.9', '同一把尺子，同一个模型', P.blue, onRight ? 0 : 1);
    board(
      ctx,
      308,
      22,
      208,
      80,
      'COCO · 换一把尺子',
      onRight ? '21.5' : '42.1',
      'mAP@[.5,.95] 比 @0.5 严得多',
      P.purple,
      onRight ? 1 : 0
    );

    // 同一条船从左边那块榜滑到右边那块榜；「同一个模型」写在两榜之间的空隙里，
    // 不跟着船走，避免动画途中压住两块榜下方的小字。
    const bx = lerp(148, 412, move);
    boat(ctx, bx, 96, 0.62, P.orange);
    label(ctx, '同一个模型', 280, 34, { size: 10, color: P.orange, align: 'center', bold: true });

    footer(ctx, W, H, '两块榜：换了水域，也换了尺子', '42.1 与 21.5 不能并排比', 'purple', 0.35 + 0.5 * move);
  });
  return <canvas ref={ref} />;
};

export default Ch9Ana;
