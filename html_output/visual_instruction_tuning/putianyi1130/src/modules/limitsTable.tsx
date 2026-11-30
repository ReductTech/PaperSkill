import React, { useEffect, useRef } from 'react';
import { setupCanvas } from '../lib/canvasKit';

/* 局限与缓解：四条局限、各自的表现与可行的改法。 */

const INK = '#21324a';
const MUTED = '#68778f';
const LINE = '#d7deea';
const ORANGE = '#f07e47';
const GREEN = '#228d5c';
const FIELD = '#f5f8f0';

const ROWS = [
  {
    k: '评测偏差',
    what: '裁判看不到图像，按文本比较回答',
    harm: '分数包含文风偏好，不能当鲁棒性证据',
    fix: '人工复核子集、成对比较、公开裁判提示',
  },
  {
    k: '数据上限',
    what: '五句描述与十二个框之外的信息不可见',
    harm: '细粒度细节与遮挡关系无法进入训练',
    fix: '多模态模型直接生成、或补区域标注',
  },
  {
    k: '视觉粒度',
    what: '视觉特征以图块为单位进入序列',
    harm: '会把相邻图块的属性拼成不存在的物体',
    fix: '注入检测框或区域特征，显式约束物体边界',
  },
  {
    k: '复现成本',
    what: '8 块 A100，两阶段约 14 小时',
    harm: '小团队复现门槛高，实验轮次受限',
    fix: '小模型、参数高效微调、复用公开权重',
  },
];

const COL = [16, 250, 560, 790];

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

export const LimitsTable: React.FC = () => {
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
    ctx.fillStyle = FIELD;
    ctx.fillRect(0, 0, 1080, 38);
    ctx.font = '600 14px "Noto Sans SC", system-ui, sans-serif';
    ctx.fillStyle = MUTED;
    ['局限', '表现', '影响', '可行的改法'].forEach((h, i) => ctx.fillText(h, COL[i], 25));

    ROWS.forEach((r, i) => {
      const y = 72 + i * 58;
      ctx.strokeStyle = LINE;
      ctx.beginPath();
      ctx.moveTo(0, y - 30);
      ctx.lineTo(1080, y - 30);
      ctx.stroke();
      ctx.fillStyle = ORANGE;
      ctx.font = '700 15px "Noto Sans SC", system-ui, sans-serif';
      wrap(ctx, r.k, COL[0], y, 210, 20, 2);
      ctx.fillStyle = MUTED;
      ctx.font = '12px "Noto Sans SC", system-ui, sans-serif';
      wrap(ctx, r.what, COL[1], y, 290, 18, 2);
      wrap(ctx, r.harm, COL[2], y, 210, 18, 2);
      ctx.fillStyle = GREEN;
      wrap(ctx, r.fix, COL[3], y, 260, 18, 2);
    });
    ctx.fillStyle = MUTED;
    ctx.font = '12px "Noto Sans SC", system-ui, sans-serif';
    ctx.fillText('改法只写到方向，未在论文中验证（p8；p14；附录 A）。', 16, 290);
  }, []);
  return <canvas ref={ref} style={{ width: '100%', height: 300, display: 'block', border: 'none', background: 'transparent' }} aria-label="局限与缓解对照表" />;
};
