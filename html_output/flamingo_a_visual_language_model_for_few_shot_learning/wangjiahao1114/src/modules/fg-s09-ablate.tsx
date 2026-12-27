import React, { useState } from 'react';

/** 08 · 哪一步最值钱：把论文的消融逐行摊开。 */
const INK = '#21324a';
const MUTED = '#68778f';
const LINE = '#d7deea';
const GREEN = '#228d5c';
const BLUE = '#27446e';
const ORANGE = '#f07e47';
const RED = '#c43f52';
const PURPLE = '#7c3aed';

type Row = {
  k: string;
  change: string;
  delta: number | null; // 负值表示掉分；null 表示论文只给定性结论
  deltaText: string;
  color: string;
  what: string;
  read: string;
};

const ROWS: Row[] = [
  { k: 'm3w', change: '抽掉交错图文数据', delta: 17.3, deltaText: '−17.3%', color: RED,
    what: '只留图文对与视频文本，训练时看不到「图与文字交错」的长文档。',
    read: '掉幅最大的一项（70.7 → 53.4，论文写作「超过 17%」）。次之是抽掉图文对，−9.8%。few-shot 靠的就是交错格式。' },
  { k: 'gate', change: '去掉 tanh 门控', delta: 4.2, deltaText: '−4.2%', color: RED,
    what: '新加层直接相加，不再乘 tanh(α)；初始化时语言模型就被改动。',
    read: '不仅掉分，训练还会变得不稳定——门控的作用是让模型从「原样」出发。' },
  { k: 'freeze', change: '不冻结：微调语言模型', delta: 8.0, deltaText: '−8.0%', color: ORANGE,
    what: '放开预训练语言模型的参数，和新模块一起训。',
    read: '新数据远少于预训练语料，语言模型会逐步忘掉原来的能力——典型的灾难性遗忘。' },
  { k: 'scratch', change: '不冻结：从随机初始化重训', delta: 12.9, deltaText: '−12.9%', color: RED,
    what: '丢掉预训练权重，整机从零开始。',
    read: '比微调更差。可见「借用现成的手艺」比「自己重新练」划算得多。' },
  { k: 'vision', change: '把视觉编码器换成 CLIP ViT-L/14', delta: 5.8, deltaText: '−5.8%', color: ORANGE,
    what: '换用公开的、分辨率更低的视觉主干（224）。',
    read: '换成更弱的视觉主干也掉分：前端看得清不清楚，会一路传到最终答案。' },
  { k: 'freq', change: '改成每 4 层才插一层加料', delta: 1.9, deltaText: '−1.9%', color: PURPLE,
    what: '降低加料层的密度，减少可训练参数与计算量。',
    read: '只掉 1.9%，但训练快了 66%。工程上按硬件预算选密度：9B 每 4 层，80B 每 7 层。' },

];

export const FgAblate: React.FC<{ chapterId: string; moduleId: string }> = () => {
  const [sel, setSel] = useState('m3w');
  const cur = ROWS.find((r) => r.k === sel)!;
  const max = 18;
  const width = cur.delta !== null ? (cur.delta / max) * 100 : 0;

  return (
    <div style={{ display: 'flex', gap: 24, height: '100%', boxSizing: 'border-box' }}>
      <div style={{ flex: '0 0 716px', display: 'flex', flexDirection: 'column', gap: 12 }}>
        {ROWS.map((r) => {
          const on = r.k === sel;
          return (
            <button key={r.k} onClick={() => setSel(r.k)} aria-pressed={on}
              style={{
                cursor: 'pointer', textAlign: 'left', display: 'flex', alignItems: 'center', gap: 14,
                padding: '17px 16px', borderRadius: 11, background: on ? '#fff' : '#fbfcfe',
                border: `2px solid ${on ? r.color : LINE}`,
              }}>
              <span style={{ flex: 1, fontSize: 24, color: INK }}>{r.change}</span>
              <span style={{
                fontSize: 22, fontWeight: 700, color: r.color, fontVariantNumeric: 'tabular-nums',
                minWidth: 96, textAlign: 'right',
              }}>{r.deltaText}</span>
            </button>
          );
        })}
        <div style={{ fontSize: 18, color: MUTED, marginTop: 'auto' }}>
          数值取自论文 Table 3 的总评（baseline 70.7），为相对降幅；结构选型的对照见第 02 页。
        </div>
      </div>

      <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div style={{ border: `2px solid ${cur.color}`, borderRadius: 14, padding: '16px 18px', background: '#fff' }}>
          <div style={{ fontSize: 22, color: MUTED }}>{cur.change}</div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 14, marginTop: 2 }}>
            <div style={{ fontSize: 60, fontWeight: 700, color: cur.color, lineHeight: 1.3, fontVariantNumeric: 'tabular-nums' }}>
              {cur.deltaText}
            </div>
            <div style={{ fontSize: 20, color: MUTED }}>相对总评</div>
          </div>
          <div style={{ height: 14, borderRadius: 7, background: '#eef2f8', marginTop: 10 }}>
            <div style={{ width: `${width}%`, height: 14, borderRadius: 7, background: cur.color, transition: 'width .25s' }} />
          </div>
        </div>

        <div style={{ border: `2px solid ${LINE}`, borderRadius: 14, padding: '14px 18px', background: '#fbfcfe' }}>
          <div style={{ fontSize: 19, color: MUTED }}>改了什么</div>
          <div style={{ fontSize: 22, color: INK, lineHeight: 1.5 }}>{cur.what}</div>
        </div>

        <div style={{ flex: 1, border: `2px dashed ${cur.color}`, borderRadius: 14, padding: '14px 18px', background: '#fff' }}>
          <div style={{ fontSize: 19, color: MUTED }}>怎么读这一行</div>
          <div style={{ fontSize: 23, color: INK, lineHeight: 1.5 }}>{cur.read}</div>
        </div>
      </div>
    </div>
  );
};
