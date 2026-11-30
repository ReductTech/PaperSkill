import React, { useEffect, useRef } from 'react';
import { setupCanvas } from '../lib/canvasKit';

/* 附录 B 案例墙：逐条列出定性案例与页码，便于回查。 */

const INK = '#21324a';
const MUTED = '#68778f';
const LINE = '#d7deea';
const ORANGE = '#f07e47';
const FIELD = '#f5f8f0';

const CASES = [
  ['Figure 2', '手绘草图生成可交互网页', 'p16'],
  ['Figure 3', '按用户意图识别画面并续写', 'p17'],
  ['Figure 4', '电影场景调出预训练知识', 'p18'],
  ['Figure 5', '认出蒙娜丽莎，再解释恶搞画', 'p18'],
  ['Figure 6', '人像与狗头梗图均识别为同一人物', 'p19'],
  ['Table 9', '鸡块地图梗图的问答', 'p15'],
  ['Table 10', 'GPT-4 当裁判的完整示例', 'p19'],
];

export const CaseGallery: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    let ctx: CanvasRenderingContext2D;
    try {
      ctx = setupCanvas(canvas, 1080, 336);
      canvas.classList.add('is-ready');
    } catch {
      return;
    }
    ctx.clearRect(0, 0, 1080, 336);
    ctx.fillStyle = FIELD;
    ctx.fillRect(0, 0, 1080, 36);
    ctx.fillStyle = MUTED;
    ctx.font = '600 15px "Noto Sans SC", system-ui, sans-serif';
    ctx.fillText('图/表', 16, 24);
    ctx.fillText('内容', 150, 24);
    ctx.fillText('页码', 980, 24);
    CASES.forEach((c, i) => {
      const y = 72 + i * 38;
      ctx.strokeStyle = LINE;
      ctx.beginPath();
      ctx.moveTo(0, y - 24);
      ctx.lineTo(1080, y - 24);
      ctx.stroke();
      ctx.fillStyle = i === 4 || i === 6 ? ORANGE : INK;
      ctx.font = '700 16px "Noto Sans SC", system-ui, sans-serif';
      ctx.fillText(c[0], 16, y);
      ctx.fillStyle = MUTED;
      ctx.font = '16px "Noto Sans SC", system-ui, sans-serif';
      ctx.fillText(c[1], 150, y);
      ctx.fillStyle = MUTED;
      ctx.font = '15px "Noto Sans SC", system-ui, sans-serif';
      ctx.fillText(c[2], 980, y);
    });
  }, []);
  return <canvas ref={ref} style={{ width: '100%', height: 336, display: 'block', border: 'none', background: 'transparent' }} aria-label="附录 B 案例清单" />;
};
