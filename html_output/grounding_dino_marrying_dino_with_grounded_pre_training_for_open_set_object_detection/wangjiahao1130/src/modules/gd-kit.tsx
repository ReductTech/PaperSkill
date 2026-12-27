// 旧货摊主题的共享绘制套件：所有页面复用同一套桌子、杂物、纸条、旗子。
// 逻辑坐标由调用方决定，函数内部不做 dpr 处理。
import React from 'react';

/** 占位导出：让装配器把本文件复制进 src/modules，供各页 import './gd-kit'。 */
export function GdKit() {
  return null;
}

export const C = {
  ink: '#1f2a3a',
  muted: '#6b7a90',
  paper: '#f7f2e7',
  wall: '#efe6d6',
  wall2: '#e4d7c2',
  table: '#9a7550',
  tableTop: '#b08a61',
  tableDark: '#6d5138',
  lamp: '#f7c95f',
  orange: '#d97430',
  blue: '#2b5f9e',
  green: '#2f8f5b',
  red: '#bf3f50',
  purple: '#7b5ea7',
  flag: '#e39a2f',
  white: '#fffdf8',
};

export type ItemKind = 'cup' | 'radio' | 'slipper' | 'lamp' | 'frame' | 'plant';

export const ITEM_LABEL: Record<ItemKind, string> = {
  cup: '搪瓷杯',
  radio: '收音机',
  slipper: '拖鞋',
  lamp: '台灯',
  frame: '相框',
  plant: '盆栽',
};

/** 桌面默认摆位（单位：画布逻辑像素，按 900×520 设计） */
export const ITEM_POS: Record<ItemKind, { x: number; y: number; s: number }> = {
  cup: { x: 176, y: 356, s: 1.0 },
  radio: { x: 320, y: 352, s: 1.0 },
  slipper: { x: 452, y: 372, s: 1.0 },
  lamp: { x: 596, y: 344, s: 1.0 },
  frame: { x: 726, y: 350, s: 1.0 },
  plant: { x: 838, y: 344, s: 1.0 },
};

export function clamp(v: number, a: number, b: number) {
  return Math.max(a, Math.min(b, v));
}

export function lerp(a: number, b: number, t: number) {
  return a + (b - a) * clamp(t, 0, 1);
}

export function easeOut(t: number) {
  const x = clamp(t, 0, 1);
  return 1 - Math.pow(1 - x, 3);
}

/** 旧货摊场景：墙、灯、桌面。 */
export function drawStall(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  opts: { lampX?: number; dim?: number } = {},
) {
  const { lampX = w * 0.16, dim = 0 } = opts;
  ctx.save();
  ctx.fillStyle = C.wall;
  ctx.fillRect(0, 0, w, h);
  // 墙面横纹
  ctx.strokeStyle = 'rgba(150,128,100,0.16)';
  ctx.lineWidth = 1;
  for (let y = 28; y < h * 0.62; y += 34) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }
  // 灯光锥
  const cone = ctx.createLinearGradient(0, 0, 0, h * 0.66);
  cone.addColorStop(0, 'rgba(255,236,180,0.55)');
  cone.addColorStop(1, 'rgba(255,236,180,0.03)');
  ctx.beginPath();
  ctx.moveTo(lampX - 26, 8);
  ctx.lineTo(lampX + 26, 8);
  ctx.lineTo(lampX + w * 0.42, h * 0.66);
  ctx.lineTo(lampX - w * 0.36, h * 0.66);
  ctx.closePath();
  ctx.fillStyle = cone;
  ctx.fill();
  // 灯罩与灯柱
  ctx.fillStyle = '#3d3226';
  ctx.beginPath();
  ctx.moveTo(lampX - 34, 44);
  ctx.lineTo(lampX + 34, 44);
  ctx.lineTo(lampX + 22, 12);
  ctx.lineTo(lampX - 22, 12);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = C.lamp;
  ctx.beginPath();
  ctx.arc(lampX, 46, 7, 0, Math.PI * 2);
  ctx.fill();
  // 桌子
  const tableY = h * 0.66;
  ctx.fillStyle = C.tableTop;
  ctx.fillRect(0, tableY, w, h - tableY);
  ctx.fillStyle = C.tableDark;
  ctx.fillRect(0, tableY + (h - tableY) * 0.52, w, h - tableY);
  ctx.fillStyle = 'rgba(255,255,255,0.10)';
  ctx.fillRect(0, tableY, w, 8);
  if (dim > 0) {
    ctx.fillStyle = `rgba(31,42,58,${dim})`;
    ctx.fillRect(0, 0, w, h);
  }
  ctx.restore();
}

