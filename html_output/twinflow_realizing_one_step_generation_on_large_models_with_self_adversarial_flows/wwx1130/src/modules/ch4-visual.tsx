import React, { useState } from 'react';
import { Figure } from '../components/Figure';
import type { WidgetProps } from './registry';

function Stamp({ note }: { note: string }) {
  return (
    <div className="tf-stamp">
      <svg viewBox="0 0 120 72" aria-hidden="true">
        <rect x="4" y="4" width="70" height="64" rx="6" fill="#dce8f0" stroke="#9fb6c6" strokeWidth="3" />
        <rect x="78" y="4" width="34" height="64" rx="6" fill="#f3ecdf" stroke="#cbb99a" strokeWidth="3" />
        <g transform="translate(56 54)">
          <path d="M-4 -18 L-11 -4 M5 -18 L12 -4" stroke="#27446e" strokeWidth="5" strokeLinecap="round" />
          <path d="M0 -38 L0 -18" stroke="#27446e" strokeWidth="6" strokeLinecap="round" />
          <circle cy="-45" r="6" fill="#e7b27f" stroke="#27446e" strokeWidth="2" />
        </g>
        <ellipse cx="94" cy="52" rx="7" ry="4" fill="#228d5c" opacity="0.7" />
        <ellipse cx="94" cy="20" rx="7" ry="4" fill="#228d5c" opacity="0.4" />
      </svg>
      <span>{note}</span>
    </div>
  );
}


const cols = [
  { label: 'Qwen-Image · NFE=1', left: 0.3, width: 13.9, note: '只有一个模糊色块：花瓣与猫都还没成形。' },
  { label: 'Qwen-Image · NFE=4', left: 14.2, width: 13.9, note: '出现大致色块分区，细节仍然缺失。' },
  { label: 'Qwen-Image · NFE=8', left: 28.1, width: 13.9, note: '花瓣轮廓浮现，蝴蝶与猫仍是晕开的形状。' },
  { label: 'Qwen-Image · NFE=16', left: 42.1, width: 13.9, note: '画面基本成形——这是原模型常用的步数区间。' },
  { label: 'Qwen-Image · NFE=32', left: 56.0, width: 13.9, note: '细节更稳：花瓣、翅纹与猫毛清晰。' },
  { label: 'TwinFlow · NFE=1', left: 71.3, width: 13.85, note: '一拍就成形：论文称其优于原模型的 16-NFE。' },
  { label: 'TwinFlow · NFE=2', left: 85.15, width: 13.85, note: '两拍的细节更饱满，论文称优于原模型 32-NFE。' },
];

export function Ch4Visual(_props: WidgetProps) {
  const [col, setCol] = useState(6);
  const c = cols[col];
  const ours = col >= 5;

  return (
    <div className="ppt-layout tf-visual">
      <div className="tf-visual-stage">
        <div className="tf-visual-image">
          <Figure src="./images/figure-3.png" alt="论文 Figure 3：同一提示词下 Qwen-Image 与 Qwen-Image-TwinFlow 在不同 NFE 的生成结果" />
          <div className="tf-visual-highlight" style={{ left: `${c.left - 0.6}%`, width: `${c.width + 1.2}%` }} aria-hidden="true" />
          {cols.map((item, i) => (
            <button key={item.label} className={`tf-visual-hit ${i === col ? 'is-active' : ''}`}
              style={{ left: `${item.left}%`, width: `${item.width}%` }}
              onClick={() => setCol(i)}
              aria-pressed={i === col}
              aria-label={`查看 ${item.label}`}>
              <span aria-hidden="true" />
            </button>
          ))}
        </div>
        <Stamp note="同一支舞，不同拍数" />
        <div className="tf-visual-caption">论文 Figure 3（p.9）：左块为 Qwen-Image-20B（cfg=4.0），右块为 Qwen-Image-TwinFlow（无 CFG）。</div>
      </div>
      <aside className="tf-side">
        <div className="tf-overline">选中列</div>
        <div className="tf-metric tf-metric-name">{c.label}</div>
        <p className={`tf-feedback ${ours ? 'is-success' : 'is-mid'}`}>{c.note}</p>
        <div className="tf-note">左块：原模型 1→32 拍；右块：TwinFlow 1→2 拍。点任一列可切换高亮。</div>
        <div className="tf-evidence">
          <div className="tf-evidence-title">口径</div>
          <small>同一组提示词（罂粟花、蝴蝶、猫），定性对比、不含逐图分数。原图称 1-NFE 优于原模型 16-NFE。</small>
        </div>
      </aside>
    </div>
  );
}
