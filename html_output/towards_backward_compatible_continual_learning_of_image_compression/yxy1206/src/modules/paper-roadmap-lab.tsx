import React, { useState } from 'react';
import { SymbolHint } from '../components/SymbolHint';
import './paper-widgets.css';

type StageKey = 'encode' | 'break' | 'freeze' | 'replay' | 'evaluate';

type Stage = {
  key: StageKey;
  step: string;
  title: string;
  detail: string;
  equation: React.ReactNode;
  consequence: string;
};

const stages: Stage[] = [
  {
    key: 'encode',
    step: '01',
    title: '先编码成旧码流',
    detail: '编码器把图像变成量化潜变量，熵模型给出每个潜变量符号的概率，范围编码再把这些符号写成码流。',
    equation: <><SymbolHint meaning="x：输入图像。">x</SymbolHint> → <SymbolHint meaning="f_enc：编码器。">f<sub>enc</sub></SymbolHint> → <SymbolHint meaning="z：量化后的潜变量。">z</SymbolHint> → <SymbolHint meaning="p_Z：熵模型给出的符号概率。">p<sub>Z</sub>(z)</SymbolHint> → b<sup>(0)</sup></>,
    consequence: '这一步产生的是以后必须继续读取的旧数据，兼容性问题从这里开始。',
  },
  {
    key: 'break',
    step: '02',
    title: '微调为什么会让旧码流失效',
    detail: '如果微调同时改变熵模型，旧码流仍按原概率编码，新解码器却按另一套概率解释，量化潜变量就可能无法稳定恢复。',
    equation: <><SymbolHint meaning="p_Z^(0)：生成旧码流时使用的熵模型。">p<sub>Z</sub><sup>(0)</sup></SymbolHint> ≠ <SymbolHint meaning="p_Z^(1)：微调后可能得到的熵模型。">p<sub>Z</sub><sup>(1)</sup></SymbolHint></>,
    consequence: 'RD 性能可能变好，但已有文件能不能打开变成另一个独立问题。',
  },
  {
    key: 'freeze',
    step: '03',
    title: '把熵模型冻结',
    detail: '论文固定升级前后的熵模型，让旧码流继续遵守同一套符号概率；可学习的部分主要转到编码器和解码器。',
    equation: <><SymbolHint meaning="升级前后保持同一个熵模型。">p<sub>Z</sub><sup>(0)</sup> = p<sub>Z</sub><sup>(1)</sup> = p<sub>Z</sub></SymbolHint> → b<sup>(0)</sup> 可继续解码</>,
    consequence: '冻结解决了解码入口，但解码器本身仍可能忘记怎样重建旧潜变量。',
  },
  {
    key: 'replay',
    step: '04',
    title: '用旧潜变量做知识回放',
    detail: '旧编码器保持固定，旧数据经过它得到旧潜变量；训练新解码器时，同时要求它重建这些旧潜变量，并由 α 控制新旧目标的比重。',
    equation: <><SymbolHint meaning="α：知识回放损失在总目标中的权重。">α</SymbolHint> : (1−α)<SymbolHint meaning="L_new：新数据或新码率下的率失真损失。">L<sub>new</sub></SymbolHint> + α<SymbolHint meaning="L_KR：新解码器重建旧潜变量的损失。">L<sub>KR</sub></SymbolHint></>,
    consequence: '这不是把旧图简单再训一次，而是专门约束新解码器不要偏离旧编码路径。',
  },
  {
    key: 'evaluate',
    step: '05',
    title: '新旧两种性能一起验收',
    detail: '只看新数据会漏掉兼容性，只看旧码流又会忽略升级收益。论文分别报告旧码流与新数据、新码率的 BD-Rate。',
    equation: <>旧码流 <SymbolHint meaning="BD-Rate：相对 VTM 22.0 的码率变化，越低越好。">BD-Rate</SymbolHint> ↓　新数据 / 新码率 BD-Rate ↓</>,
    consequence: '所以 0.87 和 −16.6 要一起读，端到端微调的 −19.0 也不能单独当成更好。',
  },
];

