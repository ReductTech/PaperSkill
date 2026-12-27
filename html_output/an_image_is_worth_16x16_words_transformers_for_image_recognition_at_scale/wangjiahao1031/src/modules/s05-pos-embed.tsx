import React, { useState } from 'react';
import { SymbolHint } from '../components/SymbolHint';

import { FoldNote } from './ui-fold';
/**
 * 章节 2：位置信息从哪来 —— 先把 Transformer（文本）与 ViT（图像）摆在一起对照，
 * 再回答"class token 为什么也加位置嵌入"。
 * 数值取自 Table 8（ViT-B/16, ImageNet 5-shot linear）。
 */

const INK = '#21324a';
const MUTED = '#68778f';
const LINE = '#d7deea';
const BLUE = '#27446e';
const GREEN = '#228d5c';
const ORANGE = '#f07e47';
const RED = '#c43f52';

type Variant = 'none' | '1d' | '2d' | 'rel';

const VARIANTS: { k: Variant; label: string; v: number; note: string }[] = [
  { k: 'none', label: '不加位置', v: 0.61382, note: '输入退化成「一袋 patch」：同色同纹理的两块在表征上完全重合，模型不知道它在哪。' },
  { k: '1d', label: '1D 可学习', v: 0.64206, note: '按 raster 顺序编号的 (N+1)×D 表，ViT 的默认做法。' },
  { k: '2d', label: '2D 可学习', v: 0.64001, note: 'X、Y 各学 D/2 维再拼接 —— 手写了二维结构，却没有比 1D 更好。' },
  { k: 'rel', label: '相对位置', v: 0.64032, note: '只编码块与块的相对距离，同样没有超过 1D —— 原版 ViT 里相对位置没带来收益；把它做成常规做法的是后续视觉 Transformer（Swin 等的相对位置偏置）。' },
];

const ROWS: [string, string, string][] = [
  ['位置单位', '词 / subword', '一个 16×16 patch'],
  ['怎么编码', '固定正弦余弦（原论文 §3.5）', '可学习 1D 表 (N+1)×D'],
  ['序列长度', '可变，任意长句', '固定 N+1，换分辨率要插值'],
  ['结构先验', '天然 1D，编号即顺序', '2D 网格压成行优先编号'],
  ['实测代价', '—（原文无此项）', '0.61382 → 0.64206'],
];

