import React, { useEffect, useRef } from 'react';
import { setupCanvas, observeCanvas, clamp, easeInOutQuad } from '../lib/canvasKit';
import type { WidgetProps } from './registry';
import {
  SEM,
  clearScene,
  drawCloth,
  drawTape,
  drawScissors,
  drawNeedle,
  drawHanger,
  drawPin,
  drawSceneLabel,
  roundRect,
} from './sceneKit';

// The nine automatic analogy cards. One subject, one verb, one goal; the whole
// tutorial stays on the same cutting table with the same cloth, tape and hanger.
// Loop length is 3.2 s and the motion is paused while the card is off-screen.

const W = 560;
const H = 140;

type Variant =
  | 'measure'
  | 'cut'
  | 'write'
  | 'trim'
  | 'stitch'
  | 'sew'
  | 'grade'
  | 'hang'
  | 'tie';

function drawMeasure(ctx: CanvasRenderingContext2D, p: number): void {
  const q = easeInOutQuad(p);
  drawCloth(ctx, 60, 34, 140, 64, SEM.light);

  /* 皮尺：木色尺身、刻度与数字 */
  const x0 = 64;
  const x1 = 470;
  const y = 112;
  ctx.fillStyle = SEM.wood;
  ctx.fillRect(x0, y - 5, x1 - x0, 10);
  ctx.strokeStyle = 'rgba(33,50,74,0.45)';
  ctx.lineWidth = 1.2;
  ctx.font = '10px "Noto Sans SC", system-ui, sans-serif';
  for (let i = 0; i <= 10; i += 1) {
    const x = x0 + ((x1 - x0) * i) / 10;
    ctx.beginPath();
    ctx.moveTo(x, y - 9);
    ctx.lineTo(x, y - 3);
    ctx.stroke();
    ctx.fillStyle = SEM.muted;
    ctx.fillText(String(70 + i * 5), x - 6, y + 17);
  }

  /* 已量长度与落针位置 */
  const end = x0 + (x1 - x0) * q;
  ctx.strokeStyle = SEM.orange;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x0, y - 12);
  ctx.lineTo(end, y - 12);
  ctx.stroke();
  drawPin(ctx, end, y - 17, SEM.orange);

  drawSceneLabel(ctx, 64, 22, '量体', SEM.blue, 12);
  drawSceneLabel(ctx, 330, 26, `读数 ${Math.round(70 + q * 50)} cm`, SEM.blue, 12);
}

function drawCut(ctx: CanvasRenderingContext2D, p: number): void {
  const q = easeInOutQuad(p);

  /* 裁衣台 */
  ctx.fillStyle = SEM.wood;
  ctx.fillRect(24, 119, 512, 3);

  /* 一块布，布面画出版型线 */
  drawCloth(ctx, 40, 30, 238, 76, SEM.light);
  ctx.save();
  ctx.strokeStyle = 'rgba(33,50,74,0.22)';
  ctx.lineWidth = 1;
  ctx.setLineDash([4, 4]);
  for (let i = 1; i <= 3; i += 1) {
    const x = 40 + (238 / 4) * i;
    ctx.beginPath();
    ctx.moveTo(x, 30);
    ctx.lineTo(x, 106);
    ctx.stroke();
  }
  ctx.restore();

  /* 裁切线：虚线是计划，实线是已裁部分 */
  ctx.strokeStyle = SEM.red;
  ctx.lineWidth = 2;
  ctx.setLineDash([6, 5]);
  ctx.beginPath();
  ctx.moveTo(46, 96);
  ctx.lineTo(276, 96);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.strokeStyle = SEM.ink;
  ctx.beginPath();
  ctx.moveTo(46, 96);
  ctx.lineTo(46 + 230 * q, 96);
  ctx.stroke();
  drawScissors(ctx, 46 + 230 * q, 96, SEM.ink, 0.8);

  /* 右侧三种版型依次出现 */
  const fits = ['贴身', '宽松', '加长'];
  const xs = [334, 400, 466];
  fits.forEach((name, i) => {
    const t = clamp((p - 0.3 - i * 0.16) / 0.24, 0, 1);
    if (t <= 0) return;
    ctx.globalAlpha = t;
    drawHanger(ctx, xs[i] + 21, 34, 24, SEM.muted);
    roundRect(ctx, xs[i], 52, 42, 56, 6);
    ctx.fillStyle = i === 0 ? 'rgba(39,68,110,0.10)' : 'rgba(34,141,92,0.10)';
    ctx.fill();
    ctx.strokeStyle = i === 0 ? SEM.blue : SEM.green;
    ctx.lineWidth = 2;
    ctx.stroke();
    drawSceneLabel(ctx, xs[i] + 8, 84, name, SEM.ink, 12);
    ctx.globalAlpha = 1;
  });

  drawSceneLabel(ctx, 40, 18, '一块布', SEM.blue, 13);
  drawSceneLabel(ctx, 456, 14, '三种版型', SEM.green, 12);
}

