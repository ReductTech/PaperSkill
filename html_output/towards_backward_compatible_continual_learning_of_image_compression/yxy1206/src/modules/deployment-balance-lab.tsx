import React, { useState } from 'react';
import './paper-widgets.css';

type ScopeRequest = 'data' | 'rate' | 'multi' | 'encoder';
type Priority = 'archive' | 'balanced' | 'new';

const pointData = [
  { alpha: 0, old: 262.9, next: -19.0 },
  { alpha: 0.25, old: 1.4, next: -16.8 },
  { alpha: 0.5, old: 0.87, next: -16.6 },
  { alpha: 0.75, old: 0.72, next: -16.3 },
  { alpha: 1, old: 0.63, next: -14.4 },
];

function MetricNumber({ label, value, tone }: { label: string; value: number; tone: 'blue' | 'red' | 'green' }) {
  return (
    <div className={`metric-number ${tone}`}>
      <span>{label}</span>
      <b>{value.toFixed(2)}%</b>
    </div>
  );
}

export function ReplayBudgetLab() {
  const [oldData, setOldData] = useState(true);
  const [budget, setBudget] = useState(70);
  const feasible = oldData;
  const complete = oldData && budget >= 60;
  return (
    <div className="roll-page budget-condition-layout">
      <div className="rehearsal-cabinet">
        <svg viewBox="0 0 900 520" role="img" aria-label={`旧训练数据${oldData ? '可用' : '缺失'}，训练预算 ${budget}%`}>
          <rect width="900" height="520" rx="24" fill="#f5f8f0" />
          <rect x="40" y="38" width="820" height="392" rx="28" fill="#7b5a43" stroke="#4d3a2d" strokeWidth="7" />
          {[0, 1].map(index => (
            <g key={index} transform={`translate(76 ${76 + index * 126})`}>
              <rect width="748" height="102" rx="16" fill="#fffdf8" stroke={index === 0 && !oldData ? '#c43f52' : '#d7deea'} strokeWidth="4" />
              <path d={`M24 20 V82 M724 20 V82`} stroke="#d7deea" strokeWidth="4" />
              {index === 0 ? (
                <g>
                  <text x="42" y="62" fill="#21324a" fontSize="28" fontWeight="800">旧训练数据抽屉</text>
                  <text x="690" y="62" textAnchor="end" fill={oldData ? '#228d5c' : '#c43f52'} fontSize="28" fontWeight="900">{oldData ? '已保留' : '缺失'}</text>
                  {oldData && Array.from({ length: 5 }, (_, roll) => <rect key={roll} x={370 + roll * 62} y="28" width="48" height="48" rx="8" fill="#e7dcc3" stroke="#27446e" strokeWidth="3" />)}
                </g>
              ) : (
                <g>
                  <text x="42" y="62" fill="#21324a" fontSize="28" fontWeight="800">旧编码器</text>
                  <text x="690" y="62" textAnchor="end" fill="#27446e" fontSize="28" fontWeight="900">固定保存</text>
                </g>
              )}
            </g>
          ))}
          <circle cx="450" cy="342" r="64" fill="#fffdf8" stroke={complete ? '#228d5c' : '#f07e47'} strokeWidth="8" />
          <path d="M450 342 L450 302 M450 342 L480 360" stroke="#21324a" strokeWidth="7" strokeLinecap="round" />
          <text x="450" y="438" textAnchor="middle" fill={feasible ? '#21324a' : '#c43f52'} fontSize="32" fontWeight="900">
            {!feasible ? '回放不可运行' : complete ? '可进行完整回放训练' : '只够短程验证'}
          </text>
        </svg>
      </div>
      <aside className="roll-side-panel">
        <button className={`kr-toggle ${oldData ? 'is-on' : ''}`} onClick={() => setOldData(!oldData)}>
          <span>旧训练数据</span><b>{oldData ? '可用' : '缺失'}</b>
        </button>
        <label className="roll-slider-label">
          <span>回放训练预算</span><b>{budget}%</b>
          <input type="range" min="0" max="100" step="5" value={budget} onChange={event => setBudget(Number(event.target.value))} />
        </label>
        <div className={`roll-feedback ${!feasible ? 'is-failure' : complete ? 'is-success' : 'is-warning'}`}>
          {!feasible ? '没有旧编码器对应的旧潜变量，回放损失无法估计。' : complete ? '前提齐全，但仍需要旧编码器和足够的训练时间。' : '预算不足时只能做短程验证，不能当成完整复现。'}
        </div>
        <div className="budget-warning">
          <b>论文条件</b>
          <p>旧训练集、旧编码器、约 100K 次微调迭代；实验使用 A40。</p>
        </div>
        <p className="roll-note">预算百分比是本页教学变量，不是论文中的精度阈值。</p>
      </aside>
    </div>
  );
}

