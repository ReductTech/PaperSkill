import React, { useState } from 'react';
import { FolioBook, StudyBackdrop } from './studyKit';

type TopicId = 'math' | 'fact' | 'arc';

const TOPICS: Record<
  TopicId,
  {
    name: string;
    primary: string;
    randomExpert: string;
    myopicDream: string;
    novelDream: string;
    noveltyScore: { myopic: number; random: number };
  }
> = {
  math: {
    name: '数学竞赛推理',
    primary: '代数恒等专家 E₁',
    randomExpert: '组合对称专家 E₅',
    myopicDream: '仅重复原题的代数展开步骤，难以跳出局部解法模板。',
    novelDream: '将代数不等式改写为组合计数对偶，合成跨领域反例练习题！',
    noveltyScore: { myopic: 34, random: 86 },
  },
  fact: {
    name: 'SQuAD 事实知识',
    primary: '实体时间线专家 E₂',
    randomExpert: '因果推理专家 E₆',
    myopicDream: '仅对原段落做同义改写，面对多跳推理提问容易失效。',
    novelDream: '结合跨架因果卡生成“多跳因果问答梦境”，强化无上下文提取！',
    noveltyScore: { myopic: 41, random: 88 },
  },
  arc: {
    name: 'ARC 抽象网格推理',
    primary: '空间平移专家 E₃',
    randomExpert: '颜色映射专家 E₇',
    myopicDream: '只微调单步平移样例，无法泛化到组合变换规则。',
    novelDream: '混合平移与颜色重映射合成复合网格变换，覆盖隐含规律！',
    noveltyScore: { myopic: 29, random: 91 },
  },
};