function drawWrite(ctx: CanvasRenderingContext2D, p: number): void {
  roundRect(ctx, 52, 14, 348, 112, 8);
  ctx.fillStyle = SEM.white;
  ctx.fill();
  ctx.strokeStyle = SEM.dark;
  ctx.lineWidth = 2;
  ctx.stroke();

  const rows = [
    { y: 40, text: '五句描述：一辆黑色 SUV' },
    { y: 64, text: '边界框：person 3、car 4' },
    { y: 88, text: '类别与归一化坐标已记' },
    { y: 112, text: '出题人：从头到尾未见原图' },
  ];

  /* 行首小方框，示意单子上的填写项 */
  rows.forEach((r) => {
    ctx.strokeStyle = SEM.line;
    ctx.lineWidth = 1.2;
    ctx.strokeRect(64, r.y - 9, 7, 7);
    ctx.strokeStyle = 'rgba(33,50,74,0.16)';
    ctx.beginPath();
    ctx.moveTo(78, r.y + 4);
    ctx.lineTo(388, r.y + 4);
    ctx.stroke();
  });

  const total = p * rows.length * 1.15;
  let penX = 80;
  let penY = rows[0].y;

  ctx.font = '600 12px "Noto Sans SC", system-ui, sans-serif';
  rows.forEach((r, idx) => {
    const local = clamp(total - idx, 0, 1);
    if (local <= 0) return;
    const shown = r.text.slice(0, Math.ceil(r.text.length * local));
    ctx.fillStyle = SEM.ink;
    ctx.fillText(shown, 80, r.y);
    if (local < 1) {
      penX = 80 + ctx.measureText(shown).width;
      penY = r.y;
    } else {
      penX = 80 + ctx.measureText(r.text).width;
      penY = r.y;
    }
  });

  /* 笔尖：行末抬起，落回下一行开头 */
  const frac = total % 1;
  const lift = frac < 0.1 || frac > 0.95 ? -7 : 0;
  ctx.strokeStyle = SEM.orange;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(penX + 2, penY - 3 + lift);
  ctx.lineTo(penX - 8, penY - 20 + lift);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(penX + 2, penY - 3 + lift, 2.2, 0, Math.PI * 2);
  ctx.fillStyle = SEM.orange;
  ctx.fill();

  drawSceneLabel(ctx, 408, 40, '尺寸单');
}

function drawTrim(ctx: CanvasRenderingContext2D, p: number): void {
  const q = easeInOutQuad(p);
  drawCloth(ctx, 70, 30, 312, 80, SEM.light);

  /* 目标宽度线与剪切位置 */
  ctx.strokeStyle = SEM.green;
  ctx.lineWidth = 2;
  ctx.setLineDash([5, 5]);
  ctx.beginPath();
  ctx.moveTo(318, 26);
  ctx.lineTo(318, 114);
  ctx.stroke();
  ctx.setLineDash([]);

  const cutX = 382 - 64 * q;
  ctx.strokeStyle = SEM.red;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cutX, 34);
  ctx.lineTo(cutX, 106);
  ctx.stroke();

  /* 剪刀沿竖线向下裁 */
  ctx.save();
  ctx.translate(cutX, 34 + 72 * q);
  ctx.rotate(Math.PI / 2);
  drawScissors(ctx, 0, 0, SEM.ink, 0.62);
  ctx.restore();

  /* 裁下的余料落下 */
  if (q > 0.55) {
    const t = (q - 0.55) / 0.45;
    const scrapW = 382 - cutX;
    ctx.save();
    ctx.globalAlpha = t;
    ctx.translate(384, 30 + 46 * t);
    ctx.rotate(0.12 * t);
    ctx.fillStyle = 'rgba(184,201,167,0.75)';
    ctx.fillRect(0, 0, Math.max(2, scrapW), 78);
    ctx.restore();
  }

  drawSceneLabel(ctx, 70, 22, '裁到衣身宽', SEM.blue, 12);
  drawSceneLabel(ctx, 322, 22, '目标宽', SEM.green, 11);
}

