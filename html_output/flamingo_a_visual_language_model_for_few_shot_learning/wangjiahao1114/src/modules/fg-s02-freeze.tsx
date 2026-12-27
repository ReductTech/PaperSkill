import React, { useState } from 'react';

/** 01 · 为什么必须「老灶台不动」：冻结 / 微调 / 从零重训，三档的量级差距。 */
const INK = '#21324a';
const MUTED = '#68778f';
const LINE = '#d7deea';
const GREEN = '#228d5c';
const RED = '#c43f52';
const ORANGE = '#f07e47';
const WOOD = '#92400e';

type Mode = 'freeze' | 'tune' | 'scratch';

const MODES: { k: Mode; label: string; sub: string; score: number; color: string; what: string; why: string }[] = [
  {
    k: 'freeze', label: '冻结灶台，只训外设', sub: '本文做法', score: 70.7, color: GREEN,
    what: '老灶台的火候、菜谱一个字不动，只训练外挂的备菜台与加料口。',
    why: '预训练学到的语言能力被完整保住；新能力全部来自新增的小模块。',
  },
  {
    k: 'tune', label: '连灶台一起微调', sub: '−8.0', score: 62.7, color: ORANGE,
    what: '外设照训，同时放开老灶台本身的参数。',
    why: '新任务的数据量远小于预训练语料，灶台会逐步忘掉原来的手艺——论文称之为灾难性遗忘。',
  },
  {
    k: 'scratch', label: '拆了重造', sub: '−12.9', score: 57.8, color: RED,
    what: '丢掉预训练权重，整机从随机构造开始练。',
    why: '没有现成的手艺可继承，同样的数据量下全面落后。',
  },
];

export const FgFreeze: React.FC<{ chapterId: string; moduleId: string }> = () => {
  const [mode, setMode] = useState<Mode>('freeze');
  const cur = MODES.find((m) => m.k === mode)!;
  const worn = mode === 'freeze' ? 0 : mode === 'tune' ? 0.55 : 1;

  return (
    <div style={{ display: 'flex', gap: 28, height: '100%', boxSizing: 'border-box' }}>
      <div style={{ flex: '0 0 448px', display: 'flex', flexDirection: 'column', gap: 12 }}>
        {MODES.map((m) => {
          const on = m.k === mode;
          return (
            <button key={m.k} onClick={() => setMode(m.k)} aria-pressed={on}
              style={{
                textAlign: 'left', cursor: 'pointer', padding: '16px 18px', borderRadius: 14,
                border: `2px solid ${on ? m.color : LINE}`, background: on ? '#fff' : '#fbfcfe',
                display: 'flex', alignItems: 'center', gap: 14,
              }}>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 26, color: INK, fontWeight: 700 }}>{m.label}</div>
                <div style={{ fontSize: 19, color: MUTED, marginTop: 2 }}>{m.sub}</div>
              </div>
              <div style={{ fontSize: 34, color: m.color, fontWeight: 700, fontVariantNumeric: 'tabular-nums' }}>
                {m.score.toFixed(1)}
              </div>
            </button>
          );
        })}
        <div style={{ fontSize: 19, color: MUTED, lineHeight: 1.5, marginTop: 4 }}>
          分数是论文 Table 3 的总评：五项基准各自除以 SotA 后取平均，满量程 100。下表同源。
        </div>
      </div>

      <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 14 }}>
        <svg viewBox="0 0 940 300" preserveAspectRatio="xMidYMid meet" style={{ width: '100%', flex: 1, minHeight: 0, display: 'block' }} role="img"
          aria-label="灶台与菜谱的完整度随改造深度变化">
          <rect x={0} y={0} width={940} height={300} rx={14} fill="#fbfcfe" stroke={LINE} strokeWidth={2} />

          {/* 灶台 */}
          <rect x={54} y={62} width={228} height={176} rx={12} fill="#f7efe4" stroke={WOOD} strokeWidth={2.5}
            strokeDasharray={mode === 'scratch' ? '8 6' : '0'} />
          <circle cx={118} cy={132} r={30} fill="#fff" stroke={WOOD} strokeWidth={2.5} />
          <circle cx={118} cy={132} r={13} fill={mode === 'scratch' ? '#eeeae3' : '#f9d3b6'} stroke={WOOD} strokeWidth={2} />
          <circle cx={210} cy={132} r={30} fill="#fff" stroke={WOOD} strokeWidth={2.5} />
          <circle cx={210} cy={132} r={13} fill={mode === 'scratch' ? '#eeeae3' : '#f9d3b6'} stroke={WOOD} strokeWidth={2} />
          {mode !== 'scratch' && (
            <>
              <path d="M118 104 q9 12 0 18 q-9 -6 0 -18 z" fill={ORANGE} />
              <path d="M210 104 q9 12 0 18 q-9 -6 0 -18 z" fill={ORANGE} />
            </>
          )}
          <text x={168} y={214} fontSize={20} fill={mode === 'scratch' ? RED : WOOD} textAnchor="middle">
            {mode === 'freeze' ? '老灶台：原样' : mode === 'tune' ? '老灶台：被改动' : '老灶台：重建'}
          </text>

          {/* 菜谱卡 */}
          {[0, 1, 2].map((i) => {
            const op = 1 - worn * (0.5 + i * 0.18);
            return (
              <g key={i} opacity={Math.max(0.12, op)}>
                <rect x={356 + i * 190} y={78} width={150} height={92} rx={8} fill="#fff" stroke={LINE} strokeWidth={2} />
                <line x1={372 + i * 190} y1={104} x2={484 + i * 190} y2={104} stroke={MUTED} strokeWidth={2.5} />
                <line x1={372 + i * 190} y1={124} x2={468 + i * 190} y2={124} stroke={MUTED} strokeWidth={2.5} />
                <line x1={372 + i * 190} y1={144} x2={478 + i * 190} y2={144} stroke={MUTED} strokeWidth={2.5} />
              </g>
            );
          })}
          <text x={600} y={204} fontSize={20} fill={MUTED} textAnchor="middle">预训练留下的手感</text>
          <text x={600} y={236} fontSize={22} fill={cur.color} textAnchor="middle" fontWeight={700}>
            {mode === 'freeze' ? '完整保留' : mode === 'tune' ? '部分褪色' : '基本清空'}
          </text>

          {/* 分数条 */}
          <text x={54} y={270} fontSize={18} fill={MUTED}>总评</text>
          <rect x={190} y={254} width={640} height={18} rx={9} fill="#eef2f8" />
          <rect x={190} y={254} width={(640 * cur.score) / 100} height={18} rx={9} fill={cur.color} />
          <text x={844} y={270} fontSize={20} fill={cur.color} fontWeight={700}>{cur.score.toFixed(1)}</text>
        </svg>

        <div style={{ display: 'flex', gap: 16, flex: '0 0 170px' }}>
          <div style={{ flex: 1, border: `2px solid ${cur.color}`, borderRadius: 12, padding: '14px 18px', background: '#fff', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
            <div style={{ fontSize: 19, color: MUTED, marginBottom: 4 }}>这一步在做什么</div>
            <div style={{ fontSize: 23, color: INK, lineHeight: 1.45 }}>{cur.what}</div>
          </div>
          <div style={{ flex: 1, border: `2px dashed ${LINE}`, borderRadius: 12, padding: '14px 18px', background: '#fbfcfe', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
            <div style={{ fontSize: 19, color: MUTED, marginBottom: 4 }}>为什么会这样</div>
            <div style={{ fontSize: 22, color: INK, lineHeight: 1.45 }}>{cur.why}</div>
          </div>
        </div>
      </div>
    </div>
  );
};
