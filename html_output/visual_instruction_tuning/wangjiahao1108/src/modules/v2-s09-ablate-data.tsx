import React, { useState } from 'react';

/** 05 · 数据消融的定性结论：增益主要来自指令数据，三类数据互补。 */
const INK = '#21324a';
const MUTED = '#68778f';
const LINE = '#d7deea';
const BLUE = '#27446e';
const GREEN = '#228d5c';
const RED = '#c43f52';
const ORANGE = '#f07e47';
const PURPLE = '#7c3aed';

type Item = {
  k: string;
  claim: string;
  tag: string;
  tagColor: string;
  detail: string;
};

const ITEMS: Item[] = [
  {
    k: 'instruct',
    claim: '指令微调本身是最大的增益来源',
    tag: '影响最大',
    tagColor: RED,
    detail: '完全不使用指令数据、只做特征对齐时，对话、描述、推理三项一起垮掉。也就是说，这套模型的“会答题”主要不是结构带来的，而是指令数据带来的。',
  },
  {
    k: 'mix',
    claim: '三类数据互补，不是互相替代',
    tag: '整体抬升',
    tagColor: GREEN,
    detail: '只保留对话数据时，补进少量「详细描述 + 复杂推理」，整体分数与对话项同时上升——推理能力的改善会反过来帮对话。',
  },
  {
    k: 'onlyconv',
    claim: '只留对话，能力就缺两块',
    tag: '缺项明显',
    tagColor: ORANGE,
    detail: '只有对话数据时，详细描述与复杂推理掉得最多。数据里没有“完整描述一张图”和“分步推理”的样式，模型就学不会这两种输出。',
  },
  {
    k: 'noconv',
    claim: '去掉对话，受牵动的却是复杂推理',
    tag: '非简单叠加',
    tagColor: PURPLE,
    detail: '保留描述与推理、只删掉对话，掉幅最大的一项反而是复杂推理。三类数据之间存在迁移：对话里的多轮追问，也是推理能力的一部分练法。',
  },
];

const ORDER = [
  { label: '三类数据齐全', w: 100, note: '最好' },
  { label: '去掉对话类', w: 82, note: '略降' },
  { label: '只保留对话', w: 66, note: '明显下降' },
  { label: '不做指令微调', w: 16, note: '塌到底' },
];

export const V2AblateData: React.FC<{ chapterId: string; moduleId: string }> = () => {
  const [sel, setSel] = useState('instruct');
  const cur = ITEMS.find((x) => x.k === sel)!;

  return (
    <div style={{ display: 'flex', gap: 26, height: '100%', boxSizing: 'border-box' }}>
      {/* 左：四条结论 */}
      <div style={{ flex: '0 0 660px', display: 'flex', flexDirection: 'column', gap: 12 }}>
        {ITEMS.map((it, i) => {
          const on = it.k === sel;
          return (
            <button key={it.k} onClick={() => setSel(it.k)} aria-pressed={on}
              style={{
                textAlign: 'left', cursor: 'pointer', padding: '14px 16px', borderRadius: 12, minHeight: 92, justifyContent: 'center',
                border: `2px solid ${on ? it.tagColor : LINE}`, background: on ? '#fff' : '#fbfcfe',
                display: 'flex', alignItems: 'center', gap: 14,
              }}>
              <span style={{
                flex: 'none', width: 30, height: 30, borderRadius: 15, background: on ? it.tagColor : '#dfe6ef',
                color: on ? '#fff' : MUTED, fontSize: 17, fontWeight: 700, lineHeight: '30px', textAlign: 'center',
              }}>{i + 1}</span>
              <span style={{ minWidth: 0, flex: 1 }}>
                <span style={{ display: 'block', fontSize: 23, color: INK, fontWeight: on ? 700 : 500 }}>{it.claim}</span>
                <span style={{ display: 'block', fontSize: 18, color: on ? it.tagColor : MUTED, marginTop: 2 }}>{it.tag}</span>
              </span>
            </button>
          );
        })}
        <div style={{ fontSize: 19, color: MUTED, lineHeight: 1.45, marginTop: 'auto' }}>
          这组实验只回答一个问题：能力增益来自「更大的模型」，还是来自「指令数据」？四行设置互为对照。
        </div>
      </div>

      {/* 右：展开 + 排序示意 */}
      <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div style={{
          borderLeft: `4px solid ${cur.tagColor}`, paddingLeft: 14, fontSize: 22, color: INK, lineHeight: 1.5,
        }}>
          {cur.detail}
        </div>

        <svg viewBox="0 0 640 300" style={{ width: '100%', height: 300, display: 'block' }} role="img"
          aria-label="四组训练数据设置的相对优劣示意（无具体数值）">
          <rect x={0} y={0} width={640} height={300} rx={12} fill="#fbfcfe" stroke={LINE} strokeWidth={1.5} />
          <text x={18} y={30} fontSize={17} fill={MUTED}>同一模型、同一评测，只换训练数据（长度仅示意相对高低）</text>
          {ORDER.map((r, i) => {
            const y = 54 + i * 58;
            const w = (r.w / 100) * 356;
            const strong = i === 0;
            return (
              <g key={r.label}>
                <text x={18} y={y + 20} fontSize={18} fill={strong ? INK : MUTED} fontWeight={strong ? 700 : 400}>{r.label}</text>
                <rect x={176} y={y + 4} width={356} height={22} rx={5} fill="#eef2f8" />
                <rect x={176} y={y + 4} width={Math.max(6, w)} height={22} rx={5}
                  fill={i === 3 ? '#e3a4ae' : strong ? GREEN : '#9db4d4'} />
                <text x={610} y={y + 21} fontSize={16} fill={MUTED} textAnchor="end">{r.note}</text>
              </g>
            );
          })}
          <text x={18} y={288} fontSize={16} fill={MUTED}>结论方向：指令数据 &gt; 数据种类齐全 &gt; 只有单一类型 &gt; 不做指令微调</text>
        </svg>

        <div style={{ marginTop: 'auto', fontSize: 19, color: MUTED, lineHeight: 1.5 }}>
          这也是“视觉指令微调”这个标题的含义：把「指令」这件事从语言模型搬到视觉任务上，
          用数据把“看图 + 照做”绑在一起。
        </div>
      </div>
    </div>
  );
};