function drawStitch(ctx: CanvasRenderingContext2D, p: number): void {
  const q = easeInOutQuad(p);
  drawCloth(ctx, 60, 38, 380, 62, SEM.light);

  const seamY = 52;
  const sx0 = 82;
  const sx1 = 418;
  ctx.strokeStyle = 'rgba(33,50,74,0.22)';
  ctx.lineWidth = 1;
  ctx.setLineDash([4, 4]);
  ctx.beginPath();
  ctx.moveTo(sx0, seamY);
  ctx.lineTo(sx1, seamY);
  ctx.stroke();
  ctx.setLineDash([]);

  /* 线迹逐针出现 */
  const n = 12;
  const step = (sx1 - sx0) / n;
  const done = q * n;
  ctx.strokeStyle = SEM.orange;
  ctx.lineWidth = 2.4;
  for (let i = 0; i < n && i + 1 <= done; i += 1) {
    const x = sx0 + i * step;
    ctx.beginPath();
    ctx.moveTo(x, seamY - 6);
    ctx.lineTo(x + step * 0.7, seamY + 6);
    ctx.stroke();
  }
  const cur = Math.floor(done);
  const frac = done - cur;
  let px = sx0 + Math.min(cur, n) * step;
  let py = seamY;
  if (cur < n && frac > 0) {
    const x = sx0 + cur * step;
    ctx.beginPath();
    ctx.moveTo(x, seamY - 6);
    ctx.lineTo(x + step * 0.7 * frac, seamY - 6 + 12 * frac);
    ctx.stroke();
    px = x + step * 0.7 * frac;
    py = seamY - 6 + 12 * frac;
  }
  drawNeedle(ctx, px, py, SEM.ink, -0.6);

  /* 线轴与引出的线 */
  ctx.strokeStyle = 'rgba(240,126,71,0.7)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(40, 96);
  ctx.quadraticCurveTo(62, 62, px, py);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(34, 98, 9, 0, Math.PI * 2);
  ctx.fillStyle = SEM.white;
  ctx.fill();
  ctx.strokeStyle = SEM.orange;
  ctx.lineWidth = 2;
  ctx.stroke();

  drawSceneLabel(ctx, 60, 24, '锁边固定', SEM.blue, 12);
}

function drawSew(ctx: CanvasRenderingContext2D, p: number): void {
  const q = easeInOutQuad(p);
  drawCloth(ctx, 60, 46, 440, 44, SEM.light);

  const y0 = 68;
  const x0 = 84;
  const x1 = 476;
  const n = 12;
  const step = (x1 - x0) / n;

  /* 旧缝线：浅色虚线 */
  ctx.strokeStyle = 'rgba(33,50,74,0.25)';
  ctx.lineWidth = 1.4;
  ctx.setLineDash([4, 4]);
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.lineTo(x1, y0);
  ctx.stroke();
  ctx.setLineDash([]);

  /* 沿旧缝再走一遍，逐针补线；第五针处标出旧缝的缺口 */
  const done = q * n;
  let px = x0;
  for (let i = 0; i < n && i < done; i += 1) {
    const x = x0 + i * step;
    const gap = i === 5;
    ctx.strokeStyle = gap ? SEM.red : SEM.orange;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(x, y0 - 5);
    ctx.lineTo(x + step * 0.6, y0 + 5);
    ctx.stroke();
    if (gap) {
      ctx.beginPath();
      ctx.arc(x + step * 0.3, y0, 6, 0, Math.PI * 2);
      ctx.stroke();
    }
    px = x + step * 0.6;
  }
  drawNeedle(ctx, px, y0 + 2, SEM.ink, -0.6);

  drawSceneLabel(ctx, 60, 30, '复缝核对', SEM.blue, 12);
}

function drawGrade(ctx: CanvasRenderingContext2D, p: number): void {
  const q = easeInOutQuad(p);
  const cx = 150;
  const cy = 104;
  const r = 62;

  /* 表盘与刻度 */
  ctx.strokeStyle = SEM.line;
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.arc(cx, cy, r, Math.PI, 2 * Math.PI);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(33,50,74,0.35)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i <= 10; i += 1) {
    const a = Math.PI + (i / 10) * Math.PI;
    ctx.beginPath();
    ctx.moveTo(cx + (r - 8) * Math.cos(a), cy + (r - 8) * Math.sin(a));
    ctx.lineTo(cx + r * Math.cos(a), cy + r * Math.sin(a));
    ctx.stroke();
  }

  /* 指针随读数摆动 */
  const val = q * 9.2;
  const a = Math.PI + (val / 10) * Math.PI;
  ctx.strokeStyle = SEM.orange;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx + (r - 10) * Math.cos(a), cy + (r - 10) * Math.sin(a));
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx, cy, 5, 0, Math.PI * 2);
  ctx.fillStyle = SEM.ink;
  ctx.fill();

  /* 数字窗 */
  roundRect(ctx, 250, 40, 158, 66, 8);
  ctx.fillStyle = SEM.white;
  ctx.fill();
  ctx.strokeStyle = SEM.line;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  drawSceneLabel(ctx, 266, 60, '读数', SEM.muted, 11);
  ctx.fillStyle = SEM.blue;
  ctx.font = '700 28px "Noto Sans SC", system-ui, sans-serif';
  ctx.fillText(val.toFixed(1), 266, 96);
  ctx.fillStyle = SEM.muted;
  ctx.font = '12px "Noto Sans SC", system-ui, sans-serif';
  ctx.fillText('/ 10', 336, 96);

  drawSceneLabel(ctx, 60, 22, '复秤核对', SEM.blue, 12);
}

