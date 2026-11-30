import React, { useEffect, useRef } from 'react';
import { setupCanvas } from '../lib/canvasKit';

/* 阅读路径：十章目录索引，点击不进详情，只用于建立页面地图。 */

const INK = '#21324a';
const MUTED = '#68778f';
const LINE = '#d7deea';
const BLUE = '#27446e';
const FIELD = '#f5f8f0';

const ITEMS = [
  ['01', '引言'],
  ['02', '相关工作'],
  ['03', '数据生成'],
  ['04', '模型结构'],
  ['05', '训练'],
  ['06', '实验 5.1'],
  ['07', '实验 5.2'],
  ['08', '结论'],
  ['09', '附录 B'],
  ['10', '附录：自测'],
];

export const ChapterIndex: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    let ctx: CanvasRenderingContext2D;
    try {
      ctx = setupCanvas(canvas, 1080, 300);
      canvas.classList.add('is-ready');
    } catch {
      return;
    }
    ctx.clearRect(0, 0, 1080, 300);
    const cols = 5;
    const cw = 1080 / cols;
    const ch = 128;
    ITEMS.forEach((it, i) => {
      const r = Math.floor(i / cols);
      const c = i % cols;
      const x = c * cw + 10;
      const y = r * 140 + 18;
      ctx.fillStyle = FIELD;
      ctx.fillRect(x, y, cw - 20, ch);
      ctx.strokeStyle = LINE;
      ctx.lineWidth = 1;
      ctx.strokeRect(x + 0.5, y + 0.5, cw - 21, ch - 1);
      ctx.fillStyle = BLUE;
      ctx.font = '700 30px "Noto Sans SC", system-ui, sans-serif';
      ctx.fillText(it[0], x + 16, y + 48);
      ctx.fillStyle = INK;
      ctx.font = '600 18px "Noto Sans SC", system-ui, sans-serif';
      ctx.fillText(it[1], x + 16, y + 88);
      ctx.fillStyle = MUTED;
      ctx.font = '13px "Noto Sans SC", system-ui, sans-serif';
      ctx.fillText(i < 3 ? '数据' : i < 5 ? '模型' : i < 7 ? '实验' : '收束', x + 16, y + 110);
    });
  }, []);
  return <canvas ref={ref} style={{ width: '100%', height: 300, display: 'block', border: 'none', background: 'transparent' }} aria-label="十章目录索引" />;
};
