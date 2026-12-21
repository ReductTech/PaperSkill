import React, { useState } from 'react';
import { SymbolHint } from '../components/SymbolHint';
import { StudyBackdrop } from './studyKit';

const SLOW_OPTIONS = [512, 2000, 8000] as const;

export function CmsFrequencySpectrum() {
  const [levels, setLevels] = useState<number>(3);
  const [slowChunk, setSlowChunk] = useState<number>(8000);
  const [step, setStep] = useState<number>(2000);

  // Build ordered chunk sizes C^(1) < ... < C^(k) where C^(l) divides C^(l+1)
  const chunks: number[] = [];
  for (let l = 1; l <= levels; l += 1) {
    if (levels === 1) {
      chunks.push(slowChunk);
    } else {
      const ratio = Math.pow(slowChunk / 250, (l - 1) / (levels - 1));
      const raw = Math.round((250 * ratio) / 250) * 250;
      chunks.push(l === levels ? slowChunk : Math.max(250, raw));
    }
  }

  // Triggered layers at current step i: i % C^(l) === 0
  const triggers = chunks.map((c) => step > 0 && step % c === 0);
  const retentionIndex = Math.min(
    99,
    Math.round(52 + levels * 9 + (slowChunk === 8000 ? 11 : slowChunk === 2000 ? 6 : 1)),
  );

  const feedback =
    levels === 1
      ? '单级 MLP 退化为标准 Transformer：缺乏中间过渡频段，高频信息无法分层沉淀。'
      : slowChunk === 512
        ? `最慢层周期仅 C = ${slowChunk} 步：最低频参数更新过于频繁，长期保留能力明显削弱（与论文图 4 趋势一致）。`
        : `${levels} 级连续记忆频谱（最慢周期 ${slowChunk} 步）：每当步数整除 C^(ℓ) 即触发该层更新与向上巩固，长距保留指数达 ${retentionIndex}。`;

  return (
    <div className="ppt-layout sleep-split">
      <div className="sleep-canvas-box">
        <svg
          viewBox="0 0 820 500"
          role="img"
          aria-label={`连续记忆系统 ${levels} 级书架频谱，当前步数 ${step}`}
        >
          <StudyBackdrop width={820} height={500} mode="sleep" />
          <text x="44" y="46" fill="#21324a" fontSize="24" fontWeight="800">
            多级书架更新时钟（当前步数 i = {step}）
          </text>

          {/* Attention layer at bottom */}
          <rect x="44" y="388" width="732" height="62" rx="12" fill="#eef3fb" stroke="#27446e" strokeWidth="3" />
          <text x="66" y="427" fill="#27446e" fontSize="22" fontWeight="800">
            序列注意力层 Attention（f = ∞ · 每步即时读写上下文）
          </text>

          {/* CMS MLP shelves stacked bottom (fast) to top (slow) */}
          {chunks.map((c, idx) => {
            const y = 304 - idx * 78;
            const fired = triggers[idx];
            const progress = ((step % c) / c) || (step > 0 ? 1 : 0);
            const freq = (slowChunk / c).toFixed(1).replace(/\.0$/, '');
            const label =
              idx === 0
                ? `高频书架 ℓ=1`
                : idx === chunks.length - 1
                  ? `低频书架 ℓ=${idx + 1}`
                  : `中频书架 ℓ=${idx + 1}`;
            return (
              <g key={idx}>
                <rect
                  x="44"
                  y={y}
                  width="732"
                  height="64"
                  rx="12"
                  fill={fired ? '#e4f5ec' : '#ffffff'}
                  stroke={fired ? '#228d5c' : '#c4b192'}
                  strokeWidth={fired ? 4 : 2.5}
                />
                <text x="64" y={y + 39} fill="#21324a" fontSize="21" fontWeight="800">
                  {label}（C={c}，f={freq}×）
                </text>
                {/* Progress bar inside shelf */}
                <rect x="380" y={y + 18} width="230" height="28" rx="8" fill="#edf1f7" />
                <rect
                  x="380"
                  y={y + 18}
                  width={Math.round(230 * progress)}
                  height="28"
                  rx="8"
                  fill={fired ? '#228d5c' : '#f07e47'}
                />
                <text
                  x="756"
                  y={y + 39}
                  textAnchor="end"
                  fill={fired ? '#228d5c' : '#68778f'}
                  fontSize="20"
                  fontWeight="800"
                >
                  {fired ? '触发更新！' : '累积梯度'}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <div className="sleep-panel">
        <div className="sleep-formula-box">
          <SymbolHint meaning="y_t：时刻 t 经过 k 级连续记忆 MLP 链后的输出表示。">y<sub>t</sub></SymbolHint>
          {' = '}
          <SymbolHint meaning="MLP^(f_k)：更新频率最低、最稳定的长期记忆块。">MLP<sup>(f<sub>k</sub>)</sup></SymbolHint>
          {'(···'}
          <SymbolHint meaning="MLP^(f_1)：更新频率最高、紧接注意力层的短期参数记忆块。">MLP<sup>(f<sub>1</sub>)</sup></SymbolHint>
          {'('}
          <SymbolHint meaning="x_t：时刻 t 的输入表示。">x<sub>t</sub></SymbolHint>
          {'))'}
          <br />
          <SymbolHint meaning="θ^(f_ℓ)_i：第 ℓ 个记忆块在第 i 步的参数；仅当 i 整除块长度 C^(ℓ) 时执行累积梯度更新。">
            θ<sub>i+1</sub><sup>(f<sub>ℓ</sub>)</sup>
          </SymbolHint>
          {' = θ'}
          <sub>i</sub>
          <sup>(f<sub>ℓ</sub>)</sup>
          {' − '}
          <SymbolHint meaning="e_{i,ℓ}：仅在 i ≡ 0 (mod C^(ℓ)) 时非零，为过去 C^(ℓ) 步优化器误差的累积和（论文公式 2）。">
            e<sub>i,ℓ</sub>
          </SymbolHint>
        </div>

        <div className="sleep-slider-row">
          <div className="sleep-slider-head">
            <span>记忆层级数 k</span>
            <span className="sleep-slider-val">{levels} 级</span>
          </div>
          <input
            type="range"
            min={1}
            max={4}
            step={1}
            value={levels}
            onInput={(e) => setLevels(Number((e.target as HTMLInputElement).value))}
            onChange={(e) => setLevels(Number(e.target.value))}
            aria-label="记忆层级数"
          />
        </div>

        <div className="sleep-slider-row">
          <div className="sleep-slider-head">
            <span>时间步 i（观察模除触发）</span>
            <span className="sleep-slider-val">i = {step}</span>
          </div>
          <input
            type="range"
            min={250}
            max={8000}
            step={250}
            value={step}
            onInput={(e) => setStep(Number((e.target as HTMLInputElement).value))}
            onChange={(e) => setStep(Number(e.target.value))}
            aria-label="时间步 i"
          />
        </div>

        <div className="sleep-btn-row" role="group" aria-label="最低频记忆周期">
          {SLOW_OPTIONS.map((opt) => (
            <button
              key={opt}
              type="button"
              className={`sleep-btn ${slowChunk === opt ? 'is-active' : ''}`}
              onClick={() => setSlowChunk(opt)}
            >
              最慢周期 {opt}
            </button>
          ))}
        </div>

        <div
          className={`sleep-feedback ${levels >= 3 && slowChunk >= 2000 ? 'is-success' : levels === 1 || slowChunk === 512 ? 'is-danger' : ''}`}
          aria-live="polite"
        >
          {feedback}
        </div>
      </div>
    </div>
  );
}