const scopeData: Record<ScopeRequest, { label: string; status: '支持' | '条件支持' | '未验证' | '不在范围'; tone: 'green' | 'orange' | 'red'; detail: string }> = {
  data: { label: '适配新图像数据', status: '支持', tone: 'green', detail: 'COCO → CelebA-HQ 有数据增量实验。' },
  rate: { label: '扩展目标码率', status: '条件支持', tone: 'orange', detail: '低→高和高→低都要分别报告，不能合并。' },
  multi: { label: '多步连续更新', status: '未验证', tone: 'red', detail: '作者将多步持续学习列为 future work。' },
  encoder: { label: '编码器行为完全兼容', status: '不在范围', tone: 'red', detail: '论文主要验证新解码器读取旧码流。' },
};

export function UpdateScopeLab() {
  const [request, setRequest] = useState<ScopeRequest>('data');
  const item = scopeData[request];
  return (
    <div className="roll-page scope-layout">
      <div className="scope-board">
        <svg viewBox="0 0 850 470" role="img" aria-label={`${item.label}：${item.status}`}>
          <rect width="850" height="470" rx="22" fill="#f5f8f0" />
          <rect x="44" y="40" width="762" height="390" rx="24" fill="#fffdf8" stroke="#d7deea" strokeWidth="4" />
          <text x="92" y="102" fill="#68778f" fontSize="28" fontWeight="800">更新请求</text>
          <text x="92" y="170" fill="#21324a" fontSize="44" fontWeight="900">{item.label}</text>
          <rect x="92" y="210" width="666" height="104" rx="18" fill={item.tone === 'green' ? '#e7f3ec' : item.tone === 'orange' ? '#fbefe7' : '#fae8eb'} />
          <text x="425" y="276" textAnchor="middle" fill={item.tone === 'green' ? '#228d5c' : item.tone === 'orange' ? '#f07e47' : '#c43f52'} fontSize="44" fontWeight="900">{item.status}</text>
          <text x="425" y="370" textAnchor="middle" fill="#21324a" fontSize="28">{item.detail}</text>
        </svg>
      </div>
      <aside className="roll-side-panel">
        <div className="scope-buttons">
          {(Object.keys(scopeData) as ScopeRequest[]).map(key => (
            <button key={key} className={request === key ? 'is-active' : ''} onClick={() => setRequest(key)}>{scopeData[key].label}</button>
          ))}
        </div>
        <div className={`scope-stamp ${item.tone}`}>{item.status}</div>
        <div className={`roll-feedback ${item.tone === 'green' ? 'is-success' : item.tone === 'orange' ? 'is-warning' : 'is-failure'}`}>
          结论只覆盖论文实际验证的场景；尚未检验的能力不写成已解决。
        </div>
        <p className="roll-note">范围依据 page 9 limitations and future work。</p>
      </aside>
    </div>
  );
}

