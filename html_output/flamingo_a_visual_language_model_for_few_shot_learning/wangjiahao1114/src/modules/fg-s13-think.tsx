import React, { useState } from 'react';
import { NoteTag } from './ui-note';

/** 11 · 本周的思考：三条都只是猜想，不做结论。 */
const INK = '#21324a';
const MUTED = '#68778f';
const LINE = '#d7deea';
const BLUE = '#27446e';
const PURPLE = '#7c3aed';
const GREEN = '#228d5c';
const ORANGE = '#f07e47';

type Idea = {
  k: string; no: string; title: string; color: string;
  how: string; good: string; fix: string; comment: string;
};

const IDEAS: Idea[] = [
  {
    k: 'a', no: '①', title: '给 CLIP 补一门「方位课」', color: BLUE,
    how: '在对比学习之外加一项空间方位 loss：左右、上下、远近，用带位置标注的数据做监督，逼它把「在哪」也学进去。',
    good: '检索与方位问答直接受益——图文对齐不只看「有没有这个物体」，还看「它站在哪」。',
    fix: '位置标注从哪来：网页图注很少写方位，靠模型自动生成会带噪声。',
    comment: '改动最小、最容易验证；真正的门槛在数据，不在模型结构。',
  },
  {
    k: 'b', no: '②', title: '给 Flamingo 留一条「方位专用通道」', color: GREEN,
    how: '在 64 个压缩 token 之外，另设几个方位 token，直接由视觉特征生成，绕开 Resampler 的压缩。',
    good: '压缩照旧省上下文，位置信息另存一份——多图与方位有望不再二选一。',
    fix: 'token 数不再恒定，「接口定死、成本可控」这个前提被打破，得重新算账。',
    comment: '最贴近本文结构，动的是「固定 64」这条根基，收益与风险都跟着它。',
  },
  {
    k: 'c', no: '③', title: '双分支并行 / 特征层融合', color: PURPLE,
    how: '一支保细节、一支控上下文的双分支并行；或把空间信息编码成独立 token，与压缩 token 一起喂进 LLM，在特征层融合。',
    good: '两种能力各留一份，不必在「压」和「不压」之间二选一。',
    fix: '两路要先对齐（要额外训练）；对不齐就会互相干扰——存在特征冲突风险。',
    comment: '天花板最高，工程量也最大；先得有一个能判断「两路有没有打架」的评测。',
  },
];

export const FgThink: React.FC<{ chapterId: string; moduleId: string }> = () => {
  const [sel, setSel] = useState('a');
  const cur = IDEAS.find((i) => i.k === sel)!;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12, height: '100%', boxSizing: 'border-box' }}>
      <div style={{
        display: 'flex', alignItems: 'center', gap: 10,
        border: `2px dashed ${PURPLE}`, borderRadius: 12, padding: '10px 16px', background: '#f6f2ff',
      }}>
        <NoteTag kind="guess" />
        <span style={{ fontSize: 19, color: INK, lineHeight: 1.45 }}>
          下面三条是课后想到的改法：把本周的机制拆开、看哪一环能补。<span style={{ color: PURPLE, fontWeight: 700 }}>都还没做过实验，不是论文结论</span>，也不代表它们一定可行。
        </span>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, flex: 1, minHeight: 0 }}>
        {IDEAS.map((it) => {
          const on = it.k === sel;
          return (
            <button key={it.k} onClick={() => setSel(it.k)} aria-pressed={on}
              style={{
                cursor: 'pointer', textAlign: 'left', padding: '14px 16px', borderRadius: 14,
                border: `2px solid ${on ? it.color : LINE}`, background: on ? '#fff' : '#fbfcfe',
                display: 'flex', flexDirection: 'column', gap: 10, overflow: 'hidden',
              }}>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
                <span style={{ fontSize: 22, color: it.color, fontWeight: 700 }}>{it.no}</span>
                <span style={{ fontSize: 23, color: INK, fontWeight: 700, lineHeight: 1.35 }}>{it.title}</span>
              </div>
              <div>
                <div style={{ fontSize: 16, color: MUTED, marginBottom: 2 }}>怎么做</div>
                <div style={{ fontSize: 18, color: INK, lineHeight: 1.45 }}>{it.how}</div>
              </div>
              <div>
                <div style={{ fontSize: 16, color: MUTED, marginBottom: 2 }}>可能的好处</div>
                <div style={{ fontSize: 18, color: INK, lineHeight: 1.45 }}>{it.good}</div>
              </div>
              <div style={{ marginTop: 'auto', borderTop: `1.5px dashed ${LINE}`, paddingTop: 8 }}>
                <div style={{ fontSize: 16, color: MUTED, marginBottom: 2 }}>要先解决什么</div>
                <div style={{ fontSize: 18, color: ORANGE, lineHeight: 1.45 }}>{it.fix}</div>
              </div>
            </button>
          );
        })}
      </div>

      <div style={{
        borderLeft: `4px solid ${cur.color}`, paddingLeft: 14, fontSize: 21, color: INK, lineHeight: 1.5,
        minHeight: 52, display: 'flex', alignItems: 'center',
      }}>
        {cur.comment}
      </div>
    </div>
  );
};
