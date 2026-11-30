// Tailor-shop drawing kit shared by every Canvas widget in this tutorial.
// One quiet field, one wooden cutting table, one cloth family, one hanger,
// one tape measure. Widgets import these helpers instead of re-inventing them.

export const SEM = {
  bg: '#f5f8f0',
  light: '#b8c9a7',
  dark: '#76906a',
  wood: '#92400e',
  blue: '#27446e',
  green: '#228d5c',
  red: '#c43f52',
  orange: '#f07e47',
  purple: '#7c3aed',
  ink: '#21324a',
  muted: '#68778f',
  line: '#d7deea',
  white: '#ffffff',
};

export function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

/** Quiet field plus the horizontal cutting table. */
export function clearScene(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = SEM.bg;
  ctx.fillRect(0, 0, w, h);
  drawTable(ctx, w, h);
}

export function drawTable(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  const y = h * 0.78;
  ctx.fillStyle = 'rgba(146, 64, 14, 0.10)';
  ctx.fillRect(0, y, w, h - y);
  ctx.strokeStyle = SEM.wood;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(14, y);
  ctx.lineTo(w - 14, y);
  ctx.stroke();
}

/** A piece of cloth: rounded panel with a light fold line. */
export function drawCloth(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string,
  fold = true
): void {
  roundRect(ctx, x, y, w, h, 8);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.strokeStyle = SEM.dark;
  ctx.lineWidth = 2;
  ctx.stroke();
  if (fold && w > 40) {
    ctx.strokeStyle = 'rgba(255,255,255,0.55)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x + 10, y + h - 12);
    ctx.lineTo(x + w - 10, y + h - 12);
    ctx.stroke();
  }
}

/** Tape measure with ticks between two x positions. */
export function drawTape(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y: number,
  x2: number,
  color: string,
  ticks = 6
): void {
  ctx.strokeStyle = color;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x1, y);
  ctx.lineTo(x2, y);
  ctx.stroke();
  ctx.lineWidth = 2;
  for (let i = 0; i <= ticks; i++) {
    const t = x1 + ((x2 - x1) * i) / ticks;
    const tall = i % 2 === 0;
    ctx.beginPath();
    ctx.moveTo(t, y);
    ctx.lineTo(t, y + (tall ? 12 : 7));
    ctx.stroke();
  }
}

/** Simple scissors icon pointing along +x. */
export function drawScissors(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  color: string,
  open = 0.5
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = color;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(34, -10 * open);
  ctx.moveTo(0, 0);
  ctx.lineTo(34, 10 * open);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(-7, -8 * open, 5, 0, Math.PI * 2);
  ctx.arc(-7, 8 * open, 5, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

/** A needle with a visible thread trailing behind it. */
export function drawNeedle(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  color: string,
  angle = 0
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.strokeStyle = color;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(26, 0);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(146,64,14,0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(-16, 10, -30, 2);
  ctx.stroke();
  ctx.restore();
}

/** Coat hanger used as the recurring "target" motif. */
export function drawHanger(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  color: string
): void {
  ctx.strokeStyle = color;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x - w / 2, y + 22);
  ctx.lineTo(x, y);
  ctx.lineTo(x + w / 2, y + 22);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x, y - 8, 7, Math.PI * 0.15, Math.PI * 1.1);
  ctx.stroke();
}

/** Small pin marker (target / selected value). */
export function drawPin(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  color: string
): void {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y - 6, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x, y + 9);
  ctx.stroke();
}

/** One short in-canvas label (<= 8 Chinese chars). */
export function drawSceneLabel(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  text: string,
  color = SEM.ink,
  size = 14
): void {
  ctx.fillStyle = color;
  ctx.font = `${size}px "Segoe UI", "PingFang SC", sans-serif`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y);
}

/** At most three legend entries, drawn as dots plus a short label. */
export function drawLegend(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  items: Array<{ color: string; text: string }>
): void {
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  let cx = x;
  items.slice(0, 3).forEach((item) => {
    ctx.fillStyle = item.color;
    ctx.beginPath();
    ctx.arc(cx + 5, y, 5, 0, Math.PI * 2);
    ctx.fill();
    drawSceneLabel(ctx, cx + 16, y, item.text, SEM.muted, 13);
    cx += 26 + item.text.length * 13;
  });
}

/** A bare number, never with a "value =" prefix. */
export function drawNumber(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  text: string,
  color: string,
  size = 22
): void {
  ctx.fillStyle = color;
  ctx.font = `700 ${size}px "Cascadia Code", Consolas, monospace`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y);
  ctx.textAlign = 'left';
}
