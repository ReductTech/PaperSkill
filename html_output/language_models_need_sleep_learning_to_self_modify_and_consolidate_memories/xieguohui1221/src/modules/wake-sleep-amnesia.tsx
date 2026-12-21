import React, { useState } from 'react';
import { FolioBook, StudyBackdrop } from './studyKit';

type LifecycleMode = 'icl' | 'sft' | 'sleep';

const TASKS = [
  { id: 1, name: '任务 1：医学临床文档', color: '#27446e' },
  { id: 2, name: '任务 2：新语言满语语法', color: '#228d5c' },
  { id: 3, name: '任务 3：数学竞赛推导', color: '#f07e47' },
  { id: 4, name: '任务 4：实时事实知识', color: '#7c3aed' },
];

export function WakeSleepAmnesia() {
  const [mode, setMode] = useState<LifecycleMode>('icl');
  const [step, setStep] = useState<number>(3);

  // Compute retention of earlier tasks and current task accuracy (illustrative mechanism model grounded in Sec 1 & Fig 1)
  const oldRetention =
    mode === 'icl'
      ? Math.max(8, 100 - (step - 1) * 32)
      : mode === 'sft'
        ? Math.max(22, 100 - (step - 1) * 26)
        : Math.max(88, 98 - (step - 1) * 2.5);

  const newAcquisition =
    mode === 'icl' ? 84 : mode === 'sft' ? 86 : 92;

  const isSleep = mode === 'sleep';
  const feedback =
    mode === 'icl'
      ? `第 ${step} 个任务结束后上下文窗口清空：新任务即时有效（${newAcquisition}%），但早期任务仅剩预训练底色（${Math.round(oldRetention)}%），呈现典型“顺行性遗忘”。`
      : mode === 'sft'
        ? `连续微调直接覆盖原有 MLP 权重：虽然吸收了当前任务，但旧任务保留率跌至 ${Math.round(oldRetention)}%，发生灾难性遗忘。`
        : `清醒期速记 + 睡眠期离线巩固：每当书桌将满即暂停输入，在低频书架开辟新低秩位向上蒸馏，旧任务保留率稳定在 ${Math.round(oldRetention)}%。`;

  return (
    <div className="ppt-layout sleep-split">
      <div className="sleep-canvas-box">
        <svg
          viewBox="0 0 820 500"
          role="img"
          aria-label={`书房记忆生命周期对比：当前模式${mode}，第${step}阶段任务`}
        >
          <StudyBackdrop width={820} height={500} mode={isSleep ? 'sleep' : 'wake'} />

          {/* Left: Long-term bookshelf */}
          <rect x="34" y="48" width="330" height="360" rx="14" fill="#e3dac8" stroke="#92400e" strokeWidth="4" />
          <line x1="34" y1="168" x2="364" y2="168" stroke="#92400e" strokeWidth="4" />
          <line x1="34" y1="288" x2="364" y2="288" stroke="#92400e" strokeWidth="4" />
          <text x="199" y="34" textAnchor="middle" fill="#21324a" fontSize="22" fontWeight="800">
            长期参数书架（低频 MLP 权重）
          </text>

          {/* Pretrained static volumes */}
          {[0, 1, 2].map((i) => (
            <FolioBook
              key={`pre-${i}`}
              x={54 + i * 48}
              y={78}
              w={38}
              h={82}
              fill={mode === 'sft' && step > 1 ? '#c43f52' : '#27446e'}
              label={`旧${i + 1}`}
            />
          ))}

          {/* Consolidated new volumes on shelf */}
          {TASKS.slice(0, step).map((t, idx) => {
            if (mode === 'icl') {
              return (
                <FolioBook
                  key={t.id}
                  x={54 + idx * 66}
                  y={198}
                  w={54}
                  h={82}
                  fill="#c43f52"
                  dashed
                  label="未存"
                />
              );
            }
            if (mode === 'sft') {
              const overwritten = idx < step - 1;
              return (
                <FolioBook
                  key={t.id}
                  x={54 + idx * 66}
                  y={198}
                  w={54}
                  h={82}
                  fill={overwritten ? '#c43f52' : '#f07e47'}
                  label={overwritten ? '覆毁' : `T${t.id}`}
                />
              );
            }
            return (
              <FolioBook
                key={t.id}
                x={54 + idx * 66}
                y={198}
                w={54}
                h={82}
                fill="#228d5c"
                highlight={idx === step - 1}
                label={`T${t.id}`}
              />
            );
          })}

          {/* Bottom shelf: Retention bar */}
          <text x="54" y="330" fill="#21324a" fontSize="20" fontWeight="700">
            历史知识完整度：{Math.round(oldRetention)}%
          </text>
          <rect x="54" y="346" width="290" height="28" rx="8" fill="#ffffff" stroke="#c4b192" strokeWidth="2" />
          <rect
            x="56"
            y="348"
            width={Math.round(2.86 * oldRetention)}
            height="24"
            rx="6"
            fill={isSleep ? '#228d5c' : '#c43f52'}
          />

          {/* Right: Active Desk (Working Context) */}
          <rect x="424" y="290" width="356" height="28" rx="8" fill="#c4b192" stroke="#92400e" strokeWidth="3.5" />
          <rect x="448" y="318" width="22" height="118" fill="#8b7355" />
          <rect x="734" y="318" width="22" height="118" fill="#8b7355" />
          <text x="602" y="366" textAnchor="middle" fill="#21324a" fontSize="22" fontWeight="800">
            清醒期书桌（上下文窗口）
          </text>

          {/* Current task note on desk */}
          <rect x="464" y="168" width="276" height="108" rx="14" fill="#ffffff" stroke="#f07e47" strokeWidth="3.5" />
          <text x="602" y="210" textAnchor="middle" fill="#27446e" fontSize="22" fontWeight="800">
            当前输入：{TASKS[step - 1].name}
          </text>
          <text x="602" y="248" textAnchor="middle" fill="#68778f" fontSize="19" fontWeight="700">
            {mode === 'icl'
              ? '会话结束 → 便签全部丢弃'
              : mode === 'sft'
                ? '直接反向传播 → 覆盖旧权重'
                : '睡眠触发 → 扩容并向上蒸馏'}
          </text>

          {/* Animated arrow from desk to shelf */}
          {mode !== 'icl' && (
            <path
              d="M 464 218 Q 412 162 368 228"
              fill="none"
              stroke={isSleep ? '#228d5c' : '#c43f52'}
              strokeWidth="5"
              strokeDasharray={isSleep ? '12 7' : undefined}
            />
          )}
        </svg>
      </div>

      <div className="sleep-panel">
        <h3 className="sleep-heading">选择生命周期范式</h3>
        <div className="sleep-btn-row" role="group" aria-label="模型生命周期范式">
          <button
            type="button"
            className={`sleep-btn is-red ${mode === 'icl' ? 'is-active' : ''}`}
            onClick={() => setMode('icl')}
          >
            静态上下文 ICL
          </button>
          <button
            type="button"
            className={`sleep-btn is-red ${mode === 'sft' ? 'is-active' : ''}`}
            onClick={() => setMode('sft')}
          >
            连续微调 SFT
          </button>
          <button
            type="button"
            className={`sleep-btn is-green ${mode === 'sleep' ? 'is-active' : ''}`}
            onClick={() => setMode('sleep')}
          >
            清醒—睡眠 Sleep
          </button>
        </div>

        <div className="sleep-slider-row">
          <div className="sleep-slider-head">
            <span>顺序到达的新任务数</span>
            <span className="sleep-slider-val">第 {step} / 4 个任务</span>
          </div>
          <input
            type="range"
            min={1}
            max={4}
            step={1}
            value={step}
            onInput={(e) => setStep(Number((e.target as HTMLInputElement).value))}
            onChange={(e) => setStep(Number(e.target.value))}
            aria-label="顺序到达的新任务数"
          />
        </div>

        <div className="sleep-kpi-grid">
          <div className="sleep-kpi">
            <span className="sleep-kpi-label">旧知识保留（示意）</span>
            <span className={`sleep-kpi-val ${isSleep ? 'is-green' : 'is-red'}`}>
              {Math.round(oldRetention)}%
            </span>
          </div>
          <div className="sleep-kpi">
            <span className="sleep-kpi-label">新任务吸收（示意）</span>
            <span className="sleep-kpi-val is-blue">{newAcquisition}%</span>
          </div>
        </div>

        <p className="sleep-text sleep-muted">
          清醒期在线巩固仍受限于固定容量；需借离线睡眠期抽象沉淀。
        </p>

        <div className={`sleep-feedback ${isSleep ? 'is-success' : 'is-danger'}`} aria-live="polite">
          {feedback}
        </div>
      </div>
    </div>
  );
}
