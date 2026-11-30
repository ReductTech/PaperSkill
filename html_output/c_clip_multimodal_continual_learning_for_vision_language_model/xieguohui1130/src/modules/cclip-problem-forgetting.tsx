import React, { useState } from 'react';
import { ThemeVignette } from './cclip-cover-old';

const STAGES = [
  {
    id: 0,
    label: '阶段 0 · 预训练 CLIP',
    short: '未微调起点',
    flickr: 35.8,
    coco: 10.4,
    zsI1k: 67.73,
    zsC100: 66.87,
    tone: 'is-info',
    cameraColor: '#27446e',
    lensX: 165,
    feedback: '通用街景底力强（ImageNet 67.73%），但专业画展图文对不上（Flickr30K 35.80%，COCO 仅 10.40%）。',
  },
  {
    id: 1,
    label: '阶段 1 · 全量微调 Flickr30K',
    short: '第 1 站全量重写',
    flickr: 74.2,
    coco: 10.4,
    zsI1k: 47.46,
    zsC100: 49.67,
    tone: 'is-warn',
    cameraColor: '#f07e47',
    lensX: 430,
    feedback: '全量更新双编码器后 Flickr30K 飙升至 74.20%，但日常街景相册已明显褪色（ImageNet 跌 20.27%）。',
  },
  {
    id: 2,
    label: '阶段 2 · 再全量微调 COCO',
    short: '第 2 站继续覆盖',
    flickr: 52.0,
    coco: 43.26,
    zsI1k: 23.87,
    zsC100: 25.65,
    tone: 'is-bad',
    cameraColor: '#c43f52',
    lensX: 700,
    feedback: 'COCO 提至 43.26%，但通用零样本发生灾难性遗忘：ImageNet 暴跌至 23.87%，CIFAR-100 跌至 25.65%。',
  },
] as const;

