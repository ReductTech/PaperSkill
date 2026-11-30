import React, { useEffect, useRef } from 'react';
import { setupCanvas } from '../lib/canvasKit';

/* 同类方法对照：接入方式、训练目标、可训练部分、评测口径、一句话特点。 */

const INK = '#21324a';
const MUTED = '#68778f';
const LINE = '#d7deea';
const BLUE = '#27446e';
const ORANGE = '#f07e47';
const FIELD = '#f5f8f0';

const HEAD = ['方法', '视觉接入', '训练目标', '可训练部分', '评测口径', '特点'];
const ROWS = [
  ['Flamingo', '门控交叉注意力', '图文对齐与少样本适配', '连接模块', '少样本任务准确率', '少样本强'],
  ['BLIP-2', 'Q-Former', '图文对预训练', 'Q-Former 与投影', '检索与生成指标', '接入轻'],
  ['OpenFlamingo', '复现 Flamingo', '图文对齐', '连接模块', '少样本任务', '可复现'],
  ['LLaVA', '线性投影', '视觉指令跟随', '投影层，阶段二含语言模型', '相对分与 ScienceQA', '指令驱动'],
];

const COL_X = [14, 172, 360, 560, 770, 932];

function fit(ctx: CanvasRenderingContext2D, text: string, maxW: number) {
  let s = text;
  while (ctx.measureText(s).width > maxW && s.length > 4) s = s.slice(0, -1);
  return s === text ? s : s.slice(0, -1) + '…';
}

export const ComparisonTable: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    let ctx: CanvasRenderingContext2D;
    try {
      ctx = setupCanvas(canvas, 1080, 320);
      canvas.classList.add('is-ready');
    } catch {
      return;
    }
    ctx.clearRect(0, 0, 1080, 320);
    ctx.fillStyle = FIELD;
    ctx.fillRect(0, 0, 1080, 40);
    ctx.font = '600 15px "Noto Sans SC", system-ui, sans-serif';
    ctx.fillStyle = MUTED;
    HEAD.forEach((h, i) => ctx.fillText(h, COL_X[i], 26));

    ROWS.forEach((row, r) => {
      const y = 78 + r * 56;
      const isLLaVA = r === 3;
      if (isLLaVA) {
        ctx.fillStyle = 'rgba(240,126,71,0.08)';
        ctx.fillRect(0, y - 34, 1080, 54);
      }
      ctx.strokeStyle = LINE;
      ctx.beginPath();
      ctx.moveTo(0, y - 34);
      ctx.lineTo(1080, y - 34);
      ctx.stroke();
      row.forEach((cell, c) => {
        const maxW = (COL_X[c + 1] || 1080) - COL_X[c] - 14;
        if (c === 0) {
          ctx.font = '700 18px "Noto Sans SC", system-ui, sans-serif';
          ctx.fillStyle = isLLaVA ? ORANGE : INK;
        } else if (c === 5) {
          ctx.font = '600 15px "Noto Sans SC", system-ui, sans-serif';
          ctx.fillStyle = isLLaVA ? ORANGE : MUTED;
        } else {
          ctx.font = '15px "Noto Sans SC", system-ui, sans-serif';
          ctx.fillStyle = MUTED;
        }
        ctx.fillText(fit(ctx, cell, maxW), COL_X[c], y);
      });
    });

    ctx.fillStyle = MUTED;
    ctx.font = '14px "Noto Sans SC", system-ui, sans-serif';
    ctx.fillText('四者的接入方式相近，差别集中在训练目标：适配、预训练、复现与指令跟随。', 14, 310);
  }, []);
  return <canvas ref={ref} style={{ width: '100%', height: 320, display: 'block', border: 'none', background: 'transparent' }} aria-label="同类方法对照表" />;
};
