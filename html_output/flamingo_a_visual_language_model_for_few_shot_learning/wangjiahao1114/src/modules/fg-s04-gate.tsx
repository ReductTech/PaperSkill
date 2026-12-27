import React, { useState } from 'react';
import { NoteTag } from './ui-note';
import { SymbolHint } from '../components/SymbolHint';

/** 03 · 加料口：tanh 门控从 0 起步，老灶台出厂时味道完全不变。 */
const INK = '#21324a';
const MUTED = '#68778f';
const LINE = '#d7deea';
const GREEN = '#228d5c';
const BLUE = '#27446e';
const ORANGE = '#f07e47';
const RED = '#c43f52';
const WOOD = '#92400e';

const mix = (a: string, b: string, t: number) => {
  const pa = [parseInt(a.slice(1, 3), 16), parseInt(a.slice(3, 5), 16), parseInt(a.slice(5, 7), 16)];
  const pb = [parseInt(b.slice(1, 3), 16), parseInt(b.slice(3, 5), 16), parseInt(b.slice(5, 7), 16)];
  const p = pa.map((v, i) => Math.round(v + (pb[i] - v) * t));
  return `rgb(${p[0]},${p[1]},${p[2]})`;
};

export const FgGate: React.FC<{ chapterId: string; moduleId: string }> = () => {
  const [alpha, setAlpha] = useState(0);
  const [noGate, setNoGate] = useState(false);
  const w = noGate ? 1 : Math.tanh(alpha);
  const keep = noGate ? 0.35 : 1 - w;
  const bowl = mix('#cfe0ea', '#f4b183', w);

  return (
    <div style={{ display: 'flex', gap: 26, height: '100%', boxSizing: 'border-box' }}>
      {/* 旋钮与出品 */}
      <div style={{ flex: '0 0 556px', display: 'flex', flexDirection: 'column', gap: 12 }}>
        <svg viewBox="0 0 556 420" preserveAspectRatio="xMidYMid meet"
          style={{ width: '100%', flex: 1, minHeight: 0, display: 'block' }} role="img"
          aria-label="加料旋钮开度决定视觉信息混入多少">
          <rect x={0} y={0} width={556} height={420} rx={14} fill="#fbfcfe" stroke={LINE} strokeWidth={2} />

          {/* 旋钮 */}
          <circle cx={116} cy={150} r={74} fill="#eef3fb" stroke={noGate ? RED : BLUE} strokeWidth={3} />
          <g transform={`rotate(${-120 + w * 240} 116 150)`}>
            <line x1={116} y1={150} x2={116} y2={82} stroke={noGate ? RED : BLUE} strokeWidth={6} strokeLinecap="round" />
          </g>
          <circle cx={116} cy={150} r={8} fill={noGate ? RED : BLUE} />
          <text x={116} y={252} fontSize={21} fill={noGate ? RED : BLUE} textAnchor="middle">
            {noGate ? '没有旋钮' : `tanh(α) = ${w.toFixed(2)}`}
          </text>
          <text x={116} y={280} fontSize={19} fill={MUTED} textAnchor="middle">
            {noGate ? '新层直接相加' : 'α 初始化为 0'}
          </text>

          {/* 灶台出菜 */}
          <ellipse cx={408} cy={186} rx={116} ry={54} fill="#fff" stroke={WOOD} strokeWidth={3} />
          <ellipse cx={408} cy={186} rx={94} ry={40} fill={bowl} />
          <text x={408} y={193} fontSize={20} fill={INK} textAnchor="middle">
            {w < 0.12 ? '原味' : w < 0.7 ? '半混合' : '明显走味'}
          </text>
          <text x={408} y={268} fontSize={19} fill={MUTED} textAnchor="middle">这一口的组成</text>

          {/* 组成条 */}
          <rect x={250} y={294} width={286} height={22} rx={11} fill="#e7eef6" />
          <rect x={250} y={294} width={286 * w} height={22} rx={11} fill={ORANGE} />
          <text x={250} y={346} fontSize={18} fill={BLUE}>原味 {(100 - w * 100).toFixed(0)}%</text>
          <text x={536} y={346} fontSize={18} fill={ORANGE} textAnchor="end">加料 {(w * 100).toFixed(0)}%</text>

          <text x={22} y={390} fontSize={19} fill={MUTED}>
            {noGate ? '初始就不再是原味：一开火就走样，训练也更容易发散。' : 'α 从 0 起步时加料比例为 0，出品与老灶台完全一致。'}
          </text>
        </svg>

        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <span style={{ fontSize: 21, color: MUTED, flex: '0 0 88px' }}>α 开度</span>
          <input type="range" min={0} max={1} step={0.01} value={alpha} disabled={noGate}
            onChange={(e) => setAlpha(Number(e.target.value))}
            style={{ flex: 1, accentColor: ORANGE, height: 28 }} aria-label="门控开度 α" />
          <span style={{ fontSize: 22, color: INK, width: 62, fontVariantNumeric: 'tabular-nums' }}>{alpha.toFixed(2)}</span>
        </div>
        <button onClick={() => setNoGate((v) => !v)} aria-pressed={noGate}
          style={{
            cursor: 'pointer', padding: '10px 16px', borderRadius: 10, fontSize: 21, textAlign: 'left',
            border: `2px solid ${noGate ? RED : LINE}`, background: noGate ? '#fdf3f4' : '#fff',
            color: noGate ? RED : INK,
          }}>
          {noGate ? '✓ 已去掉 tanh 门控（对照）' : '对照：去掉 tanh 门控，直接相加'}
        </button>
      </div>

      {/* 公式与解释 */}
      <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div style={{ border: `2px solid ${LINE}`, borderRadius: 12, padding: '14px 18px', background: '#fff' }}>
          <div style={{ fontSize: 21, color: MUTED, marginBottom: 10 }}>每插一层，只做两件事</div>
          <div style={{ fontSize: 26, color: INK, lineHeight: 1.8, whiteSpace: 'nowrap' }}>
            y ← y + tanh(<SymbolHint meaning="交叉注意力的门控标量，初值 0，可学习">α_xattn</SymbolHint>) ·
            attn(q=<SymbolHint meaning="语言这一侧的当前表示，作为查询">y</SymbolHint>,
            kv=<SymbolHint meaning="64 碟视觉特征，作为键与值">x</SymbolHint>)
          </div>
          <div style={{ fontSize: 26, color: INK, lineHeight: 1.8, whiteSpace: 'nowrap' }}>
            y ← y + tanh(<SymbolHint meaning="前馈层（dense）的门控标量，同样初值 0">α_dense</SymbolHint>) ·
            ffw(<SymbolHint meaning="同一个语言表示，过一层前馈">y</SymbolHint>)
          </div>
        </div>

        <div style={{ display: 'flex', gap: 12, flex: 1, minHeight: 0 }}>
          <div style={{
            flex: 1, border: `2px dashed ${LINE}`, borderRadius: 12, padding: '14px 18px', background: '#fbfcfe',
            display: 'flex', flexDirection: 'column', justifyContent: 'center',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 19, color: MUTED }}>与老灶台的一致度<NoteTag kind="demo" /></div>
            <div style={{ fontSize: 52, color: noGate ? RED : GREEN, fontWeight: 700, lineHeight: 1.3 }}>
              {(keep * 100).toFixed(0)}%
            </div>
            <div style={{ fontSize: 18, color: MUTED }}>按 1−tanh(α) 折算，非论文指标</div>
          </div>
          <div style={{
            flex: 1, border: `2px solid ${noGate ? RED : GREEN}`, borderRadius: 12, padding: '14px 18px',
            background: noGate ? '#fdf3f4' : '#f4fbf7', display: 'flex', flexDirection: 'column', justifyContent: 'center',
          }}>
            <div style={{ fontSize: 19, color: MUTED }}>论文实测</div>
            <div style={{ fontSize: 23, color: INK, lineHeight: 1.5 }}>
              去掉门控：总评 <span style={{ color: RED, fontWeight: 700 }}>−4.2%</span>，且训练明显不稳定。
            </div>
          </div>
        </div>

        <div style={{
          flex: '0 0 96px', fontSize: 21, color: INK, lineHeight: 1.5,
          borderLeft: `4px solid ${ORANGE}`, paddingLeft: 14, display: 'flex', alignItems: 'center',
        }}>
          门控不是装饰：它让「新加的东西」出厂时音量为零。想让它工作，得先学会把旋钮拧上去。
        </div>
      </div>
    </div>
  );
};
