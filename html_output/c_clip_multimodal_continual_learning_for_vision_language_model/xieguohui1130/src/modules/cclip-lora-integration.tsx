import React, { useState } from 'react';
import { SymbolHint } from '../components/SymbolHint';
import { ThemeVignette } from './cclip-cover-old';

const RANK_DATA = [
  { id: 'Full', label: '全量微调', params: '149M', i2t: 74.2, t2i: 76.0, zsI1k: 47.46, zsC100: 49.67, rank: 768 },
  { id: 'R8', label: 'R = 8', params: '27.6M', i2t: 80.42, t2i: 74.81, zsI1k: 63.05, zsC100: 63.13, rank: 8 },
  { id: 'R16', label: 'R = 16 (论文默认)', params: '29.1M', i2t: 80.9, t2i: 75.08, zsI1k: 63.11, zsC100: 63.17, rank: 16 },
  { id: 'R32', label: 'R = 32', params: '32.0M', i2t: 80.95, t2i: 75.01, zsI1k: 63.03, zsC100: 63.15, rank: 32 },
  { id: 'R64', label: 'R = 64', params: '37.9M', i2t: 81.11, t2i: 75.03, zsI1k: 62.88, zsC100: 63.09, rank: 64 },
] as const;

export function LoraIntegrationScene() {
  const [rankId, setRankId] = useState<(typeof RANK_DATA)[number]['id']>('R16');
  const [alpha, setAlpha] = useState(0.5);

  const cur = RANK_DATA.find((r) => r.id === rankId) || RANK_DATA[2];
  const isFull = cur.id === 'Full';
  const paramRatio = isFull ? 100 : Math.round((parseFloat(cur.params) / 149) * 100);
  // Illustrative Lipschitz drift bound proportional to alpha and rank capacity
  const driftRatio = isFull ? 1.0 : Number((alpha * (0.28 + Math.log2(cur.rank) * 0.06)).toFixed(2));
  const ringThickness = isFull ? 28 : 8 + Math.log2(cur.rank) * 3;

  const tone = isFull ? 'is-bad' : Math.abs(alpha - 0.5) <= 0.15 ? 'is-good' : 'is-warn';
  const feedback = isFull
    ? '全量微调放开全部 149M 参数：新域快但权重漂移不受控，Flickr30K 微调后 ImageNet 零样本跌至 47.46% (Table 6)。'
    : alpha < 0.3
    ? `α=${alpha.toFixed(2)} 并入过轻：权重漂移极小 (${driftRatio})，旧能力极稳，但新域特征难充分刻录进主干。`
    : alpha <= 0.65
    ? `α=${alpha.toFixed(2)}（论文采用 0.5）+${cur.label}：仅训 ${cur.params}（含嵌入层），既把权重漂移锁在 Lipschitz 邻域内，又省去推理期任务编号。`
    : `α=${alpha.toFixed(2)} 并入偏重：虽保留单任务记忆，但连续多阶段叠加会放大漂移上界 (${driftRatio})，逐步侵蚀零样本底力。`;

  return (
    <div className="ppt-layout cclip-l03">
      <div className="cclip-l03-controls">
        <div className="cclip-inline-header">
          <ThemeVignette mode="ring" accent="#27446e" label="轻量微调环" />
          <span className="cclip-panel-title">操作参数 (Table 6 & Eq.2)</span>
        </div>

        <div className="cclip-control-block">
          <span className="cclip-control-label">选择低秩配置（Flickr30K + CKC 实测）</span>
          <div className="cclip-chip-grid" role="group" aria-label="选择 LoRA 秩配置">
            {RANK_DATA.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`cclip-btn ${rankId === item.id ? 'is-active' : ''}`}
                onClick={() => setRankId(item.id)}
              >
                {item.id === 'Full' ? '全量 149M' : `${item.id.replace('R', 'R=')} (${item.params})`}
              </button>
            ))}
          </div>
        </div>

        <label className="cclip-slider-block">
          <span>
            阶段末合并系数 α <strong>{alpha.toFixed(2)}</strong>
          </span>
          <input
            type="range"
            min="0.1"
            max="1.0"
            step="0.05"
            value={alpha}
            disabled={isFull}
            onInput={(e) => setAlpha(Number((e.target as HTMLInputElement).value))}
            onChange={(e) => setAlpha(Number(e.target.value))}
          />
        </label>

        <div className={`cclip-feedback ${tone}`} aria-live="polite">
          {feedback}
        </div>
      </div>

      <div className="cclip-l03-right">
        <svg viewBox="0 0 920 380" className="cclip-canvas-svg" role="img" aria-label="LoRA矩阵分解与合并进主干的Lipschitz有界漂移示意图">
          <rect x="0" y="0" width="920" height="380" rx="16" fill="#f5f8f0" />

          {/* Left: Frozen Backbone + LoRA Ring */}
          <g transform="translate(225, 185)">
            <rect x="-155" y="-128" width="310" height="256" rx="22" fill="#ffffff" stroke="#27446e" strokeWidth="3.5" />
            <text x="0" y="-88" textAnchor="middle" fill="#27446e" fontSize="22" fontWeight="800">
              双编码器主干 θᵗ⁻¹ / φᵗ⁻¹
            </text>
            <text x="0" y="-56" textAnchor="middle" fill="#68778f" fontSize="19" fontWeight="700">
              {isFull ? '全部参数直接改写 (149M)' : '旧权重冻结 · 仅训低秩 BA'}
            </text>
            {/* Camera lens ring */}
            <circle cx="0" cy="24" r="66" fill="#eef3fb" stroke="#27446e" strokeWidth="4" />
            <circle
              cx="0"
              cy="24"
              r={46}
              fill="none"
              stroke={isFull ? '#c43f52' : '#f07e47'}
              strokeWidth={ringThickness}
              strokeDasharray={isFull ? undefined : '14 7'}
            />
            <text x="0" y="31" textAnchor="middle" fill="#21324a" fontSize="22" fontWeight="800">
              {cur.params}
            </text>
            <text x="0" y="114" textAnchor="middle" fill={isFull ? '#c43f52' : '#228d5c'} fontSize="19" fontWeight="700">
              可训占比：{paramRatio}%
            </text>
          </g>

          {/* Merge arrow */}
          <g transform="translate(455, 185)">
            <line x1="-58" y1="0" x2="50" y2="0" stroke="#228d5c" strokeWidth="6" strokeLinecap="round" />
            <polygon points="50,-11 72,0 50,11" fill="#228d5c" />
            <text x="0" y="-24" textAnchor="middle" fill="#21324a" fontSize="21" fontWeight="800">
              {isFull ? '无合并约束' : `× α (${alpha.toFixed(2)})`}
            </text>
            <text x="0" y="36" textAnchor="middle" fill="#68778f" fontSize="18" fontWeight="700">
              无 Task-ID 推理
            </text>
          </g>

          {/* Right: Lipschitz Ball */}
          <g transform="translate(710, 185)">
            <circle cx="0" cy="0" r="142" fill="#ffffff" stroke="#d7deea" strokeWidth="3" />
            <circle
              cx="0"
              cy="0"
              r={Math.min(132, 34 + driftRatio * 88)}
              fill={isFull ? 'rgba(196,63,82,0.12)' : 'rgba(34,141,92,0.14)'}
              stroke={isFull ? '#c43f52' : '#228d5c'}
              strokeWidth="3.5"
              strokeDasharray="9 5"
            />
            <circle cx="0" cy="0" r="10" fill="#27446e" />
            <text x="0" y="-18" textAnchor="middle" fill="#27446e" fontSize="19" fontWeight="800">θᵗ⁻¹</text>
            <circle cx={driftRatio * 86} cy={-driftRatio * 34} r="10" fill={isFull ? '#c43f52' : '#f07e47'} />
            <text x={driftRatio * 86} y={-driftRatio * 34 - 16} textAnchor="middle" fill={isFull ? '#c43f52' : '#f07e47'} fontSize="19" fontWeight="800">
              θᵗ
            </text>
            <text x="0" y="108" textAnchor="middle" fill="#21324a" fontSize="19" fontWeight="700">
              Flickr30K I2T {cur.i2t.toFixed(1)}% · ZS-I1K {cur.zsI1k.toFixed(2)}%
            </text>
          </g>
        </svg>

        <div className="cclip-formula-bar">
          <span className="cclip-formula-expr">
            <SymbolHint meaning="θᵗ, φᵗ：第 t 阶段整合后的视觉与文本编码器权重；阶段结束合并后无需保存历史 LoRA。">
              {'{θᵗ, φᵗ}'}
            </SymbolHint>
            {' = '}
            <SymbolHint meaning="θᵗ⁻¹, φᵗ⁻¹：上一阶段冻结的基座参数。">
              {'{θᵗ⁻¹, φᵗ⁻¹}'}
            </SymbolHint>
            {' + '}
            <SymbolHint meaning="α ∈ [0,1]：合并缩放系数，论文全实验固定取 α = 0.5 以抑制整合后遗忘。">
              α
            </SymbolHint>
            {' · '}
            <SymbolHint meaning="θ_LoRA, φ_LoRA：低秩分解矩阵乘积 BA，秩 r ≪ min(u,v)。">
              {'{θ_LoRA, φ_LoRA}'}
            </SymbolHint>
          </span>
          <span className="cclip-formula-sub">
            <SymbolHint meaning="K_f：视觉编码器的权重 Lipschitz 常数（Appendix A.1 对有界 N 层 MLP 证明），权重偏移有界即输出偏移有界。">
              {'‖f_θ(v) − f_{θᵗ⁻¹}(v)‖ ≤ K_f ‖θ − θᵗ⁻¹‖ ≤ ε'}
            </SymbolHint>
          </span>
        </div>
      </div>
    </div>
  );
}
