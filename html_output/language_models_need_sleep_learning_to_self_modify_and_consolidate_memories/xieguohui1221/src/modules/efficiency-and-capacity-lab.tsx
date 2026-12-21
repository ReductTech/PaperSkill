import React, { useState } from 'react';
import { FolioBook, StudyBackdrop } from './studyKit';

type BudgetMetric = 'perStep' | 'toTarget';

export function EfficiencyAndCapacityLab() {
  const [sleepCycles, setSleepCycles] = useState<number>(5);
  const [metric, setMetric] = useState<BudgetMetric>('toTarget');
  const [slowFreqFast, setSlowFreqFast] = useState<boolean>(false);

  const maxMaskedSlots = 8; // Illustrative finite pre-allocated masked capacity
  const saturated = sleepCycles > maxMaskedSlots;

  // Appendix B.5 exact wall-clock numbers
  const sftRatio = metric === 'perStep' ? 1.0 : 4.23; // mean of 4.3x, 3.6x, 4.8x
  const sleepRatio = metric === 'perStep' ? 4.0 : 1.0;

  const feedback = saturated
    ? `临界失效！累计 ${sleepCycles} 次睡眠已耗尽预分配的 ${maxMaskedSlots} 个低秩掩码槽位：论文通过“预留掩码参数”避免动态扩容，但真正终身流下终将触及物理容量上限，必须引入跨专家合并或主动遗忘。`
    : slowFreqFast
      ? '故障诊断：最慢层巩固频率过高（周期过短），低频书架被频繁改写，削弱长期保留；调慢低频周期即可修复。'
      : metric === 'perStep'
        ? '同步数视角（Appendix B.5）：因包含同策略采样与模仿奖励，Sleep 单步耗时为 SFT 的 4.0×；但同步数下 SFT 精度远不如 Sleep。'
        : '达标挂钟时间视角（Appendix B.5）：若要求达到同等数学推理精度，SFT 在 AIME-24 / AIME-25 / HMMT-25 上分别反需 4.3× / 3.6× / 4.8× 挂钟时间！';

  return (
    <div className="ppt-layout sleep-split">
      <div className="sleep-canvas-box">
        <svg
          viewBox="0 0 820 500"
          role="img"
          aria-label={`部署效率与容量边界实验台：已用${sleepCycles}个睡眠周期，掩码槽位上限${maxMaskedSlots}`}
        >
          <StudyBackdrop width={820} height={500} mode="sleep" />
          <text x="38" y="42" fill="#21324a" fontSize="22" fontWeight="800">
            低频书架预分配容量槽（上限 {maxMaskedSlots} 槽 · 当前第 {sleepCycles} 次睡眠）
          </text>

          {/* Pre-allocated masked shelf */}
          <rect x="38" y="64" width="744" height="148" rx="14" fill="#e3dac8" stroke="#92400e" strokeWidth="3.5" />
          {Array.from({ length: maxMaskedSlots }).map((_, idx) => {
            const used = idx < sleepCycles;
            const overflowed = saturated && idx >= maxMaskedSlots - 2;
            const fill = overflowed ? '#c43f52' : slowFreqFast && used ? '#f07e47' : used ? '#228d5c' : '#cbd5e1';
            return (
              <FolioBook
                key={idx}
                x={58 + idx * 88}
                y={88}
                w={70}
                h={104}
                fill={fill}
                dashed={!used}
                highlight={idx === Math.min(sleepCycles, maxMaskedSlots) - 1}
                label={used ? `E${idx + 1}` : '空掩码'}
              />
            );
          })}

          {saturated && (
            <g>
              <rect x="210" y="106" width="400" height="62" rx="12" fill="#fdecef" stroke="#c43f52" strokeWidth="3.5" />
              <text x="410" y="145" textAnchor="middle" fill="#c43f52" fontSize="22" fontWeight="800">
                预分配低秩槽位耗尽（+{sleepCycles - maxMaskedSlots} 溢出）
              </text>
            </g>
          )}

          {/* Wall-clock comparison chart (Appendix B.5 exact ratios) */}
          <rect x="38" y="236" width="744" height="224" rx="14" fill="#ffffff" stroke="#d7deea" strokeWidth="2.5" />
          <text x="60" y="274" fill="#21324a" fontSize="22" fontWeight="800">
            {metric === 'perStep'
              ? '同等训练步数单步耗时对比（Appendix B.5 · ↓ 越低越快）'
              : '达到同等推理精度所需挂钟时间（Appendix B.5 · ↓ 越低越省时）'}
          </text>

          {/* Sleep bar */}
          <text x="60" y="330" fill="#228d5c" fontSize="21" fontWeight="800">Sleep 范式</text>
          <rect x="210" y="306" width="430" height="34" rx="8" fill="#edf1f7" />
          <rect
            x="210"
            y="306"
            width={Math.round((sleepRatio / 5.0) * 430)}
            height="34"
            rx="8"
            fill={metric === 'perStep' ? '#f07e47' : '#228d5c'}
          />
          <text x="656" y="331" fill="#21324a" fontSize="22" fontWeight="800">
            {sleepRatio.toFixed(1)}×
          </text>

          {/* SFT bar */}
          <text x="60" y="392" fill="#27446e" fontSize="21" fontWeight="800">标准 SFT</text>
          <rect x="210" y="368" width="430" height="34" rx="8" fill="#edf1f7" />
          <rect
            x="210"
            y="368"
            width={Math.round((sftRatio / 5.0) * 430)}
            height="34"
            rx="8"
            fill={metric === 'perStep' ? '#27446e' : '#c43f52'}
          />
          <text x="656" y="393" fill="#21324a" fontSize="22" fontWeight="800">
            {metric === 'perStep' ? '1.0×' : '3.6×–4.8×'}
          </text>

          <text x="60" y="440" fill="#68778f" fontSize="18" fontWeight="700">
            注：AIME-24 需 4.3×，AIME-25 需 3.6×，HMMT-25 需 4.8×（基准：Sleep = 1.0×）。
          </text>
        </svg>
      </div>

      <div className="sleep-panel">
        <h3 className="sleep-heading">部署调度与失效修复</h3>

        <div className="sleep-btn-row" role="group" aria-label="效率对比视角">
          <button
            type="button"
            className={`sleep-btn is-green ${metric === 'toTarget' ? 'is-active' : ''}`}
            onClick={() => setMetric('toTarget')}
          >
            达标挂钟时间（推荐）
          </button>
          <button
            type="button"
            className={`sleep-btn is-orange ${metric === 'perStep' ? 'is-active' : ''}`}
            onClick={() => setMetric('perStep')}
          >
            同等步数单步成本
          </button>
        </div>

        <div className="sleep-slider-row">
          <div className="sleep-slider-head">
            <span>累计睡眠周期数（测试容量上限）</span>
            <span className="sleep-slider-val">{sleepCycles} / {maxMaskedSlots} 槽</span>
          </div>
          <input
            type="range"
            min={1}
            max={12}
            step={1}
            value={sleepCycles}
            onInput={(e) => setSleepCycles(Number((e.target as HTMLInputElement).value))}
            onChange={(e) => setSleepCycles(Number(e.target.value))}
            aria-label="累计睡眠周期数"
          />
        </div>

        <div className="sleep-btn-row" role="group" aria-label="低频巩固频率选择">
          <button
            type="button"
            className={`sleep-btn is-green ${!slowFreqFast ? 'is-active' : ''}`}
            onClick={() => setSlowFreqFast(false)}
          >
            低频稳健（C_slow = 8K）
          </button>
          <button
            type="button"
            className={`sleep-btn is-red ${slowFreqFast ? 'is-active' : ''}`}
            onClick={() => setSlowFreqFast(true)}
          >
            低频过快（C_slow = 512）
          </button>
        </div>

        <div
          className={`sleep-feedback ${saturated || slowFreqFast ? 'is-danger' : metric === 'perStep' ? 'is-warn' : 'is-success'}`}
          aria-live="polite"
        >
          {feedback}
        </div>
      </div>
    </div>
  );
}