export function DreamingRandomExpert() {
  const [topic, setTopic] = useState<TopicId>('math');
  const [useRandomExpert, setUseRandomExpert] = useState<boolean>(true);
  const t = TOPICS[topic];
  const score = useRandomExpert ? t.noveltyScore.random : t.noveltyScore.myopic;

  return (
    <div className="ppt-layout sleep-split">
      <div className="sleep-canvas-box">
        <svg
          viewBox="0 0 820 500"
          role="img"
          aria-label={`REM做梦阶段MoE路由：${t.name}，随机专家注入${useRandomExpert ? '开启' : '关闭'}`}
        >
          <StudyBackdrop width={820} height={500} mode="dream" />
          <text x="38" y="44" fill="#21324a" fontSize="23" fontWeight="800">
            深夜书房 REM 做梦：MoE 路由器跨架抽卡合成新梦境
          </text>

          {/* Context C box */}
          <rect x="38" y="68" width="210" height="106" rx="14" fill="#ffffff" stroke="#27446e" strokeWidth="3" />
          <text x="143" y="106" textAnchor="middle" fill="#27446e" fontSize="21" fontWeight="800">
            任务上下文 C
          </text>
          <text x="143" y="144" textAnchor="middle" fill="#21324a" fontSize="20" fontWeight="700">
            {t.name}
          </text>

          {/* MoE Router */}
          <rect x="302" y="84" width="160" height="74" rx="14" fill="#eef3fb" stroke="#27446e" strokeWidth="3" />
          <text x="382" y="118" textAnchor="middle" fill="#27446e" fontSize="21" fontWeight="800">
            MoE Router
          </text>
          <text x="382" y="146" textAnchor="middle" fill="#7c3aed" fontSize="17" fontWeight="700">
            {useRandomExpert ? '常规 + 随机专家' : '仅选最相关专家'}
          </text>
          <line x1="248" y1="121" x2="302" y2="121" stroke="#27446e" strokeWidth="4" />

          {/* Expert bookshelf on right */}
          <rect x="514" y="56" width="268" height="236" rx="14" fill="#e3dac8" stroke="#92400e" strokeWidth="3.5" />
          <text x="648" y="86" textAnchor="middle" fill="#21324a" fontSize="20" fontWeight="800">
            低秩专家书架
          </text>
          <FolioBook x={534} y={102} w={54} h={76} fill="#27446e" highlight label="E₁" />
          <FolioBook x={598} y={102} w={54} h={76} fill="#8b7355" label="E₂" />
          <FolioBook x={662} y={102} w={54} h={76} fill="#8b7355" label="E₃" />
          <FolioBook
            x={534}
            y={196}
            w={104}
            h={78}
            fill={useRandomExpert ? '#7c3aed' : '#b7beca'}
            highlight={useRandomExpert}
            dashed={!useRandomExpert}
            label={useRandomExpert ? '随机专家' : '未启用'}
          />
          <FolioBook x={650} y={196} w={110} h={78} fill="#228d5c" label="新巩固" />

          {/* Routing paths */}
          <path d="M 462 114 C 492 114, 494 136, 534 136" fill="none" stroke="#27446e" strokeWidth="4.5" />
          {useRandomExpert && (
            <path
              d="M 462 132 C 494 166, 496 232, 534 232"
              fill="none"
              stroke="#7c3aed"
              strokeWidth="4.5"
              strokeDasharray="10 6"
            />
          )}

          {/* Synthesized Dream Card Output */}
          <rect
            x="38"
            y="314"
            width="744"
            height="146"
            rx="16"
            fill={useRandomExpert ? '#f5f3ff' : '#fdecef'}
            stroke={useRandomExpert ? '#7c3aed' : '#c43f52'}
            strokeWidth="3.5"
          />
          <text x="60" y="352" fill={useRandomExpert ? '#7c3aed' : '#c43f52'} fontSize="22" fontWeight="800">
            合成梦境输出 {'{DREAM^(i)}'}（{useRandomExpert ? `${t.primary} ⊕ ${t.randomExpert}` : `仅 ${t.primary}`}）
          </text>
          <text x="60" y="394" fill="#21324a" fontSize="21" fontWeight="700">
            {useRandomExpert ? t.novelDream : t.myopicDream}
          </text>
          <text x="60" y="436" fill="#68778f" fontSize="19" fontWeight="700">
            跨知识组合新颖度（示意）：{score}% {useRandomExpert ? '— 跳出原知识盲区，发现隐藏关联' : '— 局限于已有知识空间'}
          </text>
        </svg>
      </div>

      <div className="sleep-panel">
        <h3 className="sleep-heading">突破 SEAL 三大瓶颈</h3>
        <p className="sleep-text">
          先巩固后做梦 + 随机低秩专家注入，破除内循环昂贵、迭代遗忘与近视采样。
        </p>

        <div className="sleep-btn-row" role="group" aria-label="选择任务上下文">
          {(Object.keys(TOPICS) as TopicId[]).map((id) => (
            <button
              key={id}
              type="button"
              className={`sleep-btn ${topic === id ? 'is-active' : ''}`}
              onClick={() => setTopic(id)}
            >
              {TOPICS[id].name}
            </button>
          ))}
        </div>

        <div className="sleep-btn-row" role="group" aria-label="是否启用随机专家路由">
          <button
            type="button"
            className={`sleep-btn is-purple ${useRandomExpert ? 'is-active' : ''}`}
            onClick={() => setUseRandomExpert(true)}
          >
            随机专家注入
          </button>
          <button
            type="button"
            className={`sleep-btn is-red ${!useRandomExpert ? 'is-active' : ''}`}
            onClick={() => setUseRandomExpert(false)}
          >
            仅常规路由
          </button>
        </div>

        <div className="sleep-kpi-grid">
          <div className="sleep-kpi">
            <span className="sleep-kpi-label">主路由专家</span>
            <span className="sleep-kpi-val is-blue">{t.primary}</span>
          </div>
          <div className="sleep-kpi">
            <span className="sleep-kpi-label">随机混入专家</span>
            <span className={`sleep-kpi-val ${useRandomExpert ? 'is-purple' : 'is-red'}`}>
              {useRandomExpert ? t.randomExpert : '无'}
            </span>
          </div>
        </div>

        <div className={`sleep-feedback ${useRandomExpert ? 'is-purple' : 'is-danger'}`} aria-live="polite">
          {useRandomExpert
            ? '在 SQuAD Table 3 消融中，移除随机专家路由后 CPT（n=200）准确率由 46.2% 降至 44.7%（−1.5%），证实跨专家重组有效。'
            : '关闭随机专家后，模型只能在已有高频路径内打转，难以合成跨知识结构的高价值自训练样本。'}
        </div>
      </div>
    </div>
  );
}
