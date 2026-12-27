import React, { useState } from 'react';
import { SymbolHint } from '../components/SymbolHint';

import { FoldNote } from './ui-fold';
/**
 * 章节 4：微调提高分辨率时保持 patch 边长不变，序列变长，位置嵌入表要按原图坐标做 2D 插值。
 * 颜色场是示意的位置嵌入场（sin/cos），真实位置嵌入是学出来的表。
 */

const INK = '#21324a';
const MUTED = '#68778f';
const LINE = '#d7deea';
const BLUE = '#27446e';
const GREEN = '#228d5c';
const ORANGE = '#f07e47';
const RED = '#c43f52';

const BASE = 14; // 224 / 16

function field(r: number, c: number, g: number): string {
  const a = (r / g) * Math.PI * 2;
  const b = (c / g) * Math.PI * 2;
  const red = Math.round(128 + 96 * Math.sin(a));
  const green = Math.round(128 + 96 * Math.cos(b));
  return `rgb(${red},${green},190)`;
}

function GridView({ g, size, label }: { g: number; size: number; label: string }) {
  const cell = size / g;
  return (
    <div>
      <div style={{ fontSize: 24, color: MUTED, marginBottom: 8 }}>{label}</div>
      <svg viewBox={`0 0 ${size + 4} ${size + 4}`} style={{ width: size, height: size, display: 'block' }}
        role="img" aria-label={`${g}×${g} 网格`}>
        {Array.from({ length: g * g }).map((_, i) => {
          const r = Math.floor(i / g);
          const c = i % g;
          return <rect key={i} x={c * cell + 2} y={r * cell + 2} width={cell - 0.9} height={cell - 0.9}
            fill={field(r, c, g)} stroke="rgba(255,255,255,0.85)" strokeWidth="0.7" />;
        })}
        <rect x={2} y={2} width={size} height={size} fill="none" stroke={LINE} strokeWidth="2" />
      </svg>
      <div style={{ fontSize: 22, color: MUTED, marginTop: 6 }}>{g} × {g} = {g * g} 个块</div>
    </div>
  );
}

export function S08Resolution() {
  const [res, setRes] = useState(384);
  const [keepPatch, setKeepPatch] = useState(true);

  const patch = keepPatch ? 16 : 32;
  const g = res / patch;
  const tokens = g * g;
  const baseTokens = BASE * BASE;

  const feedback = !keepPatch
    ? `块放大到 32：${res}/32 = ${g}，只有 ${tokens} 个 token —— 分辨率上去了，序列反而比 224 时更短`
    : res === 224
    ? `训练分辨率：${g}×${g}，位置嵌入 ${tokens + 1} 行，不需要插值`
    : `保持 16 块：${g}×${g}，位置嵌入从 197 行插值到 ${tokens + 1} 行`;

  return (
    <div style={{ position: 'relative', display: 'flex', gap: 36, height: '100%', boxSizing: 'border-box', paddingBottom: 56 }}>
      <div style={{ display: 'flex', gap: 24, alignItems: 'flex-start' }}>
        <GridView g={BASE} size={320} label="预训练：224 / 16" />
        <div style={{ alignSelf: 'center', paddingTop: 40, textAlign: 'center' }}>
          <div style={{ fontSize: 30, color: MUTED }}>→</div>
          <div style={{ fontSize: 20, color: MUTED, marginTop: 4 }}>2D 插值</div>
        </div>
        <GridView g={g} size={320} label={`微调：${res} / ${patch}`} />
      </div>

      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 16, minWidth: 0 }}>
        <div style={{ fontSize: 34, color: INK, fontWeight: 700, lineHeight: 1.25 }}>
          照片变大，座位号得按原图坐标重排
        </div>

        <div style={{ display: 'flex', gap: 34, alignItems: 'baseline' }}>
          <div>
            <div style={{ fontSize: 22, color: MUTED, whiteSpace: 'nowrap' }}>序列长度</div>
            <div style={{ fontSize: 44, color: BLUE, fontWeight: 800 }}>{tokens + 1}</div>
          </div>
          <div>
            <div style={{ fontSize: 22, color: MUTED, whiteSpace: 'nowrap' }}>相对 224 时</div>
            <div style={{ fontSize: 44, color: tokens >= baseTokens ? INK : RED, fontWeight: 800 }}>
              {(tokens / baseTokens).toFixed(2)}×
            </div>
          </div>
          <div style={{ fontSize: 26, color: MUTED, lineHeight: 1.4, maxWidth: 520 }}>
            位置嵌入表 <SymbolHint meaning="E_pos：形状 (N+1)×D 的可学习位置表，N 随分辨率变化。">E_pos</SymbolHint>
             {' '}原表 197 行，现在需要 {tokens + 1} 行。
          </div>
        </div>

        <div style={{ display: 'flex', gap: 12 }}>
          <button onClick={() => setKeepPatch(true)} aria-pressed={keepPatch}
            style={{
              fontSize: 24, padding: '8px 16px', borderRadius: 8, cursor: 'pointer',
              border: `2px solid ${keepPatch ? ORANGE : LINE}`, background: keepPatch ? '#fff2e8' : '#fff', color: INK,
            }}>
            patch 边长保持 16
          </button>
          <button onClick={() => setKeepPatch(false)} aria-pressed={!keepPatch}
            style={{
              fontSize: 24, padding: '8px 16px', borderRadius: 8, cursor: 'pointer',
              border: `2px solid ${!keepPatch ? ORANGE : LINE}`, background: !keepPatch ? '#fff2e8' : '#fff', color: INK,
            }}>
            放大到 32
          </button>
        </div>

        <label style={{ display: 'flex', alignItems: 'center', gap: 16, fontSize: 28, color: INK }}>
          <span style={{ width: 156, whiteSpace: 'nowrap' }}>微调分辨率</span>
          <input type="range" min={224} max={384} step={32} value={res}
            onChange={(e) => setRes(Number(e.target.value))}
            style={{ flex: 1, accentColor: BLUE }} aria-label="微调分辨率" />
          <span style={{ width: 80, textAlign: 'right', fontWeight: 700 }}>{res}</span>
        </label>

        <div style={{ fontSize: 28, color: keepPatch ? (res === 224 ? BLUE : GREEN) : RED, lineHeight: 1.4 }}>
          {feedback}
        </div>

        <div style={{ fontSize: 22, color: MUTED, marginTop: 'auto', lineHeight: 1.5 }}>
          插值按每块在原图中的位置做 2D 双线性，这是除切块之外唯一手工注入二维结构的地方；
          颜色场只是位置嵌入的示意，真实向量是学出来的。
        </div>
      </div>

      <FoldNote
        label="实验约束与陷阱"
        items={[
          "微调时 patch 边长 P 保持不变（仍是 16），只是输入分辨率变大，序列随之变长。",
          "只对 patch 的位置嵌入做 2D 双线性插值；class token 的位置向量不参与插值。",
        ]}
      >
      </FoldNote>
    </div>
  );
}
