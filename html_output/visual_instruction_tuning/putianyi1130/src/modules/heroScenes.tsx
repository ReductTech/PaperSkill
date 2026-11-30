import React, { useEffect, useRef } from 'react';
import { setupCanvas, observeCanvas } from '../lib/canvasKit';
import type { WidgetProps } from './registry';
import { SEM, clearScene, roundRect, drawSceneLabel } from './sceneKit';

// 封面两栏对照。左：任务各配一张专用工单，轮流被点亮；右：一句指令轮换三种任务，
// 汇入同一个模型。画面沿用裁衣台的木色横线，保持与正文类比卡一致。

const W = 520;
const H = 140;

function pill(
  ctx: CanvasRenderingContext2D,
  x: number, y: number, w: number, h: number,
  fill: string, stroke: string, label: string, color: string, size = 12, weight = 600,
) {
  roundRect(ctx, x, y, w, h, 7);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px "Noto Sans SC", system-ui, sans-serif`;
  ctx.textAlign = 'left';
  ctx.fillText(label, x + 10, y + h / 2 + size / 2 - 1);
}

function drawOld(ctx: CanvasRenderingContext2D, p: number): void {
  clearScene(ctx, W, H);
  drawSceneLabel(ctx, 18, 20, '一任务一模型', SEM.red, 12);

  const cards = [
    { x: 18, y: 28, t: '分类' },
    { x: 266, y: 28, t: '检测' },
    { x: 18, y: 72, t: '描述' },
    { x: 266, y: 72, t: '问答' },
  ];
  const active = Math.floor(p * 4) % 4;

  cards.forEach((c, i) => {
    const on = i === active;
    pill(ctx, c.x, c.y, 236, 38, on ? 'rgba(196,63,82,0.13)' : SEM.white,
      on ? SEM.red : 'rgba(196,63,82,0.30)', c.t, on ? SEM.red : SEM.muted, 13, on ? 700 : 500);
    ctx.fillStyle = 'rgba(104,119,143,0.75)';
    ctx.font = '11px "Noto Sans SC", system-ui, sans-serif';
    ctx.fillText('专用结构', c.x + 164, c.y + 23);
    if (on) {
      ctx.beginPath();
      ctx.arc(c.x + 220, c.y + 19, 3.5, 0, Math.PI * 2);
      ctx.fillStyle = SEM.red;
      ctx.fill();
    }
  });

  ctx.strokeStyle = 'rgba(196,63,82,0.35)';
  ctx.lineWidth = 1.5;
  ctx.setLineDash([4, 4]);
  ctx.beginPath();
  ctx.moveTo(254, 54);
  ctx.lineTo(266, 54);
  ctx.moveTo(254, 106);
  ctx.lineTo(266, 106);
  ctx.moveTo(136, 74);
  ctx.lineTo(136, 86);
  ctx.moveTo(384, 74);
  ctx.lineTo(384, 86);
  ctx.stroke();
  ctx.setLineDash([]);

}

function drawNew(ctx: CanvasRenderingContext2D, p: number): void {
  clearScene(ctx, W, H);
  const asks = ['把这张图分类', '框出图里的物体', '描述这张图'];
  const outs = ['街景，含车辆与行人', '3 个人、1 辆车', '一辆 SUV 停在车库'];
  const idx = Math.floor(p * 3) % 3;

  drawSceneLabel(ctx, 18, 20, '一句指令', SEM.blue, 12);
  pill(ctx, 18, 34, 152, 52, SEM.white, SEM.blue, '指令', SEM.blue, 11, 600);
  ctx.fillStyle = SEM.ink;
  ctx.font = '600 13px "Noto Sans SC", system-ui, sans-serif';
  ctx.fillText(asks[idx], 28, 72);

  ctx.strokeStyle = SEM.blue;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(174, 60);
  ctx.lineTo(206, 60);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(206, 60);
  ctx.lineTo(198, 55);
  ctx.lineTo(198, 65);
  ctx.closePath();
  ctx.fillStyle = SEM.blue;
  ctx.fill();

  pill(ctx, 210, 24, 188, 70, 'rgba(34,141,92,0.08)', SEM.green, 'LLaVA', SEM.green, 14, 700);
  ctx.fillStyle = SEM.muted;
  ctx.font = '11px "Noto Sans SC", system-ui, sans-serif';
  ctx.fillText('同一组参数', 320, 42);
  ctx.fillStyle = SEM.green;
  ctx.font = '600 12px "Noto Sans SC", system-ui, sans-serif';
  ctx.fillText(`→ ${outs[idx]}`, 222, 78);

  ['分类', '检测', '描述'].forEach((t, i) => {
    const on = i === idx;
    pill(ctx, 210 + i * 62, 96, 56, 20, on ? 'rgba(39,68,110,0.10)' : SEM.white,
      on ? SEM.blue : SEM.line, t, on ? SEM.blue : SEM.muted, 11, on ? 700 : 500);
  });

}

const HeroBase: React.FC<{ variant: 'old' | 'new' }> = ({ variant }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const startRef = useRef<number>(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let ctx: CanvasRenderingContext2D;
    try {
      ctx = setupCanvas(canvas, W, H);
      canvas.classList.add('is-ready');
    } catch {
      return;
    }
    let raf: number | null = null;
    const tick = (now: number) => {
      if (!startRef.current) startRef.current = now;
      const p = ((now - startRef.current) % 4000) / 4000;
      if (variant === 'old') drawOld(ctx, p);
      else drawNew(ctx, p);
      raf = requestAnimationFrame(tick);
    };
    const stop = () => {
      if (raf) cancelAnimationFrame(raf);
      raf = null;
    };
    const start = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };
    const disconnect = observeCanvas(canvas, start, stop);
    return () => {
      stop();
      disconnect();
    };
  }, [variant]);

  return <canvas ref={canvasRef} width={W} height={H} aria-label="传统方法与本文方法对比" />;
};

export const HeroOld: React.FC<WidgetProps> = () => <HeroBase variant="old" />;
export const HeroNew: React.FC<WidgetProps> = () => <HeroBase variant="new" />;
