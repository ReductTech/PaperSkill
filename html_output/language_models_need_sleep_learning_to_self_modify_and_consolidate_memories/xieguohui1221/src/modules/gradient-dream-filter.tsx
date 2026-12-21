import React, { useState } from 'react';
import { SymbolHint } from '../components/SymbolHint';
import { StudyBackdrop } from './studyKit';

interface DreamCandidate {
  id: number;
  gradNorm: number;
  diversity: number;
  improves: boolean;
  label: string;
}

const DREAM_POOL: DreamCandidate[] = [
  { id: 1, gradNorm: 0.94, diversity: 0.82, improves: true, label: 'D1' },
  { id: 2, gradNorm: 0.88, diversity: 0.56, improves: true, label: 'D2' },
  { id: 3, gradNorm: 0.81, diversity: 0.74, improves: true, label: 'D3' },
  { id: 4, gradNorm: 0.75, diversity: 0.35, improves: false, label: 'D4' },
  { id: 5, gradNorm: 0.68, diversity: 0.89, improves: true, label: 'D5' },
  { id: 6, gradNorm: 0.59, diversity: 0.44, improves: false, label: 'D6' },
  { id: 7, gradNorm: 0.49, diversity: 0.91, improves: true, label: 'D7' },
  { id: 8, gradNorm: 0.38, diversity: 0.62, improves: false, label: 'D8' },
  { id: 9, gradNorm: 0.27, diversity: 0.86, improves: true, label: 'D9' },
  { id: 10, gradNorm: 0.21, diversity: 0.31, improves: false, label: 'D10' },
  { id: 11, gradNorm: 0.16, diversity: 0.52, improves: false, label: 'D11' },
  { id: 12, gradNorm: 0.11, diversity: 0.24, improves: false, label: 'D12' },
];

