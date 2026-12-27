import React, { useState } from 'react';
import { NoteLine } from './ui-note';

/** 10 · 三个模型怎么选：把 CLIP / LLaVA / Flamingo 摆在一条取舍轴上。 */
const INK = '#21324a';
const MUTED = '#68778f';
const LINE = '#d7deea';
const BLUE = '#27446e';
const PURPLE = '#7c3aed';
const GREEN = '#228d5c';
const ORANGE = '#f07e47';

type Key = 'clip' | 'llava' | 'flam';

const MODELS: { k: Key; name: string; role: string; color: string; one: string; pick: string }[] = [
  {
    k: 'clip', name: 'CLIP', role: '图文双塔', color: BLUE,
    one: '两支编码器各算各的，最后比一个相似度分数',
    pick: '要「检索 / 去重 / 零样本分类」时选它：一次算完，最省。',
  },
  {
    k: 'llava', name: 'LLaVA', role: 'ViT + LLM', color: PURPLE,
    one: '图切成块直接拼进语言模型，一个 token 都不压',
    pick: '要「单图细看、问方位」时选它：细节全留着，代价是占上下文。',
  },
  {
    k: 'flam', name: 'Flamingo', role: '冻结 LLM + Resampler', color: GREEN,
    one: '视觉先压成固定 64 个 token，再用门控兑进冻结的模型',
    pick: '要「多图、图文交替长对话、少样本上手」时选它：装得下，细节被压掉。',
  },
];

const ROWS: { label: string; clip: string; llava: string; flam: string }[] = [
  {
    label: '视觉怎么进语言侧',
    clip: '图像编码成向量，和文本向量算余弦；没有「送进语言模型」这一步',
    llava: 'ViT 出的块 token 原样拼进提示，数量随分辨率长',
    flam: 'Resampler 压成固定 64 个，再经门控交叉注意力兑入',
  },
  {
    label: '训练靠什么信号',
    clip: '对比学习：配对的拉近、不配对的推开',
    llava: '指令数据 + 自回归，只对回答算损失',
    flam: '三路图文数据混合 + 自回归，两端全程冻结',
  },
  {
    label: '最擅长',
    clip: '判断「这段文字配不配这张图」；零样本分类',
    llava: '单图问答、看图说话、方位与细节推理',
    flam: '多图、图文交错的多轮对话、不改权重的 few-shot',
  },
  {
    label: '短板',
    clip: '不生成文字；训练没有空间位置监督，方位 / 纵深判断弱',
    llava: 'token 量大、吃上下文；多图与长多轮吃力',
    flam: '压缩丢细节，方位推理弱于 LLaVA',
  },
];

export const FgCompare: React.FC<{ chapterId: string; moduleId: string }> = () => {
  const [sel, setSel] = useState<Key>('flam');
  const cur = MODELS.find((m) => m.k === sel)!;

  const cellStyle = (on: boolean): React.CSSProperties => ({
    padding: '9px 14px',
    fontSize: 19,
    lineHeight: 1.45,
    color: INK,
    borderLeft: `2px solid ${on ? cur.color : LINE}`,
    background: on ? '#fbfcfe' : 'transparent',
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8, height: '100%', boxSizing: 'border-box' }}>
      {/* 表头：三张模型卡，可点 */}
      <div style={{ display: 'grid', gridTemplateColumns: '150px repeat(3, 1fr)', gap: 8 }}>
        <div style={{ fontSize: 17, color: MUTED, display: 'flex', alignItems: 'flex-end', paddingBottom: 4 }}>
          三种做法
        </div>
        {MODELS.map((m) => {
          const on = m.k === sel;
          return (
            <button key={m.k} onClick={() => setSel(m.k)} aria-pressed={on}
              style={{
                cursor: 'pointer', textAlign: 'left', borderRadius: 12, padding: '10px 14px',
                border: `2px solid ${on ? m.color : LINE}`, background: on ? '#fff' : '#fbfcfe',
                display: 'flex', flexDirection: 'column', gap: 3,
              }}>
              <span style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
                <span style={{ fontSize: 28, color: m.color, fontWeight: 700 }}>{m.name}</span>
                <span style={{ fontSize: 16, color: MUTED }}>{m.role}</span>
              </span>
              <span style={{ fontSize: 17, color: INK, lineHeight: 1.4 }}>{m.one}</span>
            </button>
          );
        })}
      </div>

      {/* 表身 */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 0, borderTop: `2px solid ${LINE}`, flex: 1, minHeight: 0 }}>
        {ROWS.map((r, i) => (
          <div key={r.label} style={{
            display: 'grid', gridTemplateColumns: '150px repeat(3, 1fr)', gap: 8, flex: 1, minHeight: 0,
            borderBottom: i < ROWS.length - 1 ? `1.5px solid ${LINE}` : 'none',
            alignItems: 'center',
          }}>
            <div style={{ fontSize: 18, color: MUTED, paddingLeft: 2 }}>{r.label}</div>
            <div style={cellStyle(sel === 'clip')}>{r.clip}</div>
            <div style={cellStyle(sel === 'llava')}>{r.llava}</div>
            <div style={cellStyle(sel === 'flam')}>{r.flam}</div>
          </div>
        ))}
      </div>

      {/* 取舍主线 */}
      <div style={{
        border: `2px solid ${ORANGE}`, borderRadius: 14, padding: '10px 14px', background: '#fff7f2',
        display: 'flex', flexDirection: 'column', gap: 6,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 22, color: INK }}>
          <span style={{ color: ORANGE, fontWeight: 700 }}>取舍主线</span>
          <span>token 数量 ↔ 空间细节 ↔ 多图对话 —— 三者不可兼得</span>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          {[
            ['CLIP', '0 个 token 进语言侧', BLUE],
            ['LLaVA', 'token 多 · 细节全 · 装不下多图', PURPLE],
            ['Flamingo', 'token 固定 64 · 装得下多图 · 细节被压掉', GREEN],
          ].map(([n, t, c]) => (
            <div key={n as string} style={{
              flex: 1, border: `1.5px solid ${LINE}`, borderRadius: 10, padding: '6px 12px', background: '#fff',
              fontSize: 17, color: INK, lineHeight: 1.4,
            }}>
              <span style={{ color: c as string, fontWeight: 700 }}>{n}</span>
              <span style={{ color: MUTED }}>：</span>{t}
            </div>
          ))}
        </div>
        <div style={{ fontSize: 19, color: cur.color, lineHeight: 1.4 }}>
          <span style={{ color: MUTED }}>什么时候选它 —— </span>{cur.pick}
        </div>
      </div>

      <NoteLine kind="memo" size={15}>
        本页是课程内三篇工作的横向对照，不是同一实验下的比较；数值与结论均取自各自原文，未引入新的评测。
      </NoteLine>
    </div>
  );
};
