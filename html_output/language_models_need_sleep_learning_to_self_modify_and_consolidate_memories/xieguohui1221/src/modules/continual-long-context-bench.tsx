import React, { useState } from 'react';
import { StudyVignette } from './studyKit';

type RegimeId = 'cil' | 'levels' | 'ctnl' | 'babilong';

const REGIMES: Record<
  RegimeId,
  {
    tab: string;
    source: string;
    metricDir: string;
    headline: string;
    bars: { label: string; value: number; unit: string; color: string; max: number }[];
    takeaway: string;
    caveat: string;
  }
> = {
  cil: {
    tab: '类增量分类（Fig 3）',
    source: 'CLINC150 / Banking77 / DBpedia-70 · Llama3-8B',
    metricDir: '分类准确率 (%) ↑ 越高越好（图示读数）',
    headline: 'Sleep 全面领先 ICL、EWC、InCA 与无显式蒸馏的 Hope',
    bars: [
      { label: 'In-Context (ICL)', value: 76, unit: '%', color: '#c43f52', max: 100 },
      { label: 'EWC 正则化', value: 78, unit: '%', color: '#c43f52', max: 100 },
      { label: 'InCA 外部学习器', value: 85, unit: '%', color: '#27446e', max: 100 },
      { label: 'Hope（无蒸馏）', value: 91, unit: '%', color: '#27446e', max: 100 },
      { label: 'Sleep（本文）', value: 96, unit: '%', color: '#228d5c', max: 100 },
    ],
    takeaway: '相对 ICL，增益来自把提示词级适应沉淀为持久参数；相对 Hope，显式自蒸馏学到了更抽象的表征。',
    caveat: '注：柱状图为 Fig 3 CLINC Llama3-8B 趋势示意读数，Banking 与 DBpedia 呈现相同排序优势。',
  },
  levels: {
    tab: '记忆层级数（Fig 4）',
    source: 'MK-NIAH / LongHealth / QASPER',
    metricDir: 'QASPER 困惑度 PPL ↓ 越低越好（1→4 级）',
    headline: '增加巩固层级持续降低困惑度；最低频越慢保留越强',
    bars: [
      { label: 'DuoAttention 基线', value: 3.9, unit: ' PPL', color: '#c43f52', max: 4.2 },
      { label: 'ICL 基线', value: 3.5, unit: ' PPL', color: '#c43f52', max: 4.2 },
      { label: 'Cartridges', value: 3.0, unit: ' PPL', color: '#27446e', max: 4.2 },
      { label: 'Sleep 1级 (Freq 8K)', value: 2.5, unit: ' PPL', color: '#f07e47', max: 4.2 },
      { label: 'Sleep 4级 (Freq 512)', value: 2.1, unit: ' PPL', color: '#228d5c', max: 4.2 },
    ],
    takeaway: '两大规律：① 巩固级数 1→4 单调提升三项长上下文指标；② 提高最低巩固频率会削弱长期保留。',
    caveat: '注意指标方向：MK-NIAH 与 LongHealth 准确率越高越好，而 QASPER 困惑度（PPL）越低越好！',
  },
  ctnl: {
    tab: '持续新语言（Fig 5）',
    source: 'Manchu → EN 与 Kalamang (MTOB) → EN 顺序学习',
    metricDir: '持续学习 ChRF 得分 ↑ 越高越好',
    headline: '多级睡眠几乎消除顺序学习两种未见语言时的遗忘',
    bars: [
      { label: 'SFT / Cartridges', value: 10, unit: ' (跌出图外)', color: '#c43f52', max: 40 },
      { label: '标准 ICL（持续）', value: 16, unit: ' ChRF', color: '#c43f52', max: 40 },
      { label: 'Hope/Sleep-1 级', value: 24, unit: ' ChRF', color: '#f07e47', max: 40 },
      { label: 'Hope/Sleep-2 级', value: 34, unit: ' ChRF', color: '#27446e', max: 40 },
      { label: 'Hope/Sleep-3 级', value: 37, unit: ' ChRF', color: '#228d5c', max: 40 },
    ],
    takeaway: '顺序学习满语与卡拉芒语时，ICL、SFT 与 Cartridges 均剧烈退化，而 3 级睡眠几乎追平单语言上限。',
    caveat: 'SFT 与 Cartridges 至少在一门语言上发生严重遗忘，表现甚至弱于 ICL 而跌出图 5 坐标范围。',
  },
  babilong: {
    tab: '10M 长距 BABILong（Fig 6）',
    source: 'BABILong 1K → 10M Tokens 极端长度基准',
    metricDir: '10M 长度检索推理准确率 (%) ↑ 越高越好',
    headline: '突破 1M 后 Titans 与 ARMT 陡降，Sleep 稳健延展至 10M',
    bars: [
      { label: 'GPT-4 (128K后崩塌)', value: 5, unit: '%', color: '#c43f52', max: 100 },
      { label: 'Llama-8B + RAG', value: 45, unit: '%', color: '#f07e47', max: 100 },
      { label: 'Titans / ARMT (>1M降)', value: 58, unit: '%', color: '#27446e', max: 100 },
      { label: 'Hope + Sleep (10M)', value: 94, unit: '%', color: '#228d5c', max: 100 },
    ],
    takeaway: '将短命激活持续蒸馏为紧凑低频参数，使模型对超长上下文长度不再敏感。',
    caveat: '批判边界（Appendix B.2）：包括 Hope 在内的所有小模型若不经官方微调均会大幅掉点，低频协调依赖微调适配。',
  },
};

