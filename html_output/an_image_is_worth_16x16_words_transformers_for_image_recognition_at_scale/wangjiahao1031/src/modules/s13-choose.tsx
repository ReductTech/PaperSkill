import React, { useState } from 'react';
import { FoldNote } from './ui-fold';

/**
 * 第 6 章：把论文结论整理成选型判断。四个格子对应数据量 × 算力，
 * 结论只引用已核对的数字，不新造提升量。
 */

const INK = '#21324a';
const MUTED = '#68778f';
const LINE = '#d7deea';
const GREEN = '#228d5c';
const ORANGE = '#f07e47';
const RED = '#c43f52';
const PURPLE = '#7c3aed';

type Combo = { data: 'small' | 'large'; budget: 'small' | 'large' };

const ADVICE: Record<string, { title: string; body: string; color: string; src: string }> = {
  'small-small': {
    title: '先用 ResNet',
    body: '预训练只有 ImageNet 规模时，ViT-L/16 76.53 低于 ViT-B/16 77.91：数据不够，大模型反而更差。',
    color: RED,
    src: 'Table 5（ImageNet 行）',
  },
  'small-large': {
    title: '小模型 + 强正则',
    body: '数据不够时放大模型没用：ImageNet 预训练下 ViT-L/16 只有 76.53，仍低于 ViT-B/16 的 77.91 —— 就算调了 weight decay 0.3、dropout 0.1。',
    color: ORANGE,
    src: 'Table 3 / Table 5',
  },
  'large-small': {
    title: 'hybrid 略优',
    body: '预算 100 exaFLOPs 量级：R50+ViT-B/32 拿到 84.90，纯 ViT-B/32 只有 80.73 —— 卷积前端在小预算里还能帮忙。',
    color: PURPLE,
    src: 'Table 6 / Fig 5',
  },
  'large-large': {
    title: 'ViT 最合适',
    body: 'ViT-H/14 到 88.55，预训练 2.5k TPUv3-core-days，约为 BiT-L 的 1/4、Noisy Student 的 1/5。',
    color: GREEN,
    src: 'Table 2',
  },
};

export function S13Choose() {
  const [combo, setCombo] = useState<Combo>({ data: 'large', budget: 'large' });
  const key = `${combo.data}-${combo.budget}`;
  const advice = ADVICE[key];

  const cell = (data: 'small' | 'large', budget: 'small' | 'large', label: string) => {
    const active = combo.data === data && combo.budget === budget;
    const a = ADVICE[`${data}-${budget}`];
    return (
      <button
        onClick={() => setCombo({ data, budget })}
        aria-pressed={active}
        style={{
          width: 236, height: 168, borderRadius: 12, cursor: 'pointer', textAlign: 'left',
          padding: '12px 14px',
          border: `2px solid ${active ? a.color : LINE}`,
          background: active ? '#ffffff' : '#fbfcf9',
          boxShadow: active ? '0 10px 22px rgba(33,50,74,0.12)' : 'none',
        }}
      >
        <div style={{ fontSize: 18, color: MUTED }}>{label}</div>
        <div style={{ fontSize: 23, color: a.color, fontWeight: 700, lineHeight: 1.3, marginTop: 4 }}>{a.title}</div>
        <div style={{ fontSize: 18, color: INK, marginTop: 6, lineHeight: 1.35 }}>{a.src}</div>
      </button>
    );
  };

  return (
    <div style={{ position: 'relative', display: 'flex', gap: 40, height: '100%', boxSizing: 'border-box', paddingBottom: 56 }}>
      <div style={{ flex: '0 0 auto', display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div style={{ display: 'flex', gap: 10, paddingLeft: 96 }}>
          <div style={{ width: 236, textAlign: 'center', fontSize: 22, color: MUTED }}>数据少</div>
          <div style={{ width: 236, textAlign: 'center', fontSize: 22, color: MUTED }}>数据多</div>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <div style={{
            width: 86, display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 22, color: MUTED, writingMode: 'vertical-rl', letterSpacing: 2,
          }}>算力小</div>
          {cell('small', 'small', '≤1.3M · ≤200 exaFLOPs')}
          {cell('large', 'small', '≥14M · ≤200 exaFLOPs')}
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <div style={{
            width: 86, display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 22, color: MUTED, writingMode: 'vertical-rl', letterSpacing: 2,
          }}>算力大</div>
          {cell('small', 'large', '≤1.3M · ≥1k exaFLOPs')}
          {cell('large', 'large', '≥14M · ≥1k exaFLOPs')}
        </div>

        <div style={{
          width: 578, boxSizing: 'border-box', marginTop: 2, padding: '9px 13px', borderRadius: 10,
          border: `2px dashed ${LINE}`, background: '#fbfcfe', fontSize: 18, color: MUTED, lineHeight: 1.4,
        }}>
          <span style={{ color: INK, fontWeight: 700 }}>「数据少」不等于不能上 ViT：</span>
          配强增广（CutMix / MixUp / AugReg）ViT 也能站住 —— 论文摘要的结论本就限定在
          <span style={{ color: INK }}> without strong regularization</span>；
          只是小数据上卷积的局部先验天然更占便宜。
        </div>
      </div>

      <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div style={{ fontSize: 24, color: MUTED }}>当前选择</div>
        <div style={{ fontSize: 40, color: advice.color, fontWeight: 700, lineHeight: 1.2 }}>{advice.title}</div>
        <div style={{
          fontSize: 25, color: INK, lineHeight: 1.5,
          borderLeft: `6px solid ${advice.color}`, paddingLeft: 18,
        }}>
          {advice.body}
        </div>
        <div style={{ fontSize: 21, color: MUTED }}>依据：{advice.src}</div>

        <div style={{
          marginTop: 'auto', borderTop: `2px solid ${LINE}`, paddingTop: 14,
          fontSize: 22, color: INK, lineHeight: 1.5,
        }}>
          判断顺序：先看数据够不够撑住「几乎没有先验」的模型，再看算力能否撑起大模型，最后才轮到要不要二维先验。
        </div>
      </div>

      <FoldNote
        label="实验约束与陷阱"
        width={940}
        items={[
          '选型表只覆盖图像分类；检测、分割在原文 §5 列为后续工作，未做验证。',
          '「规模压倒归纳偏置」是实验观测，不是定理：数据不足时卷积先验仍然更划算。',
          '正则参数只在 Table 3 的 ImageNet 行给出 weight decay 0.3、dropout 0.1；label smoothing 全文未给数值。',
          '自监督仅初步：ViT-B/16 79.9%，比从头高 2 个点、比监督预训练低约 4 个点（§4.6）。',
        ]}
      />
    </div>
  );
}