export function GradientDreamFilter() {
  const [topK, setTopK] = useState<number>(3);
  const [randB, setRandB] = useState<number>(2);

  // Sorted by gradNorm descending already
  const topSet = new Set(DREAM_POOL.slice(0, topK).map((d) => d.id));
  // Deterministic "random" diversity picks from remaining high-diversity candidates
  const remaining = DREAM_POOL.slice(topK).sort((a, b) => b.diversity - a.diversity);
  const randSet = new Set(remaining.slice(0, randB).map((d) => d.id));

  const selected = DREAM_POOL.filter((d) => topSet.has(d.id) || randSet.has(d.id));
  const rewarded = selected.filter((d) => d.improves);
  const hitRate = selected.length > 0 ? Math.round((rewarded.length / selected.length) * 100) : 0;
  const sftSavedPct = Math.round(((DREAM_POOL.length - selected.length) / DREAM_POOL.length) * 100);

  const feedback =
    topK === 0 && randB === 0
      ? '未选中任何梦境样本，无法启动隔离 LoRA 微调与 ReST^EM 迭代。'
      : randB === 0
        ? `仅保留 Top-${topK} 高梯度梦境（命中率 ${hitRate}%），但缺少 b 个随机多样性样本，容易陷入梯度尖峰的局部过拟合。`
        : topK >= 8
          ? `保留样本过多（${selected.length}/12），仅节省 ${sftSavedPct}% 内循环 LoRA 算力，逼近朴素 SEAL 的高成本瓶颈。`
          : `精选 Top-${topK} 高梯度 + ${randB} 个随机多样性样本（共 ${selected.length} 条）：省去 ${sftSavedPct}% 无效 LoRA 试错，正奖励命中率达 ${hitRate}%！`;

  return (
    <div className="ppt-layout sleep-split">
      <div className="sleep-canvas-box">
        <svg
          viewBox="0 0 820 500"
          role="img"
          aria-label={`候选梦境梯度重要性散点筛选：Top-${topK} 加 ${randB} 随机`}
        >
          <StudyBackdrop width={820} height={500} mode="dream" />
          <text x="42" y="44" fill="#21324a" fontSize="23" fontWeight="800">
            梦境草稿筛选池（m = 12 条示意，ARC 实验中为 60 筛 15）
          </text>

          {/* Axes */}
          <rect x="78" y="72" width="698" height="330" rx="12" fill="#ffffff" stroke="#d7deea" strokeWidth="2.5" />
          <line x1="78" y1="402" x2="776" y2="402" stroke="#68778f" strokeWidth="2.5" />
          <line x1="78" y1="72" x2="78" y2="402" stroke="#68778f" strokeWidth="2.5" />
          <text x="427" y="442" textAnchor="middle" fill="#21324a" fontSize="20" fontWeight="800">
            梯度重要性得分 ‖g_DR^(i)‖ = ‖∇_θ L_SFT(DREAM^(i), θ)‖ →
          </text>
          <text
            x="34"
            y="240"
            textAnchor="middle"
            fill="#21324a"
            fontSize="20"
            fontWeight="800"
            transform="rotate(-90 34 240)"
          >
            样本多样性 →
          </text>

          {/* Threshold line for Top-k */}
          {topK > 0 && topK < DREAM_POOL.length && (
            <line
              x1={78 + ((DREAM_POOL[topK - 1].gradNorm + DREAM_POOL[topK].gradNorm) / 2) * 660}
              y1="76"
              x2={78 + ((DREAM_POOL[topK - 1].gradNorm + DREAM_POOL[topK].gradNorm) / 2) * 660}
              y2="398"
              stroke="#f07e47"
              strokeWidth="3"
              strokeDasharray="8 6"
            />
          )}

          {/* Plot each candidate dream */}
          {DREAM_POOL.map((d) => {
            const cx = 96 + d.gradNorm * 644;
            const cy = 384 - d.diversity * 288;
            const isTop = topSet.has(d.id);
            const isRand = randSet.has(d.id);
            const isKept = isTop || isRand;
            const fill = !isKept
              ? '#cbd5e1'
              : d.improves
                ? '#228d5c'
                : '#c43f52';
            const stroke = isTop ? '#f07e47' : isRand ? '#7c3aed' : '#94a3b8';
            return (
              <g key={d.id}>
                <circle
                  cx={cx}
                  cy={cy}
                  r={isKept ? 20 : 14}
                  fill={fill}
                  stroke={stroke}
                  strokeWidth={isKept ? 4 : 2}
                  opacity={isKept ? 1 : 0.65}
                />
                <text
                  x={cx}
                  y={cy + 6}
                  textAnchor="middle"
                  fill={isKept ? '#ffffff' : '#475569'}
                  fontSize={isKept ? 15 : 13}
                  fontWeight="800"
                >
                  {d.label}
                </text>
              </g>
            );
          })}

          {/* Legend */}
          <circle cx="110" cy="472" r="9" fill="#228d5c" stroke="#f07e47" strokeWidth="3" />
          <text x="128" y="479" fill="#21324a" fontSize="18" fontWeight="700">入选且 r=1（提升）</text>
          <circle cx="340" cy="472" r="9" fill="#c43f52" stroke="#f07e47" strokeWidth="3" />
          <text x="358" y="479" fill="#21324a" fontSize="18" fontWeight="700">入选但 r=0（无提升）</text>
          <circle cx="590" cy="472" r="9" fill="#228d5c" stroke="#7c3aed" strokeWidth="3" />
          <text x="608" y="479" fill="#21324a" fontSize="18" fontWeight="700">随机多样性保留 b</text>
        </svg>
      </div>

      <div className="sleep-panel">
        <div className="sleep-formula-box">
          <SymbolHint meaning="g_DR^(i)：第 i 条候选梦境的语言模型 SFT 损失梯度，用于衡量样本对参数更新的重要性。">
            g<sub>DR</sub><sup>(i)</sup> = ∇<sub>θ</sub>L<sub>SFT</sub>(DREAM<sup>(i)</sup>, θ)
          </SymbolHint>
          <br />
          <SymbolHint meaning="θ'^(i)：在隔离模型副本上用单条梦境做 LoRA 微调后的临时权重。">
            θ&apos;<sup>(i)</sup> ← SFT(θ<sup>(i)</sup>, DREAM<sup>(i)</sup>)
          </SymbolHint>
          <br />
          <SymbolHint meaning="公式 (5) 二元奖励：若微调后在下游评估指标 τ(·) 上优于原模型则 r=1，否则 r=0，由 ReST^EM 优化。">
            r(DREAM<sup>(i)</sup>, τ) = 1 若提升，否则 0
          </SymbolHint>
        </div>

        <div className="sleep-slider-row">
          <div className="sleep-slider-head">
            <span>高梯度精选数 Top-k</span>
            <span className="sleep-slider-val">k = {topK}</span>
          </div>
          <input
            type="range"
            min={0}
            max={9}
            step={1}
            value={topK}
            onInput={(e) => setTopK(Number((e.target as HTMLInputElement).value))}
            onChange={(e) => setTopK(Number(e.target.value))}
            aria-label="高梯度精选数 Top-k"
          />
        </div>

        <div className="sleep-slider-row">
          <div className="sleep-slider-head">
            <span>随机多样性保留数 b</span>
            <span className="sleep-slider-val">b = {randB}</span>
          </div>
          <input
            type="range"
            min={0}
            max={4}
            step={1}
            value={randB}
            onInput={(e) => setRandB(Number((e.target as HTMLInputElement).value))}
            onChange={(e) => setRandB(Number(e.target.value))}
            aria-label="随机多样性保留数 b"
          />
        </div>

        <div className="sleep-kpi-grid">
          <div className="sleep-kpi">
            <span className="sleep-kpi-label">LoRA 试错节省</span>
            <span className="sleep-kpi-val is-green">{sftSavedPct}%</span>
          </div>
          <div className="sleep-kpi">
            <span className="sleep-kpi-label">r=1 有效命中率</span>
            <span className="sleep-kpi-val is-blue">{hitRate}%（{rewarded.length}/{selected.length}）</span>
          </div>
        </div>

        <div
          className={`sleep-feedback ${topK >= 2 && topK <= 5 && randB >= 1 ? 'is-success' : 'is-warn'}`}
          aria-live="polite"
        >
          {feedback}
        </div>
      </div>
    </div>
  );
}
