import React, { useState } from 'react';
import { StudyVignette } from './studyKit';

type TaskView = 'squad_n1' | 'squad_n200' | 'arc';

const SQUAD_ROWS = [
  { name: 'Base model', n1: 31.9, n200: 31.9, color: '#c43f52' },
  { name: 'Fine-tuned（无做梦）', n1: 33.4, n200: 32.0, color: '#c43f52' },
  { name: 'Sleep − Dreaming', n1: 35.7, n200: 36.2, color: '#f07e47' },
  { name: 'SEAL (Zweiger 2025)', n1: 46.7, n200: 43.2, color: '#27446e' },
  { name: 'Sleep − 梯度筛选', n1: 47.1, n200: 45.2, color: '#f07e47' },
  { name: 'Sleep − 随机专家', n1: 48.0, n200: 44.7, color: '#f07e47' },
  { name: 'Sleep（四级完整）', n1: 48.9, n200: 46.2, color: '#228d5c' },
];

const ARC_ROWS = [
  { name: 'In-Context Learning', val: 0, color: '#c43f52' },
  { name: 'TTT（无做梦）', val: 10.0, color: '#f07e47' },
  { name: 'SEAL', val: 72.5, color: '#27446e' },
  { name: 'Sleep（本文）', val: 80.0, color: '#228d5c' },
];

export function KnowledgeAndArcBench() {
  const [view, setView] = useState<TaskView>('squad_n200');

  return (
    <div className="ppt-layout sleep-split-wide">
      <div className="sleep-panel">
        <div className="sleep-btn-row" role="group" aria-label="切换知识内化与 ARC 基准">
          <button
            type="button"
            className={`sleep-btn ${view === 'squad_n200' ? 'is-active' : ''}`}
            onClick={() => setView('squad_n200')}
          >
            SQuAD CPT (n=200)
          </button>
          <button
            type="button"
            className={`sleep-btn ${view === 'squad_n1' ? 'is-active' : ''}`}
            onClick={() => setView('squad_n1')}
          >
            SQuAD 单段 (n=1)
          </button>
          <button
            type="button"
            className={`sleep-btn is-purple ${view === 'arc' ? 'is-active' : ''}`}
            onClick={() => setView('arc')}
          >
            ARC 少样本 (Table 4)
          </button>
        </div>

        {view !== 'arc' ? (
          <div className="sleep-bar-list" style={{ marginTop: 4 }}>
            {SQUAD_ROWS.map((row) => {
              const v = view === 'squad_n1' ? row.n1 : row.n200;
              return (
                <div key={row.name} className="sleep-bar-row">
                  <span style={{ color: row.color === '#228d5c' ? '#228d5c' : '#21324a' }}>{row.name}</span>
                  <div className="sleep-bar-track">
                    <div
                      className="sleep-bar-fill"
                      style={{ width: `${(v / 55) * 100}%`, background: row.color }}
                    />
                  </div>
                  <span style={{ textAlign: 'right', color: row.color }}>{v.toFixed(1)}%</span>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="sleep-bar-list" style={{ marginTop: 12 }}>
            {ARC_ROWS.map((row) => (
              <div key={row.name} className="sleep-bar-row">
                <span style={{ color: row.color === '#228d5c' ? '#228d5c' : '#21324a' }}>{row.name}</span>
                <div className="sleep-bar-track">
                  <div
                    className="sleep-bar-fill"
                    style={{ width: `${Math.max(2, row.val)}%`, background: row.color }}
                  />
                </div>
                <span style={{ textAlign: 'right', color: row.color }}>{row.val.toFixed(1)}%</span>
              </div>
            ))}
          </div>
        )}

        <div className="sleep-feedback is-success" aria-live="polite">
          {view === 'squad_n200'
            ? '200 篇文档 974 道无上下文问答：四级 Sleep 达 46.2%（超 SEAL +3.0%）；移除做梦阶段骤降 10.0 个百分点！'
            : view === 'squad_n1'
              ? '单篇文档无上下文知识内化：四级 Sleep 达 48.9%；仅靠记忆巩固（无做梦）仅 35.7%，说明巩固与做梦缺一不可。'
              : 'Llama-3.2-1B 少样本 ARC：Sleep 达 80.0%，显著领先 SEAL（72.5%）、TTT（10.0%）与 ICL（0%）。'}
        </div>
      </div>

      <div className="sleep-panel">
        <StudyVignette variant="cards" label="完整双阶段 Sleep 实证" />
        <h3 className="sleep-heading">协议细节与批判注记</h3>
        {view !== 'arc' ? (
          <>
            <p className="sleep-text">• SQuAD CPT 为每篇文档采样 5 条梦境合成训练集，无上下文直接作答。</p>
            <p className="sleep-text">• 两级 Transformer Sleep（48.1/44.3%）→ 四级 Sleep（48.9/46.2%），多级巩固叠加做梦收益显著。</p>
          </>
        ) : (
          <>
            <p className="sleep-text">• ARC 训练期每题采样 60 条梦境并拒绝 45 条；测试期独立应用 5 条梦境统计正确率。</p>
            <p className="sleep-text">• 协议边界（Appendix B.3）：采用过滤后的 11 训练 / 8 测试子集（剔除常规配置无法解出的任务），不能直接等同于全量 ARC-AGI 榜单。</p>
          </>
        )}
        <div className="sleep-feedback is-warn">
          消融启示：去掉 Dreaming 导致 SQuAD 暴跌 10–13 分，说明“巩固负责存得住，做梦负责用得好”。
        </div>
      </div>
    </div>
  );
}
