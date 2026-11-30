import React, { useEffect, useRef } from 'react';
import { setupCanvas } from '../lib/canvasKit';

/* 取舍矩阵：四个设计选择 × 收益 / 代价 / 适用条件 / 替代方案。
   用于第 8 章的批判性阅读。 */

const INK = '#21324a';
const MUTED = '#68778f';
const LINE = '#d7deea';
const BLUE = '#27446e';
const ORANGE = '#f07e47';
const FIELD = '#f5f8f0';

const ROWS = [
  {
    k: '视觉编码器冻结',
    gain: '保留预训练表征，训练成本低',
    cost: '视觉上限由 CLIP 决定，细粒度适配不足',
    when: '数据与算力有限、以指令跟随为目标',
    alt: '放开编码器或加适配层',
  },
  {
    k: '线性投影',
    gain: '参数极少，数据实验迭代快',
    cost: '非线性对齐能力有限',
    when: '快速验证数据配方',
    alt: 'Q-Former、门控交叉注意力',
  },
  {
    k: '图像符号化',
    gain: '可用纯文本模型批量生成数据',
    cost: '信息上限受描述与框约束',
    when: '已有充足图文对与描述',
    alt: '多模态模型直接生成、人工标注',
  },
  {
    k: 'GPT-4 裁判',
    gain: '无需标准答案即可规模化评测',
    cost: '裁判未见图像，存在文风偏好',
    when: '开放对话的相对比较',
    alt: '人工复核子集、成对比较',
  },
];

const COL = [16, 210, 470, 700, 880];
const HEAD = ['设计选择', '收益', '代价', '适用条件', '替代方案'];

function wrap(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, maxW: number, lh: number, maxLines = 2) {
  let line = '';
  let row = 0;
  for (const ch of text) {
    if (ctx.measureText(line + ch).width > maxW && line) {
      ctx.fillText(line, x, y + row * lh);
      row += 1;
      line = ch;
      if (row >= maxLines) return;
    } else {
      line += ch;
    }
  }
  if (line && row < maxLines) ctx.fillText(line, x, y + row * lh);
}

export const TradeoffMatrix: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    let ctx: CanvasRenderingContext2D;
    try {
      ctx = setupCanvas(canvas, 1080, 330);
      canvas.classList.add('is-ready');
    } catch {
      return;
    }
    ctx.clearRect(0, 0, 1080, 330);
    ctx.fillStyle = FIELD;
    ctx.fillRect(0, 0, 1080, 38);
    ctx.font = '600 14px "Noto Sans SC", system-ui, sans-serif';
    ctx.fillStyle = MUTED;
    HEAD.forEach((h, i) => ctx.fillText(h, COL[i], 25));

    ROWS.forEach((r, i) => {
      const y = 74 + i * 62;
      ctx.strokeStyle = LINE;
      ctx.beginPath();
      ctx.moveTo(0, y - 32);
      ctx.lineTo(1080, y - 32);
      ctx.stroke();

      ctx.fillStyle = BLUE;
      ctx.font = '700 15px "Noto Sans SC", system-ui, sans-serif';
      wrap(ctx, r.k, COL[0], y, 180, 20, 2);

      ctx.fillStyle = MUTED;
      ctx.font = '12px "Noto Sans SC", system-ui, sans-serif';
      wrap(ctx, r.gain, COL[1], y, 240, 18, 2);
      ctx.fillStyle = ORANGE;
      wrap(ctx, r.cost, COL[2], y, 210, 18, 2);
      ctx.fillStyle = MUTED;
      wrap(ctx, r.when, COL[3], y, 160, 18, 2);
      wrap(ctx, r.alt, COL[4], y, 190, 18, 2);
    });

    ctx.fillStyle = MUTED;
    ctx.font = '12px "Noto Sans SC", system-ui, sans-serif';
    ctx.fillText('收益与代价并列，适用条件说明何时成立，替代方案给出改法（p4；p5；p7）。', 16, 320);
  }, []);
  return <canvas ref={ref} style={{ width: '100%', height: 330, display: 'block', border: 'none', background: 'transparent' }} aria-label="设计取舍矩阵" />;
};