export function DeploymentBalanceLab() {
  const [priority, setPriority] = useState<Priority>('balanced');
  const recommended = priority === 'archive' ? 1 : priority === 'balanced' ? 0.5 : 0;
  const point = pointData.reduce((best, current) => Math.abs(current.alpha - recommended) < Math.abs(best.alpha - recommended) ? current : best, pointData[0]);
  return (
    <div className="roll-page deployment-layout">
      <div className="deployment-piano">
        <svg viewBox="0 0 900 470" role="img" aria-label={`部署优先级 ${priority}，推荐 α ${recommended}，旧码流 ${point.old}%，新数据 ${point.next}%`}>
          <rect width="900" height="470" rx="22" fill="#f5f8f0" />
          <rect x="48" y="42" width="804" height="346" rx="26" fill="#7b5a43" stroke="#4d3a2d" strokeWidth="7" />
          <g transform="translate(90 76)">
            <circle cx="58" cy="60" r="46" fill="#e7dcc3" stroke={priority !== 'new' ? '#228d5c' : '#d7deea'} strokeWidth="7" />
            <circle cx="58" cy="60" r="14" fill="#228d5c" />
            <text x="58" y="132" textAnchor="middle" fill="#fffdf8" fontSize="26" fontWeight="800">旧库存</text>
          </g>
          <g transform="translate(700 76)">
            <circle cx="58" cy="60" r="46" fill="#e7dcc3" stroke={priority !== 'archive' ? '#27446e' : '#d7deea'} strokeWidth="7" />
            <circle cx="58" cy="60" r="14" fill="#27446e" />
            <text x="58" y="132" textAnchor="middle" fill="#fffdf8" fontSize="26" fontWeight="800">新内容</text>
          </g>
          <rect x="220" y="88" width="460" height="150" rx="18" fill="#fffdf8" stroke="#d7deea" strokeWidth="4" />
          <text x="450" y="140" textAnchor="middle" fill="#21324a" fontSize="28" fontWeight="800">双纸卷演奏机构</text>
          <text x="450" y="196" textAnchor="middle" fill={priority === 'archive' ? '#228d5c' : priority === 'new' ? '#27446e' : '#f07e47'} fontSize="34" fontWeight="900">
            {priority === 'archive' ? '偏重旧库存' : priority === 'balanced' ? '两边都保留' : '优先新内容'}
          </text>
          {Array.from({ length: 12 }, (_, index) => <rect key={index} x={118 + index * 54} y="284" width="42" height="74" rx="4" fill={index % 4 === 0 ? '#21324a' : '#fffdf8'} stroke="#d7deea" strokeWidth="2" />)}
        </svg>
      </div>
      <aside className="roll-side-panel">
        <div className="priority-buttons">
          <button className={priority === 'archive' ? 'is-active' : ''} onClick={() => setPriority('archive')}>保旧库存</button>
          <button className={priority === 'balanced' ? 'is-active' : ''} onClick={() => setPriority('balanced')}>平衡</button>
          <button className={priority === 'new' ? 'is-active' : ''} onClick={() => setPriority('new')}>追新内容</button>
        </div>
        <div className="deployment-alpha">
          <span>建议 α 区间</span>
          <b>{priority === 'archive' ? '0.75–1.0' : priority === 'balanced' ? '0.25–0.75' : '0–0.25'}</b>
        </div>
        <div className="result-metrics-grid two">
          <MetricNumber label={`α=${point.alpha} 旧`} value={point.old} tone={point.old > 100 ? 'red' : 'green'} />
          <MetricNumber label={`α=${point.alpha} 新`} value={point.next} tone="blue" />
        </div>
        <div className={`roll-feedback ${priority === 'archive' ? 'is-success' : priority === 'new' ? 'is-warning' : 'is-success'}`}>
          {priority === 'archive' ? '保旧库存时优先高 α，但新数据 BD-Rate 会更差。' : priority === 'new' ? '追新内容时可用低 α，但旧码流可能严重退化。' : '平衡区平均表现接近，0.5 是实验默认值。'}
        </div>
        <p className="roll-note">推荐区间来自 Table 7 的实测点，是部署解释，不是所有应用的最优规则。</p>
      </aside>
    </div>
  );
}