export function PaperRoadmapLab() {
  const [selected, setSelected] = useState<StageKey>('encode');
  const activeIndex = stages.findIndex(stage => stage.key === selected);
  const active = stages[activeIndex];
  const positions = [88, 260, 432, 604, 776];
  return (
    <div className="roll-page roadmap-layout">
      <div className="roadmap-scene">
        <svg viewBox="0 0 900 500" role="img" aria-label={`论文路线图，当前步骤：${active.title}`}>
          <rect width="900" height="500" rx="24" fill="#f5f8f0" />
          <rect x="46" y="182" width="808" height="136" rx="18" fill="#fffdf8" stroke="#d7deea" strokeWidth="4" />
          <path d="M54 314 C214 266 300 342 452 294 S720 252 846 308" fill="none" stroke="#92400e" strokeWidth="9" opacity=".32" strokeLinecap="round" />
          {stages.map((stage, index) => {
            const isActive = stage.key === selected;
            const x = positions[index];
            return (
              <g
                key={stage.key}
                role="button"
                tabIndex={0}
                aria-label={`${stage.step} ${stage.title}`}
                onClick={() => setSelected(stage.key)}
                onKeyDown={event => {
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    setSelected(stage.key);
                  }
                }}
                style={{ cursor: 'pointer' }}
              >
                <circle cx={x} cy="250" r={isActive ? 58 : 48} fill={isActive ? '#e8f1ed' : '#fff'} stroke={isActive ? '#228d5c' : '#27446e'} strokeWidth="5" />
                <text x={x} y="244" textAnchor="middle" fill={isActive ? '#228d5c' : '#27446e'} fontSize="25" fontWeight="900">{stage.step}</text>
                <text x={x} y="274" textAnchor="middle" fill="#21324a" fontSize="20" fontWeight="800">{stage.title.slice(0, 4)}</text>
                {index < stages.length - 1 && <path d={`M${x + 58} 250 H${positions[index + 1] - 58}`} stroke={index < activeIndex ? '#228d5c' : '#d7deea'} strokeWidth="7" strokeLinecap="round" />}
              </g>
            );
          })}
          <g transform="translate(88 46)">
            <rect width="724" height="86" rx="16" fill={active.key === 'break' ? '#fff5f6' : '#edf8f2'} stroke={active.key === 'break' ? '#c43f52' : '#228d5c'} strokeWidth="4" />
            <text x="362" y="36" textAnchor="middle" fill="#68778f" fontSize="24">论文的一句话逻辑</text>
            <text x="362" y="68" textAnchor="middle" fill={active.key === 'break' ? '#c43f52' : '#228d5c'} fontSize="28" fontWeight="900">冻结解码入口　+　回放旧潜变量　+　同时验收新旧性能</text>
          </g>
          <text x="450" y="415" textAnchor="middle" fill="#21324a" fontSize="28" fontWeight="800">{active.consequence}</text>
        </svg>
      </div>
      <aside className="roll-side-panel roadmap-detail">
        <div className="roadmap-step">{active.step}</div>
        <div className="roll-heading">{active.title}</div>
        <p className="roadmap-description">{active.detail}</p>
        <div className="roadmap-equation">{active.equation}</div>
        <div className={`roll-feedback ${active.key === 'break' ? 'is-failure' : active.key === 'evaluate' ? 'is-warning' : 'is-success'}`}>
          {active.key === 'encode' && '先记住：旧码流不是旧图片，而是依赖旧熵模型的符号序列。'}
          {active.key === 'break' && '兼容性问题的根因不只在“网络参数变了”，还在熵解码规则变了。'}
          {active.key === 'freeze' && '冻结熵模型是必要条件，但不是完整方案。'}
          {active.key === 'replay' && '知识回放补上的正是“新解码器还要认识旧潜变量”这一环。'}
          {active.key === 'evaluate' && '论文最有说服力的地方，是把兼容性和升级收益放在同一张决策面上。'}
        </div>
        <p className="roll-note">路线图中的 b⁽⁰⁾ 表示由旧模型生成的码流，不是另一份图像副本。</p>
      </aside>
    </div>
  );
}