/** 单件杂物。cx/cy 是物体底部中心（落在桌面上）。 */
export function drawItem(
  ctx: CanvasRenderingContext2D,
  kind: ItemKind,
  cx: number,
  cy: number,
  s = 1,
  opts: { dim?: boolean; glow?: string; label?: boolean } = {},
) {
  const { dim = false, glow, label = false } = opts;
  ctx.save();
  if (dim) ctx.globalAlpha = 0.28;
  ctx.translate(cx, cy);
  ctx.scale(s, s);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  if (glow) {
    ctx.save();
    ctx.shadowColor = glow;
    ctx.shadowBlur = 26;
  }

  if (kind === 'cup') {
    // 搪瓷杯：杯身 + 把手 + 蓝色条纹
    ctx.fillStyle = C.white;
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-22, -52);
    ctx.lineTo(22, -52);
    ctx.lineTo(17, -6);
    ctx.quadraticCurveTo(0, 2, -17, -6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // 把手
    ctx.beginPath();
    ctx.arc(27, -30, 12, -Math.PI * 0.45, Math.PI * 0.45);
    ctx.stroke();
    // 蓝色环
    ctx.fillStyle = C.blue;
    ctx.fillRect(-19, -44, 38, 7);
    ctx.fillRect(-18, -20, 36, 4);
    ctx.globalAlpha = dim ? 0.28 : 1;
    ctx.fillStyle = C.ink;
    ctx.font = '600 13px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('热', 0, -30);
  } else if (kind === 'radio') {
    // 收音机：机身 + 喇叭 + 旋钮
    ctx.fillStyle = '#7a5c3e';
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.roundRect(-40, -58, 80, 58, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#d9c8ab';
    ctx.beginPath();
    ctx.roundRect(-32, -50, 38, 42, 4);
    ctx.fill();
    ctx.strokeStyle = 'rgba(31,42,58,0.35)';
    ctx.lineWidth = 1.6;
    for (let i = 0; i < 5; i += 1) {
      ctx.beginPath();
      ctx.moveTo(-30, -45 + i * 9);
      ctx.lineTo(-4, -45 + i * 9);
      ctx.stroke();
    }
    ctx.fillStyle = C.ink;
    ctx.beginPath();
    ctx.arc(20, -40, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(20, -22, 5, 0, Math.PI * 2);
    ctx.fill();
  } else if (kind === 'slipper') {
    // 拖鞋：鞋底 + 鞋面
    ctx.fillStyle = '#c9563f';
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.ellipse(0, -14, 42, 18, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#e0907a';
    ctx.beginPath();
    ctx.ellipse(2, -24, 22, 12, -0.06, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.beginPath();
    ctx.ellipse(-14, -10, 8, 5, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (kind === 'lamp') {
    // 台灯：底座 + 灯杆 + 灯罩
    ctx.fillStyle = '#4a5b52';
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.ellipse(0, -6, 26, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-4, -8);
    ctx.lineTo(-4, -56);
    ctx.lineTo(4, -56);
    ctx.lineTo(4, -8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#f0d79a';
    ctx.beginPath();
    ctx.moveTo(-26, -56);
    ctx.lineTo(26, -56);
    ctx.lineTo(18, -86);
    ctx.lineTo(-18, -86);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (kind === 'frame') {
    // 相框：外框 + 画
    ctx.fillStyle = '#8d6b46';
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.roundRect(-28, -76, 56, 76, 3);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#cfe0e8';
    ctx.fillRect(-20, -68, 40, 60);
    ctx.fillStyle = '#7fa3b5';
    ctx.beginPath();
    ctx.moveTo(-20, -20);
    ctx.lineTo(-4, -44);
    ctx.lineTo(10, -26);
    ctx.lineTo(20, -38);
    ctx.lineTo(20, -8);
    ctx.lineTo(-20, -8);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#f2d98c';
    ctx.beginPath();
    ctx.arc(8, -56, 6, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // 盆栽
    ctx.fillStyle = '#b5654a';
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-22, -34);
    ctx.lineTo(22, -34);
    ctx.lineTo(16, -2);
    ctx.lineTo(-16, -2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#4c8a54';
    const leaves: [number, number, number][] = [
      [-16, -52, -0.5],
      [0, -66, 0],
      [16, -52, 0.5],
      [-8, -70, -0.2],
      [9, -72, 0.25],
    ];
    leaves.forEach(([lx, ly, rot]) => {
      ctx.save();
      ctx.translate(lx, ly);
      ctx.rotate(rot);
      ctx.beginPath();
      ctx.ellipse(0, 0, 8, 18, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });
  }

  if (glow) ctx.restore();
  ctx.restore();

  if (label) {
    ctx.save();
    ctx.fillStyle = dim ? 'rgba(31,42,58,0.35)' : C.muted;
    ctx.font = '20px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(ITEM_LABEL[kind], cx, cy + 30);
    ctx.restore();
  }
}

/** 买家手里的纸条 / 摊主的清单。 */
export function drawNote(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  lines: string[],
  opts: { tone?: string; title?: string; size?: number } = {},
) {
  const { tone = C.orange, title, size = 21 } = opts;
  ctx.save();
  ctx.fillStyle = C.white;
  ctx.strokeStyle = 'rgba(31,42,58,0.18)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 8);
  ctx.fill();
  ctx.stroke();
  // 折角
  ctx.fillStyle = '#efe6d6';
  ctx.beginPath();
  ctx.moveTo(x + w - 22, y);
  ctx.lineTo(x + w, y + 22);
  ctx.lineTo(x + w - 22, y + 22);
  ctx.closePath();
  ctx.fill();
  let ty = y + 24;
  if (title) {
    ctx.fillStyle = C.muted;
    ctx.font = '600 17px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(title, x + 16, ty);
    ty += 22;
  }
  ctx.fillStyle = tone;
  ctx.font = `600 ${size}px system-ui, sans-serif`;
  ctx.textAlign = 'left';
  lines.forEach((ln) => {
    ctx.fillText(ln, x + 18, ty);
    ty += size + 8;
  });
  ctx.restore();
}

/** 候选小旗。 */
export function drawFlag(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  opts: { tone?: string; scale?: number; label?: string } = {},
) {
  const { tone = C.flag, scale = 1, label } = opts;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.strokeStyle = 'rgba(31,42,58,0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, -26);
  ctx.stroke();
  ctx.fillStyle = tone;
  ctx.beginPath();
  ctx.moveTo(0, -26);
  ctx.lineTo(16, -20);
  ctx.lineTo(0, -14);
  ctx.closePath();
  ctx.fill();
  if (label) {
    ctx.fillStyle = tone;
    ctx.font = '600 15px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(label, 0, 14);
  }
  ctx.restore();
}

/** 检测框。 */
export function drawBox(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  opts: { tone?: string; label?: string; dashed?: boolean; lw?: number } = {},
) {
  const { tone = C.green, label, dashed = false, lw = 3 } = opts;
  ctx.save();
  ctx.strokeStyle = tone;
  ctx.lineWidth = lw;
  if (dashed) ctx.setLineDash([8, 6]);
  ctx.strokeRect(x, y, w, h);
  ctx.setLineDash([]);
  if (label) {
    ctx.font = '600 20px system-ui, sans-serif';
    const tw = ctx.measureText(label).width + 16;
    ctx.fillStyle = tone;
    ctx.beginPath();
    ctx.roundRect(x, y - 28, tw, 26, 4);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.textAlign = 'left';
    ctx.fillText(label, x + 8, y - 9);
  }
  ctx.restore();
}

/** 水平强度条。 */
export function drawBar(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  value: number,
  opts: { tone?: string; bg?: string } = {},
) {
  const { tone = C.blue, bg = 'rgba(31,42,58,0.10)' } = opts;
  ctx.save();
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, h / 2);
  ctx.fill();
  ctx.fillStyle = tone;
  ctx.beginPath();
  ctx.roundRect(x, y, Math.max(2, w * clamp(value, 0, 1)), h, h / 2);
  ctx.fill();
  ctx.restore();
}

/** 摊主（简笔）：圆头 + 围裙，用于少量页面提示“有人在做这件事”。 */
export function drawVendor(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  s = 1,
  opts: { arm?: number; shake?: number } = {},
) {
  const { arm = 0, shake = 0 } = opts;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.rotate(shake);
  ctx.fillStyle = C.ink;
  ctx.beginPath();
  ctx.arc(0, -74, 18, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#4a6b8a';
  ctx.beginPath();
  ctx.roundRect(-24, -56, 48, 56, 10);
  ctx.fill();
  ctx.fillStyle = '#d9c8ab';
  ctx.beginPath();
  ctx.roundRect(-18, -34, 36, 34, 6);
  ctx.fill();
  // 手臂（arm 控制抬起角度）
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(18, -48);
  ctx.lineTo(18 + Math.cos(arm) * 34, -48 + Math.sin(arm) * 34);
  ctx.stroke();
  ctx.restore();
}

/** 画布初始化：按逻辑尺寸设置内部分辨率。 */
export function setupCanvas(cv: HTMLCanvasElement, w: number, h: number) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  cv.width = Math.round(w * dpr);
  cv.height = Math.round(h * dpr);
  cv.style.width = `${w}px`;
  cv.style.height = `${h}px`;
  const ctx = cv.getContext('2d');
  if (!ctx) return null;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return ctx;
}

/** 页面通用外壳：左画布 + 右说明。 */
export const panelStyle: React.CSSProperties = {
  background: 'rgba(255,255,255,0.55)',
  border: '1px solid rgba(31,42,58,0.10)',
  borderRadius: 14,
};
