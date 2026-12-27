import React, { useState } from 'react';

/** 10 · 收尾：六个环节连成一条主线，三件事带走。 */
const INK = '#21324a';
const MUTED = '#68778f';
const LINE = '#d7deea';
const GREEN = '#228d5c';
const BLUE = '#27446e';
const ORANGE = '#f07e47';
const WOOD = '#92400e';

type Node = { k: string; no: string; label: string; sub: string; color: string; detail: string };

const NODES: Node[] = [
  { k: 'freeze', no: '01', label: '两端不动', sub: '眼睛与灶台都冻结', color: WOOD,
    detail: '视觉编码器与语言模型各自带着预训练知识进来，全程不参与训练。放开它们反而更差：微调 −8.0%，重训 −12.9%。' },
  { k: 'prep', no: '02', label: '压成 64 碟', sub: '备菜台定数', color: BLUE,
    detail: '无论多少格、多少帧，都只出 64 个视觉 token。后面的加料成本因此与分辨率、时长无关。' },
  { k: 'gate', no: '03', label: '按门兑入', sub: '加料口从 0 起步', color: GREEN,
    detail: '新层用 tanh(α) 兑回语言流，α 初值 0 保证出厂等价于原模型；去掉门控掉 4.2% 且训练不稳。' },
  { k: 'mask', no: '04', label: '按图分段', sub: '只看最近一张', color: BLUE,
    detail: '每个文字位置只连到它前面最近的那张图，更早的靠上下文间接携带；训练见过 5 张，推理能排 32 组。' },
  { k: 'data', no: '05', label: '按比例混料', sub: '交错 + 图文对 + 视频', color: ORANGE,
    detail: '三路梯度累加而不是轮转；抽掉交错图文掉 17.3%，是消融里最大的一项。' },
  { k: 'use', no: '06', label: '拿示例直接用', sub: '不改权重', color: '#7c3aed',
    detail: '把几组「图 + 问 + 答」排进提示，模型接着往下写。32 组示例下，6/16 个任务超过微调 SOTA。' },
];

const CARDS = [
  { t: '桥要小', big: '−8.0 / −12.9', b: '可训练部分只有中间两层，两端一点不动。放开它们反而更差。', so: '想省算力又要保能力，先想「能不能不训」。', color: GREEN },
  { t: '中间要定数', big: '64', b: '多变的输入压成固定的 64 个 token，后续成本与分辨率、时长无关。', so: '接口一旦固定，后面的成本就可控。', color: BLUE },
  { t: '数据要交错', big: '−17.3', b: 'few-shot 的本事来自图与文字交错的长文档，抽掉它降幅最大。', so: '想要「照着例子做」，就得先见过交错的例子。', color: ORANGE },
];

export const FgSummary: React.FC<{ chapterId: string; moduleId: string }> = () => {
  const [sel, setSel] = useState('prep');
  const cur = NODES.find((n) => n.k === sel)!;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14, height: '100%', boxSizing: 'border-box' }}>
      <div style={{ display: 'flex', alignItems: 'stretch', gap: 6 }}>
        {NODES.map((n, i) => {
          const on = n.k === sel;
          return (
            <React.Fragment key={n.k}>
              <button onClick={() => setSel(n.k)} aria-pressed={on}
                style={{
                  flex: 1, cursor: 'pointer', textAlign: 'left', padding: '10px 12px', borderRadius: 10,
                  border: `2px solid ${on ? n.color : LINE}`, background: on ? '#fff' : '#fbfcfe',
                  display: 'flex', flexDirection: 'column', gap: 2,
                }}>
                <span style={{ fontSize: 16, color: on ? n.color : MUTED }}>{n.no}</span>
                <span style={{ fontSize: 22, color: INK, fontWeight: 700 }}>{n.label}</span>
                <span style={{ fontSize: 16, color: MUTED }}>{n.sub}</span>
              </button>
              {i < NODES.length - 1 && (
                <div style={{ display: 'flex', alignItems: 'center', color: '#b9c3d1', fontSize: 22 }}>→</div>
              )}
            </React.Fragment>
          );
        })}
      </div>

      <div style={{
        borderLeft: `4px solid ${cur.color}`, paddingLeft: 14, minHeight: 78,
        display: 'flex', alignItems: 'center',
      }}>
        <div style={{ fontSize: 24, color: INK, lineHeight: 1.5 }}>{cur.detail}</div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 14, flex: 1, minHeight: 0 }}>
        {CARDS.map((c) => (
          <div key={c.t} style={{
            border: `2px solid ${LINE}`, borderRadius: 14, padding: '14px 16px', background: '#fff',
            display: 'flex', flexDirection: 'column', gap: 8,
          }}>
            <div style={{ fontSize: 30, color: c.color, fontWeight: 700 }}>{c.t}</div>
            <div style={{ fontSize: 40, color: c.color, fontWeight: 700, lineHeight: 1.25, fontVariantNumeric: 'tabular-nums' }}>{c.big}</div>
            <div style={{ fontSize: 21, color: INK, lineHeight: 1.5 }}>{c.b}</div>
            <div style={{ marginTop: 'auto', borderTop: `1.5px dashed ${LINE}`, paddingTop: 8, fontSize: 20, color: MUTED, lineHeight: 1.45 }}>
              {c.so}
            </div>
          </div>
        ))}
      </div>

      <div style={{ fontSize: 23, color: INK, textAlign: 'center', borderTop: `2px solid ${LINE}`, paddingTop: 10 }}>
        不改模型，改接口——压成 64 个词插进去；代价是细节，换来的是多图。
      </div>
    </div>
  );
};