function drawHang(ctx: CanvasRenderingContext2D, p: number): void {
  const q = easeInOutQuad(p);

  /* 横杆与刻度 */
  ctx.strokeStyle = SEM.muted;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(56, 32);
  ctx.lineTo(504, 32);
  ctx.stroke();
  for (let i = 0; i < 5; i += 1) {
    const x = 140 + i * 80;
    ctx.strokeStyle = 'rgba(33,50,74,0.30)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(x, 26);
    ctx.lineTo(x, 38);
    ctx.stroke();
  }
  drawPin(ctx, 460, 32, SEM.green);

  /* 衣架滑到最高刻度，轻微摆动 */
  const x = 140 + (460 - 140) * q;
  const sway = Math.sin(q * Math.PI * 3) * 0.06 * (1 - q * 0.6);
  ctx.save();
  ctx.translate(x, 46);
  ctx.rotate(sway);
  drawHanger(ctx, 0, 0, 58, SEM.ink);
  drawCloth(ctx, -34, 22, 68, 42, 'rgba(118,144,106,0.8)', false);
  ctx.restore();

  drawSceneLabel(ctx, 56, 122, '停到最高刻度', SEM.green, 12);
}

function drawTie(ctx: CanvasRenderingContext2D, p: number): void {
  const q = easeInOutQuad(p);
  drawCloth(ctx, 56, 28, 210, 84, SEM.light);

  /* 线圈收紧 */
  const cx = 140;
  const cy = 70;
  const r = 34 - 26 * q;
  ctx.strokeStyle = SEM.orange;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(cx, cy, Math.max(4, r), 0, Math.PI * 2);
  ctx.stroke();

  /* 线尾被拉出 */
  const tailX = 250 + 60 * q;
  ctx.beginPath();
  ctx.moveTo(cx + Math.max(4, r), cy);
  ctx.quadraticCurveTo(220, 92, tailX, 96);
  ctx.stroke();

  /* 打结 */
  if (q > 0.75) {
    ctx.beginPath();
    ctx.arc(cx, cy, 4.5, 0, Math.PI * 2);
    ctx.fillStyle = SEM.orange;
    ctx.fill();
  }

  /* 剪掉余线 */
  if (q > 0.9) {
    const t = (q - 0.9) / 0.1;
    ctx.save();
    ctx.translate(tailX, 96);
    ctx.rotate(-0.4);
    drawScissors(ctx, 0, 0, SEM.ink, 0.5);
    ctx.restore();
    ctx.strokeStyle = 'rgba(240,126,71,0.85)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(tailX - 4, 102 + 10 * t);
    ctx.lineTo(tailX + 16, 112 + 14 * t);
    ctx.stroke();
  }

  drawHanger(ctx, 420, 34, 58, q > 0.8 ? SEM.green : SEM.muted);
  drawSceneLabel(ctx, 56, 124, '收线交活', SEM.green, 12);
}

function paint(ctx: CanvasRenderingContext2D, variant: Variant, p: number): void {
  clearScene(ctx, W, H);
  switch (variant) {
    case 'measure':
      drawMeasure(ctx, p);
      break;
    case 'cut':
      drawCut(ctx, p);
      break;
    case 'write':
      drawWrite(ctx, p);
      break;
    case 'trim':
      drawTrim(ctx, p);
      break;
    case 'stitch':
      drawStitch(ctx, p);
      break;
    case 'sew':
      drawSew(ctx, p);
      break;
    case 'grade':
      drawGrade(ctx, p);
      break;
    case 'hang':
      drawHang(ctx, p);
      break;
    default:
      drawTie(ctx, p);
      break;
  }
}

const AnalogyBase: React.FC<{ variant: Variant }> = ({ variant }) => {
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
    const reduced =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const tick = (now: number) => {
      if (!startRef.current) startRef.current = now;
      const p = reduced ? 0.72 : ((now - startRef.current) % 3200) / 3200;
      paint(ctx, variant, p);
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

  return <canvas ref={canvasRef} width={W} height={H} aria-label="裁缝店类比动画" />;
};

const make = (variant: Variant): React.FC<WidgetProps> => {
  const Component: React.FC<WidgetProps> = () => <AnalogyBase variant={variant} />;
  Component.displayName = 'Analogy_' + variant;
  return Component;
};

export const AnaMeasure = make('measure');
export const AnaCut = make('cut');
export const AnaWrite = make('write');
export const AnaTrim = make('trim');
export const AnaStitch = make('stitch');
export const AnaSew = make('sew');
export const AnaGrade = make('grade');
export const AnaHang = make('hang');
export const AnaTie = make('tie');
