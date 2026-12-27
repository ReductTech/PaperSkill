import React, { useState } from 'react';

/** 05 · 设计消融的四条定性结论：预训练、特征层、答案顺序、模型规模。 */
const INK = '#21324a';
const MUTED = '#68778f';
const LINE = '#d7deea';
const BLUE = '#27446e';
const GREEN = '#228d5c';
const RED = '#c43f52';
const ORANGE = '#f07e47';
const PURPLE = '#7c3aed';

type Card = {
  k: string;
  title: string;
  effect: string;
  arrow: string;
  color: string;
  why: string;
  takeaway: string;
};

const CARDS: Card[] = [
  {
    k: 'pretrain',
    title: '跳过预训练，直接学指令',
    effect: '掉幅最大',
    arrow: '↓↓',
    color: RED,
    why: '视觉 token 还没和词空间对齐，就要它同时学“怎么说”和“怎么接”，两端一起被拉扯。',
    takeaway: '对齐和指令是两件事，混在一起练会互相拖；分两阶段是这篇工作最关键的工程判断之一。',
  },
  {
    k: 'layer',
    title: '改用编码器最后一层特征',
    effect: '小幅下降',
    arrow: '↓',
    color: ORANGE,
    why: '最后一层更偏全局、抽象的图像属性；倒数第二层保留更多局部细节，细节型问题更吃亏在后者。',
    takeaway: '取哪一层不是随手选的：要细节就往前一层拿，要语义摘要才用最后一层。',
  },
  {
    k: 'order',
    title: '先答结论，再补理由',
    effect: '主要影响收敛',
    arrow: '≈',
    color: PURPLE,
    why: '先给理由再给答案，训练更早到位；练到后期，两种顺序的最终水平差得不多。',
    takeaway: '“思维链式顺序”在这里更像加速器而不是提分器，别把它当成能力来源。',
  },
  {
    k: 'scale',
    title: '换成更小的语言模型',
    effect: '稳定下降',
    arrow: '↓',
    color: BLUE,
    why: '同一套数据、同一套结构，只缩小语言模型，成绩回落——说明这套方法仍然依赖底座容量。',
    takeaway: '轻量连接不等于轻量底座：投影只是一层，能力大头仍在被微调的语言模型里。',
  },
];

export const V2AblateDesign: React.FC<{ chapterId: string; moduleId: string }> = () => {
  const [sel, setSel] = useState('pretrain');
  const cur = CARDS.find((c) => c.k === sel)!;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14, height: '100%', boxSizing: 'border-box' }}>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
        {CARDS.map((c) => {
          const on = c.k === sel;
          return (
            <button key={c.k} onClick={() => setSel(c.k)} aria-pressed={on}
              style={{
                textAlign: 'left', cursor: 'pointer', padding: '14px 18px', borderRadius: 14,
                border: `2px solid ${on ? c.color : LINE}`, background: on ? '#fff' : '#fbfcfe',
                display: 'flex', flexDirection: 'column', gap: 6, minHeight: 196,
              }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <span style={{ fontSize: 22, color: INK, fontWeight: 700 }}>{c.title}</span>
                <span style={{
                  marginLeft: 'auto', fontSize: 19, color: c.color, fontWeight: 700,
                  border: `1.6px solid ${c.color}`, borderRadius: 8, padding: '1px 10px',
                }}>{c.arrow} {c.effect}</span>
              </div>
              <div style={{ fontSize: 19, color: MUTED, lineHeight: 1.5 }}>{c.why}</div>
            </button>
          );
        })}
      </div>

      <div style={{
        flex: 1, minHeight: 0, borderLeft: `4px solid ${cur.color}`, paddingLeft: 16,
        display: 'flex', alignItems: 'center',
      }}>
        <div>
          <div style={{ fontSize: 18, color: MUTED, marginBottom: 4 }}>{cur.title} · 怎么用这条结论</div>
          <div style={{ fontSize: 23, color: INK, lineHeight: 1.5 }}>{cur.takeaway}</div>
        </div>
      </div>
    </div>
  );
};