export function S05PosEmbed() {
  const [sel, setSel] = useState<Variant>('1d');
  const cur = VARIANTS.find((v) => v.k === sel)!;
  const base = 0.60;
  const span = 0.05;
  const widthOf = (v: number) => Math.max(6, ((v - base) / span) * 290);

  return (
    <div style={{ position: 'relative', display: 'flex', flexDirection: 'column', gap: 10, height: '100%', boxSizing: 'border-box', paddingBottom: 56 }}>
      <div style={{ display: 'flex', gap: 24, flex: 1, minHeight: 0 }}>
        {/* 左：Transformer vs ViT */}
        <div style={{ flex: '0 0 792px', display: 'flex', flexDirection: 'column', gap: 6 }}>
          <div style={{ fontSize: 26, fontWeight: 700, color: INK }}>同一个「加位置」，在两个模态里不是一件事</div>
          <table style={{ borderCollapse: 'collapse', fontSize: 20, width: '100%' }}>
            <thead>
              <tr>
                <th style={{ textAlign: 'left', padding: '4px 8px', width: 92 }} />
                <th style={{ textAlign: 'left', padding: '4px 8px', color: BLUE, fontWeight: 700 }}>原始 Transformer（文本）</th>
                <th style={{ textAlign: 'left', padding: '4px 8px', color: ORANGE, fontWeight: 700 }}>ViT（图像）</th>
              </tr>
            </thead>
            <tbody>
              {ROWS.map(([k, a, b]) => (
                <tr key={k} style={{ borderTop: `1.5px solid ${LINE}` }}>
                  <td style={{ padding: '6px 8px', color: MUTED, whiteSpace: 'nowrap' }}>{k}</td>
                  <td style={{ padding: '6px 8px', color: INK, lineHeight: 1.3 }}>{a}</td>
                  <td style={{ padding: '6px 8px', color: INK, lineHeight: 1.3 }}>{b}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div style={{ fontSize: 19, color: MUTED, lineHeight: 1.42 }}>
            差别不在公式，而在<span style={{ color: INK }}>位置的含义</span>：文本的位置是顺序，图像的位置是二维坐标；
            ViT 把它压成一条 1D 编号，二维结构只能靠块自己学。
          </div>
        </div>

        {/* 右：四种方案的实测 */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 8, minWidth: 0 }}>
          <div style={{ fontSize: 26, fontWeight: 700, color: INK }}>四种编码，实测差多少</div>
          <div style={{ display: 'flex', gap: 7 }}>
            {VARIANTS.map((v) => {
              const on = v.k === sel;
              return (
                <button key={v.k} onClick={() => setSel(v.k)} aria-pressed={on}
                  style={{
                    fontSize: 19, padding: '5px 11px', borderRadius: 8, cursor: 'pointer',
                    border: `2px solid ${on ? BLUE : LINE}`, background: on ? '#eef3fb' : '#fff',
                    color: on ? BLUE : INK, fontWeight: on ? 700 : 500, whiteSpace: 'nowrap',
                  }}>
                  {v.label}
                </button>
              );
            })}
          </div>

          <svg viewBox="0 0 620 212" style={{ width: '100%', maxWidth: 620, height: 212, display: 'block' }}
            role="img" aria-label="Table 8 四种位置编码的 ImageNet 5-shot linear 精度">
            <rect x="0" y="0" width="620" height="212" fill="#fbfcfe" rx="10" />
            {VARIANTS.map((v, i) => {
              const y = 14 + i * 44;
              const on = v.k === sel;
              return (
                <g key={v.k} onClick={() => setSel(v.k)} style={{ cursor: 'pointer' }}>
                  <text x={10} y={y + 22} fontSize="18" fill={on ? INK : MUTED} fontWeight={on ? 700 : 400}>{v.label}</text>
                  <rect x={120} y={y + 6} width={290} height={24} rx="4" fill="#eef2f8" />
                  <rect x={120} y={y + 6} width={widthOf(v.v)} height={24} rx="4"
                    fill={v.k === 'none' ? RED : on ? BLUE : '#9db4d4'} />
                  <text x={420} y={y + 24} fontSize="18" fill={on ? BLUE : MUTED} fontWeight={on ? 700 : 500}>
                    {v.v.toFixed(5)}
                  </text>
                </g>
              );
            })}
            <line x1={120} y1={186} x2={410} y2={186} stroke={LINE} strokeWidth="2" />
            <text x={120} y={206} fontSize="15" fill={MUTED}>0.60</text>
            <text x={392} y={206} fontSize="15" fill={MUTED}>0.65</text>
            <text x={452} y={206} fontSize="15" fill={MUTED}>ImageNet 5-shot linear</text>
          </svg>

          <div style={{ fontSize: 20, color: INK, lineHeight: 1.42 }}>
            <span style={{ color: cur.k === 'none' ? RED : GREEN, fontWeight: 700 }}>{cur.label}：</span>{cur.note}
          </div>
          <div style={{ marginTop: 'auto', fontSize: 18, color: MUTED, lineHeight: 1.4 }}>
            Table 8，ViT-B/16。作者因此选 1D：二维版没更好，因为位置嵌入自己已学出行列结构（Figure 7 中图）。
          </div>
        </div>
      </div>

      {/* 下：class token 的位置嵌入 */}
      <div style={{
        border: `2px solid ${ORANGE}`, borderRadius: 12, padding: '8px 16px',
        background: 'rgba(240,126,71,0.05)', display: 'flex', gap: 18, alignItems: 'flex-start',
      }}>
        <div style={{ flex: '0 0 auto', fontSize: 21, fontWeight: 700, color: '#92400e', lineHeight: 1.3, width: 168 }}>
          主持人也要<br />一个座位号吗？
        </div>
        <div style={{ flex: 1, fontSize: 19, color: INK, lineHeight: 1.42 }}>
          一张长桌，<span style={{ color: INK }}>每把椅子都有号</span>。Eq.1 里 <SymbolHint meaning="E_pos：位置嵌入表，比 patch 多一行。">E_pos</SymbolHint> 是
          <span style={{ fontWeight: 700 }}> (N+1)×D</span>：patch 各占一行，<span style={{ color: '#92400e' }}>第 0 行是主持人的座位号</span>，
          一起加在整段序列上。它给的不是空间坐标（主持人不在画面里），而是
          <span style={{ fontWeight: 700 }}>「第 0 位」的固定身份偏置</span>。
        </div>
        <div style={{ flex: '0 0 300px', fontSize: 18, color: MUTED, lineHeight: 1.4, borderLeft: `2px dashed ${LINE}`, paddingLeft: 14 }}>
          边界：论文没做「只给 patch 加」的消融，这是对设计的解读。旁证：换分辨率要按坐标重采样位置表，
          class 那行没有坐标，实现上原样保留。
        </div>
      </div>

      <FoldNote
        label="实验约束与陷阱"
        items={[
          "自注意力对输入顺序是置换等变的（permutation equivariant）：不加位置信息时，顺序在数学上完全不可见。",
          "Table 8 数值：无位置 0.61382 / 1D 0.64206 / 2D 0.64001 / 相对 0.64032，均为 ImageNet 5-shot linear。相对位置在这里没有收益，相对位置的普及（Swin 等）属于后续工作。",
          "「加在哪一层」影响很小：1D 加在每层 0.64292、加在共享位置 0.63964，与默认 0.64206 同量级。",
          "ViT 用可学习表，原始 Transformer 用固定正弦；附录 D.4 没有做「固定正弦 vs 可学习」的对照。",
        ]}
      />
    </div>
  );
}
