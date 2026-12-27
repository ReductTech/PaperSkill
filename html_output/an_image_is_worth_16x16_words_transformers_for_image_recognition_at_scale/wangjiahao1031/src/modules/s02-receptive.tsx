import React, { useState } from 'react';
import { SymbolHint } from '../components/SymbolHint';

import { FoldNote } from './ui-fold';
/**
 * 章节 1：卷积把"只看邻域"写进每一层，要覆盖整张 14×14 的墙就得堆很多层；
 * 自注意力在一层内就能让每一格看到全场。
 * 计算为示意：3×3 stride-1 卷积每层把感受野扩大 2 格，r = 2L + 1。
 */

const N = 14;
const S = 36;
const INK = '#21324a';
const MUTED = '#68778f';
const LINE = '#d7deea';
const BLUE = '#27446e';
const GREEN = '#228d5c';
const RED = '#c43f52';
const ORANGE = '#f07e47';
const SOFT = '#eef3fb';

export function S02Receptive() {
  const [layers, setLayers] = useState(3);
  const [focus, setFocus] = useState({ r: 6, c: 6 });

  const radius = layers;
  const span = 2 * layers + 1;
  const ok = span >= N;

  const inView = (r: number, c: number) =>
    Math.abs(r - focus.r) <= radius && Math.abs(c - focus.c) <= radius;

  const feedback = ok
    ? `视野 ${span} 格，已经能横穿整面墙 —— 但这是第 ${layers} 层才做到的`
    : span >= 8
    ? `视野 ${span} 格，还差 ${N - span} 格才够到对面`
    : `视野 ${span} 格，对角那一格还在视野之外`;
  const color = ok ? GREEN : span >= 8 ? ORANGE : RED;

  return (
    <div style={{ position: 'relative', display: 'flex', gap: 28, height: '100%', boxSizing: 'border-box', paddingBottom: 56 }}>
      <svg
        viewBox={`0 0 ${N * S + 8} ${N * S + 8}`}
        style={{ width: N * S + 8, height: N * S + 8, flex: '0 0 auto', display: 'block' }}
        role="img"
        aria-label={`14×14 网格中高亮 ${span}×${span} 的感受野`}
        tabIndex={0}
        onKeyDown={(e) => {
          const step: Record<string, [number, number]> = {
            ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1],
          };
          const d = step[e.key];
          if (!d) return;
          e.preventDefault();
          setFocus((f) => ({
            r: Math.max(0, Math.min(N - 1, f.r + d[0])),
            c: Math.max(0, Math.min(N - 1, f.c + d[1])),
          }));
        }}
      >
        <rect x={0} y={0} width={N * S + 8} height={N * S + 8} fill="#f5f8f0" rx="10" />
        {Array.from({ length: N * N }).map((_, i) => {
          const r = Math.floor(i / N);
          const c = i % N;
          const isFocus = r === focus.r && c === focus.c;
          const seen = inView(r, c);
          const sample = (r + c) % 5 === 0;
          return (
            <g key={i}>
              <rect
                x={4 + c * S}
                y={4 + r * S}
                width={S - 2}
                height={S - 2}
                rx="3"
                fill={isFocus ? '#fff2e8' : seen ? '#dbe6f6' : SOFT}
                stroke={isFocus ? ORANGE : seen ? BLUE : LINE}
                strokeWidth={isFocus ? 3 : 1}
                style={{ cursor: 'pointer' }}
                onClick={() => setFocus({ r, c })}
              />
              {sample && !isFocus ? (
                <circle cx={4 + c * S + S / 2} cy={4 + r * S + S / 2} r="4" fill={seen ? BLUE : '#b8c4d6'} />
              ) : null}
            </g>
          );
        })}
        <text x={6} y={N * S + 0} fontSize="15" fill={MUTED} />
      </svg>

      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 18 }}>
        <div style={{ fontSize: 34, color: INK, fontWeight: 700, lineHeight: 1.25 }}>
          邻座传话要传 {Math.ceil((N - 1) / 2)} 轮，全场同时开口只要 1 轮
        </div>

        <div style={{ display: 'flex', alignItems: 'baseline', gap: 12 }}>
          <span style={{ fontSize: 28, color: MUTED }}>感受野</span>
          <span style={{ fontSize: 44, color: BLUE, fontWeight: 800 }}>{span}</span>
          <span style={{ fontSize: 28, color: MUTED }}>格</span>
          <span style={{ fontSize: 28, color: MUTED, marginLeft: 10 }}>
            = 2 × <SymbolHint meaning="L：卷积层数（每层 3×3、步长 1）。">L</SymbolHint> + 1
          </span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ fontSize: 28, color: MUTED }}>卷积 {layers} 层</div>
          <div style={{ display: 'flex', gap: 3 }}>
            {Array.from({ length: N }).map((_, i) => (
              <div key={i} style={{
                width: 30, height: 22, borderRadius: 4,
                background: i < span ? BLUE : '#e6ebf3',
              }} />
            ))}
            <span style={{ fontSize: 24, color: MUTED, marginLeft: 10 }}>{span}/14</span>
          </div>
          <div style={{ fontSize: 28, color: MUTED, marginTop: 6 }}>自注意力 1 层</div>
          <div style={{ display: 'flex', gap: 3 }}>
            {Array.from({ length: N }).map((_, i) => (
              <div key={i} style={{ width: 30, height: 22, borderRadius: 4, background: GREEN }} />
            ))}
            <span style={{ fontSize: 24, color: GREEN, marginLeft: 10 }}>14/14</span>
          </div>
        </div>

        <div style={{ marginTop: 'auto', display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ fontSize: 28, color, lineHeight: 1.4 }}>{feedback}</div>
          <label style={{ display: 'flex', alignItems: 'center', gap: 16, fontSize: 28, color: INK }}>
            <span>卷积层数</span>
            <input
              type="range" min={1} max={12} step={1} value={layers}
              onChange={(e) => setLayers(Number(e.target.value))}
              style={{ flex: 1, accentColor: BLUE }}
              aria-label="卷积层数"
            />
            <span style={{ width: 54, textAlign: 'right', fontWeight: 700 }}>{layers}</span>
          </label>
          <div style={{ fontSize: 22, color: MUTED }}>
            点任意一格改变观察点。示意计算：忽略下采样与空洞卷积，只比"堆层"与"一层全局"的结构差别。
          </div>
        </div>
      </div>

      <FoldNote
        label="实验约束与陷阱"
        items={[
          "CNN 把局部性与平移等变写进每一层；ViT 只有 MLP 层是局部的，注意力层是全局的。",
          "全局注意力不是免费的：自注意力成本随 token 数平方增长（O(N²)），高分辨率下这项代价才显出来。",
        ]}
      >
      </FoldNote>
    </div>
  );
}
