import './workbench.css';
import { useEffect, useRef } from 'react';
import type { PointerEvent as ReactPointerEvent, ReactNode } from 'react';

export const palette = {
  field: '#f5f8f0', light: '#b8c9a7', dark: '#76906a', support: '#92400e',
  blue: '#27446e', green: '#228d5c', red: '#c43f52', orange: '#f07e47',
  purple: '#7c3aed', ink: '#21324a', muted: '#68778f', line: '#d7deea',
};

export type Paint = (ctx: CanvasRenderingContext2D, width: number, height: number) => void;

interface CanvasProps {
  label: string;
  paint: Paint;
  height?: number;
  onPick?: (x: number, y: number) => void;
  onDrag?: (x: number, y: number) => void;
}

export function CanvasView({ label, paint, height = 188, onPick, onDrag }: CanvasProps) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const ratio = window.devicePixelRatio || 1;
    const pixelWidth = Math.round(560 * ratio);
    const pixelHeight = Math.round(height * ratio);
    if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
      canvas.width = pixelWidth;
      canvas.height = pixelHeight;
    }
    ctx.setTransform(pixelWidth / 560, 0, 0, pixelHeight / height, 0, 0);
    ctx.save();
    ctx.fillStyle = palette.field;
    ctx.fillRect(0, 0, 560, height);
    paint(ctx, 560, height);
    ctx.restore();
    canvas.classList.add('is-ready');
  }, [height, paint]);

  function handlePointer(event: ReactPointerEvent<HTMLCanvasElement>) {
    const target = event.currentTarget;
    const rect = target.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;
    const x = Math.max(0, Math.min(560, (event.clientX - rect.left) * 560 / rect.width));
    const y = Math.max(0, Math.min(height, (event.clientY - rect.top) * height / rect.height));

    if (event.type === 'pointerdown' && event.button === 0) {
      if (onDrag) target.setPointerCapture(event.pointerId);
      (onDrag ?? onPick)?.(x, y);
    } else if (target.hasPointerCapture(event.pointerId)) {
      onDrag?.(x, y);
    }
  }

  return (
    <canvas
      ref={ref}
      className={onPick || onDrag ? 'workbench-canvas canvas-interactive' : 'workbench-canvas'}
      width={560}
      height={height}
      role="img"
      aria-label={label}
      style={onDrag ? { touchAction: 'none', cursor: 'grab' } : undefined}
      onPointerDown={onPick || onDrag ? handlePointer : undefined}
      onPointerMove={onDrag ? handlePointer : undefined}
    />
  );
}

interface ChoiceProps {
  label: string;
  items: readonly string[];
  value: number;
  onChange: (index: number) => void;
}

export function Choices({ label, items, value, onChange }: ChoiceProps) {
  return (
    <div className="workbench-choices" role="group" aria-label={label}>
      {items.map((item, index) => (
        <button type="button" key={item} aria-pressed={index === value} onClick={() => onChange(index)}>
          {item}
        </button>
      ))}
    </div>
  );
}

export function Feedback({ tone = 'blue', children }: { tone?: 'blue' | 'green' | 'red'; children: ReactNode }) {
  const modifier = tone === 'green' ? ' good' : tone === 'red' ? ' bad' : '';
  return <div className={'feedback workbench-feedback' + modifier} role="status">{children}</div>;
}

function shape(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, radius: number) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, radius);
}

export function drawTile(
  ctx: CanvasRenderingContext2D, x: number, y: number, width: number, height: number,
  level = 0.6, mode: 'ridge' | 'smooth' = 'ridge',
) {
  const roughness = Math.max(0, Math.min(1, level));
  const w = 264;
  const h = 108;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(width / w, height / h);
  shape(ctx, 6, 8, w - 10, h - 8, 10);
  ctx.fillStyle = 'rgba(33, 50, 74, .12)';
  ctx.fill();
  shape(ctx, 3, 4, w - 10, h - 10, 9);
  ctx.fillStyle = '#82966f';
  ctx.fill();
  shape(ctx, 3, 1, w - 10, h - 13, 9);
  const glaze = ctx.createLinearGradient(0, 0, 0, h);
  glaze.addColorStop(0, '#d5dfc3');
  glaze.addColorStop(1, '#aabf95');
  ctx.fillStyle = glaze;
  ctx.fill();
  ctx.clip();

  for (let i = 0; i < 122; i++) {
    const px = 8 + (i * 97 % 241);
    const py = 5 + (i * 53 % 87);
    const size = 0.40 + (i % 5) * 0.30 * roughness;
    ctx.fillStyle = i % 3 ? 'rgba(55,75,44,' + (roughness * 0.42) + ')' : 'rgba(255,255,255,' + (roughness * 0.78) + ')';
    ctx.beginPath();
    ctx.ellipse(px, py, size * 1.25, size, 0, 0, 2 * Math.PI);
    ctx.fill();
  }

  const relief = mode === 'ridge' ? 1 : 0.32;
  ctx.lineCap = 'round';
  for (let arch = 0; arch < 3; arch++) {
    const delta = arch * 11;
    ctx.beginPath();
    ctx.moveTo(65 + delta, 77);
    ctx.quadraticCurveTo(131, -32 + delta * 1.8, 198 - delta, 77);
    ctx.globalAlpha = .82 * relief;
    ctx.lineWidth = 3.4;
    ctx.strokeStyle = '#5e7b52';
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(66 + delta, 79);
    ctx.quadraticCurveTo(131, -28 + delta * 1.8, 197 - delta, 79);
    ctx.globalAlpha = relief;
    ctx.lineWidth = 1.2;
    ctx.strokeStyle = '#ebf0df';
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  ctx.restore();
}