export function ContinualLongContextBench() {
  const [regime, setRegime] = useState<RegimeId>('cil');
  const cur = REGIMES[regime];

  return (
    <div className="ppt-layout sleep-split-wide">
      <div className="sleep-panel">
        <div className="sleep-btn-row" role="group" aria-label="选择持续学习与长上下文基准">
          {(Object.keys(REGIMES) as RegimeId[]).map((id) => (
            <button
              key={id}
              type="button"
              className={`sleep-btn ${regime === id ? 'is-active' : ''}`}
              onClick={() => setRegime(id)}
            >
              {REGIMES[id].tab}
            </button>
          ))}
        </div>

        <h3 className="sleep-heading">{cur.headline}</h3>
        <p className="sleep-text sleep-muted">{cur.source} · {cur.metricDir}</p>

        <div className="sleep-bar-list">
          {cur.bars.map((b) => (
            <div key={b.label} className="sleep-bar-row">
              <span>{b.label}</span>
              <div className="sleep-bar-track">
                <div
                  className="sleep-bar-fill"
                  style={{ width: `${Math.min(100, (b.value / b.max) * 100)}%`, background: b.color }}
                />
              </div>
              <span style={{ textAlign: 'right', color: b.color }}>
                {b.value}{b.unit}
              </span>
            </div>
          ))}
        </div>

        <div className="sleep-feedback is-success" aria-live="polite">
          {cur.takeaway}
        </div>
      </div>

      <div className="sleep-panel">
        <StudyVignette variant="shelf" label="四类长距与持续学习考场" />
        <h3 className="sleep-heading">协议与边界核查</h3>
        <p className="sleep-text">{cur.caveat}</p>
        <p className="sleep-text sleep-muted">
          所有四组实验仅开启第一阶段“记忆巩固”（未叠加做梦阶段），独立验证了分层参数扩容与自知识播种的防遗忘效果。
        </p>
        <div className="sleep-feedback is-warn">
          审慎提示：Fig 3–6 为论文折线/柱状图趋势汇总；阅读时务必区分“越高越好（Acc/ChRF）”与“越低越好（QASPER PPL）”。
        </div>
      </div>
    </div>
  );
}
