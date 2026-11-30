import React, { useState } from 'react';
import { FieldDesk, GUIDE, GuideBook, WaxPin } from './field-guide-kit';

type Task = 'patch' | 'slide' | 'segmentation';
type Model = 'B' | 'L';

const taskLabels: Record<Task, string> = {
  patch: 'patch 分类',
  slide: 'slide 分型',
  segmentation: '细胞核分割',
};

const evidence: Record<Task, Record<Model, { supported: boolean; copy: string }>> = {
  patch: {
    B: { supported: true, copy: '论文报告 Hibou-B 的线性探针 patch 分类结果。' },
    L: { supported: true, copy: '论文报告 Hibou-L 的线性探针 patch 分类结果。' },
  },
  slide: {
    B: { supported: true, copy: '论文报告 Hibou-B 冻结特征加注意力池化的 slide 结果。' },
    L: { supported: true, copy: '论文报告 Hibou-L 冻结特征加注意力池化的 slide 结果。' },
  },
  segmentation: {
    B: { supported: false, copy: '论文没有报告 CellViT-Hibou-B 的分割结果，不能外推。' },
    L: { supported: true, copy: '表 3 中 CellViT-Hibou-L 在五个报告类别的平均 PQ 最高。' },
  },
};

export function Ch5Applicability() {
  const [task, setTask] = useState<Task>('patch');
  const [model, setModel] = useState<Model>('L');
  const result = evidence[task][model];
  return (
    <div className="hibou-applicability-layout">
      <section className="hibou-decision-desk">
        <svg viewBox="0 0 930 622" role="img" aria-label={`当前选择 ${taskLabels[task]} 与 Hibou-${model}`}>
          <FieldDesk width={930} height={622} />
          <text x="54" y="66" fontSize="28" fontWeight="760" fill={GUIDE.ink}>任务图鉴</text>
          {(['patch', 'slide', 'segmentation'] as Task[]).map((item, index) => (
            <g
              key={item}
              role="button"
              tabIndex={0}
              aria-label={`选择 ${taskLabels[item]}`}
              onClick={() => setTask(item)}
              onKeyDown={event => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault();
                  setTask(item);
                }
              }}
              className="hibou-svg-button"
            >
              <rect
                x={54 + index * 280}
                y="112"
                width="248"
                height="160"
                rx="14"
                fill={task === item ? '#e3ece7' : '#fbf8ef'}
                stroke={task === item ? GUIDE.green : '#d1c9b9'}
                strokeWidth={task === item ? 5 : 2}
              />
              {item === 'patch' ? (
                <g>
                  {[0, 1, 2, 3].map(i => <rect key={i} x={98 + i * 48} y="145" width="38" height="38" rx="4" fill="#e9c5d2" stroke={GUIDE.blue} />)}
                </g>
              ) : item === 'slide' ? (
                <g>
                  <rect x="100" y="137" width="156" height="54" rx="8" fill="#f4e6ed" stroke={GUIDE.blue} strokeWidth="3" />
                  <path d="M116 154 H236 M116 170 H200" stroke={GUIDE.blue} strokeWidth="3" />
                  <path d="M104 145 H176 V186 H104Z" fill="#e7efe9" opacity=".7" />
                </g>
              ) : (
                <g>
                  {[0, 1, 2, 3, 4].map(i => <circle key={i} cx={126 + i * 38} cy={163 + (i % 2) * 17} r="15" fill="none" stroke={GUIDE.green} strokeWidth="5" />)}
                </g>
              )}
              <text x={178 + index * 280} y="238" textAnchor="middle" fontSize="28" fontWeight="720" fill={GUIDE.ink}>{taskLabels[item]}</text>
            </g>
          ))}
          <GuideBook x={86} y={340} w={300} h={205} label="Hibou-B" selected={model === 'B'} color="#839a73" />
          <GuideBook x={510} y={340} w={300} h={205} label="Hibou-L" selected={model === 'L'} color="#567260" />
          <path d={`M${task === 'patch' ? 178 : task === 'slide' ? 458 : 738} 288 C540 320 ${model === 'B' ? 230 : 650} 310 ${model === 'B' ? 236 : 660} 338`} fill="none" stroke={GUIDE.orange} strokeWidth="6" strokeDasharray="10 8" />
          <WaxPin x={model === 'B' ? 236 : 660} y={338} />
        </svg>
        <div className="hibou-app-controls">
          <div role="group" aria-label="选择下游任务">
            {(['patch', 'slide', 'segmentation'] as Task[]).map(item => (
              <button key={item} className={task === item ? 'is-selected' : ''} aria-pressed={task === item} onClick={() => setTask(item)}>{taskLabels[item]}</button>
            ))}
          </div>
          <div role="group" aria-label="选择模型">
            {(['B', 'L'] as Model[]).map(item => (
              <button key={item} className={model === item ? 'is-selected' : ''} aria-pressed={model === item} onClick={() => setModel(item)}>Hibou-{item}</button>
            ))}
          </div>
        </div>
      </section>
      <aside className="hibou-decision-slip">
        <div className="hibou-choice-label">
          <span>{taskLabels[task]}</span>
          <strong>Hibou-{model}</strong>
        </div>
        <div className={`hibou-evidence-slip ${result.supported ? 'is-supported' : 'is-unsupported'}`} aria-live="polite">
          <strong>{result.supported ? '有论文证据' : '没有直接证据'}</strong>
          <p>{result.copy}</p>
        </div>
        <div className={`hibou-license-slip ${model === 'B' ? 'is-supported' : 'is-unclear'}`}>
          <strong>发布许可</strong>
          <p>{model === 'B' ? 'Hibou-B 明确以 Apache 2.0 开放。' : '论文未对 Hibou-L 作同等明确许可说明。'}</p>
        </div>
        <div className="hibou-judgment">
          {result.supported ? '先看证据，再谈部署。' : '不要用相邻任务的胜利补空。'}
        </div>
      </aside>
    </div>
  );
}