export function ProblemForgettingScene() {
  const [stageIdx, setStageIdx] = useState(0);
  const cur = STAGES[stageIdx];

  const barH = (val: number) => Math.round((val / 85) * 190);

  return (
    <div className="ppt-layout cclip-l01">
      <div className="cclip-l01-stage">
        <div className="cclip-stage-topbar">
          <ThemeVignette mode="camera" accent={cur.cameraColor} label="街景相机进专题展馆" />
          <div className="cclip-chip-row" role="group" aria-label="选择连续微调阶段">
            {STAGES.map((s) => (
              <button
                key={s.id}
                type="button"
                className={`cclip-btn ${stageIdx === s.id ? 'is-active' : ''}`}
                onClick={() => setStageIdx(s.id)}
              >
                {s.short}
              </button>
            ))}
          </div>
        </div>

        <svg viewBox="0 0 880 390" className="cclip-canvas-svg" role="img" aria-label={cur.label}>
          <rect x="0" y="0" width="880" height="390" rx="18" fill="#f5f8f0" />
          {/* Track */}
          <line x1="110" y1="210" x2="770" y2="210" stroke="#d7deea" strokeWidth="8" strokeLinecap="round" />

          {/* Station 0: General Street */}
          <g transform="translate(165, 96)">
            <rect x="-110" y="-64" width="220" height="128" rx="14" fill="#ffffff" stroke="#27446e" strokeWidth="3" />
            <path d="M-76 28 L-40 -20 L-6 12 L24 -10 L76 28 Z" fill="#228d5c" opacity={0.18 + (cur.zsI1k / 68) * 0.72} />
            <text x="0" y="-32" textAnchor="middle" fill="#21324a" fontSize="22" fontWeight="700">通用街景底片</text>
            <text x="0" y="50" textAnchor="middle" fill={cur.id === 2 ? '#c43f52' : '#27446e'} fontSize="21" fontWeight="800">
              ImageNet {cur.zsI1k.toFixed(2)}%
            </text>
          </g>

          {/* Station 1: Flickr30K */}
          <g transform="translate(440, 96)">
            <rect x="-110" y="-64" width="220" height="128" rx="14" fill="#ffffff" stroke={stageIdx >= 1 ? '#f07e47' : '#d7deea'} strokeWidth="3" />
            <circle cx="0" cy="-2" r="22" fill={stageIdx >= 1 ? '#f07e47' : '#d7deea'} opacity="0.28" />
            <text x="0" y="-32" textAnchor="middle" fill="#21324a" fontSize="22" fontWeight="700">Flickr30K 展馆</text>
            <text x="0" y="50" textAnchor="middle" fill={stageIdx >= 1 ? '#228d5c' : '#68778f'} fontSize="21" fontWeight="800">
              {stageIdx === 2 ? '受后续覆盖下降' : `I2T R@1 ${cur.flickr.toFixed(1)}%`}
            </text>
          </g>

          {/* Station 2: COCO */}
          <g transform="translate(715, 96)">
            <rect x="-110" y="-64" width="220" height="128" rx="14" fill="#ffffff" stroke={stageIdx === 2 ? '#c43f52' : '#d7deea'} strokeWidth="3" />
            <rect x="-26" y="-18" width="52" height="36" rx="6" fill={stageIdx === 2 ? '#228d5c' : '#d7deea'} opacity="0.3" />
            <text x="0" y="-32" textAnchor="middle" fill="#21324a" fontSize="22" fontWeight="700">COCO 展馆</text>
            <text x="0" y="50" textAnchor="middle" fill={stageIdx === 2 ? '#228d5c' : '#68778f'} fontSize="21" fontWeight="800">
              I2T R@1 {cur.coco.toFixed(2)}%
            </text>
          </g>

          {/* Camera moving along stations */}
          <g transform={`translate(${cur.lensX}, 235)`}>
            <rect x="-52" y="-26" width="104" height="58" rx="12" fill={cur.cameraColor} />
            <circle cx="0" cy="3" r="19" fill="#ffffff" />
            <circle cx="0" cy="3" r="9" fill={cur.cameraColor} />
            <text x="0" y="56" textAnchor="middle" fill="#21324a" fontSize="20" fontWeight="700">
              {stageIdx === 0 ? '原始双塔权重' : '全量覆盖双塔权重'}
            </text>
          </g>

          {/* Bottom live equation/question strip */}
          <rect x="30" y="314" width="820" height="58" rx="12" fill="#ffffff" stroke="#d7deea" strokeWidth="2" />
          <text x="440" y="351" textAnchor="middle" fill="#21324a" fontSize="22" fontWeight="700">
            核心难题：如何在不重训 CLIP 的前提下，持续适应新域并守住通用表征？
          </text>
        </svg>
      </div>

      <aside className="cclip-l01-panel">
        <div className="cclip-panel-title">实测指标对比 (↑ 越高越好)</div>
        <svg viewBox="0 0 500 280" className="cclip-chart-svg" role="img" aria-label="Flickr30K、COCO与ImageNet、CIFAR-100准确率柱状图">
          <line x1="44" y1="226" x2="476" y2="226" stroke="#9fb0c8" strokeWidth="2" />
          {[
            { name: 'Flickr30K', val: stageIdx === 2 ? 47.46 : cur.flickr, x: 74, color: '#27446e', note: stageIdx === 2 ? '退化' : '' },
            { name: 'COCO', val: cur.coco, x: 180, color: '#f07e47', note: '' },
            { name: 'ImageNet ZS', val: cur.zsI1k, x: 286, color: cur.zsI1k < 40 ? '#c43f52' : '#228d5c', note: '' },
            { name: 'CIFAR100 ZS', val: cur.zsC100, x: 392, color: cur.zsC100 < 40 ? '#c43f52' : '#228d5c', note: '' },
          ].map((b) => {
            const h = barH(b.val);
            const y = 226 - h;
            return (
              <g key={b.name}>
                <rect x={b.x} y={y} width="64" height={h} rx="8" fill={b.color} />
                <text x={b.x + 32} y={y - 10} textAnchor="middle" fill={b.color} fontSize="21" fontWeight="800">
                  {b.note ? '遗忘' : `${b.val.toFixed(1)}%`}
                </text>
                <text x={b.x + 32} y="256" textAnchor="middle" fill="#21324a" fontSize="19" fontWeight="700">
                  {b.name}
                </text>
              </g>
            );
          })}
        </svg>
        <div className={`cclip-feedback ${cur.tone}`} aria-live="polite">
          {cur.feedback}
        </div>
      </aside>
    </div>
  );
}
