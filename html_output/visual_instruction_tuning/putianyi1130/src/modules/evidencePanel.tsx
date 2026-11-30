import React, { useEffect, useRef } from 'react';
import { setupCanvas } from '../lib/canvasKit';

/* 证据清单：把阅读、翻译、精讲、题库与核对的规模直接写在页面上。 */

const INK = '#21324a';
const MUTED = '#68778f';
const LINE = '#d7deea';
const ORANGE = '#f07e47';

const ITEMS = [
  { n: '11', t: '章节' },
  { n: '12', t: '知识点' },
  { n: '8', t: '精讲讲义' },
  { n: '25', t: '页翻译' },
  { n: '46', t: '条术语' },
  { n: '62', t: '组原文引用' },
  { n: '42', t: '道测验题' },
  { n: '7', t: '处公式' },
];

export const EvidencePanel: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    let ctx: CanvasRenderingContext2D;
    try {
      ctx = setupCanvas(canvas, 1080, 240);
      canvas.classList.add('is-ready');
    } catch {
      return;
    }
    ctx.clearRect(0, 0, 1080, 240);
    const cols = 4;
    const cellW = 1080 / cols;
    ITEMS.forEach((it, i) => {
      const r = Math.floor(i / cols);
      const c = i % cols;
      const x = c * cellW + 8;
      const y = r * 116 + 20;
      ctx.fillStyle = INK;
      ctx.font = '300 54px "Noto Sans SC", system-ui, sans-serif';
      ctx.fillText(it.n, x, y + 58);
      ctx.fillStyle = i === 5 ? ORANGE : MUTED;
      ctx.font = '16px "Noto Sans SC", system-ui, sans-serif';
      ctx.fillText(it.t, x, y + 86);
      ctx.strokeStyle = LINE;
      ctx.beginPath();
      ctx.moveTo(x, y + 96);
      ctx.lineTo(x + cellW - 34, y + 96);
      ctx.stroke();
    });
  }, []);
  return <canvas ref={ref} style={{ width: '100%', height: 240, display: 'block', border: 'none', background: 'transparent' }} aria-label="证据清单" />;
};
