import React, { useState } from 'react';
import { NoteLine } from './ui-note';

/** 06 · 示范卡：给几张「这样答」的成品，老师傅照着做新菜。 */
const INK = '#21324a';
const MUTED = '#68778f';
const LINE = '#d7deea';
const GREEN = '#228d5c';
const BLUE = '#27446e';
const ORANGE = '#f07e47';
const WOOD = '#92400e';

const SHOTS = [0, 4, 32];

export const FgShots: React.FC<{ chapterId: string; moduleId: string }> = () => {
  const [k, setK] = useState(4);
  const shown = Math.min(k, 8);
  const trend = k === 0 ? 0.18 : k === 4 ? 0.68 : 0.95;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16, height: '100%', boxSizing: 'border-box' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <span style={{ fontSize: 22, color: MUTED }}>给几道示范</span>
        {SHOTS.map((s) => (
          <button key={s} onClick={() => setK(s)} aria-pressed={k === s}
            style={{
              cursor: 'pointer', padding: '8px 22px', borderRadius: 10, fontSize: 24,
              border: `2px solid ${k === s ? BLUE : LINE}`, background: k === s ? '#eef3fb' : '#fff',
              color: k === s ? BLUE : INK, fontWeight: k === s ? 700 : 500,
            }}>{s} 组</button>
        ))}
        <span style={{ fontSize: 20, color: MUTED, marginLeft: 8 }}>不改任何权重，只往提示里塞例子</span>
      </div>

      <svg viewBox="0 0 1400 300" style={{ width: '100%', height: 300, display: 'block' }} role="img"
        aria-label="few-shot 提示由若干示范卡与一张待答卡拼成">
        <rect x={0} y={0} width={1400} height={300} rx={14} fill="#fbfcfe" stroke={LINE} strokeWidth={2} />

        {/* 示范卡 */}
        {Array.from({ length: shown }, (_, i) => {
          const x = 28 + i * 122;
          return (
            <g key={i}>
              <rect x={x} y={44} width={108} height={150} rx={9} fill="#fff" stroke={WOOD} strokeWidth={2} />
              <rect x={x + 12} y={58} width={84} height={54} rx={5} fill="#cfe0ea" />
              <circle cx={x + 34} cy={78} r={8} fill="#f4d3b8" />
              <rect x={x + 12} y={124} width={84} height={7} rx={3.5} fill="#dbe5ef" />
              <rect x={x + 12} y={138} width={62} height={7} rx={3.5} fill="#dbe5ef" />
              <rect x={x + 12} y={156} width={74} height={18} rx={4} fill="#eef8f2" stroke={GREEN} strokeWidth={1.6} />
              <text x={x + 49} y={169} fontSize={13} fill={GREEN} textAnchor="middle">答案</text>
              <text x={x + 54} y={216} fontSize={17} fill={MUTED} textAnchor="middle">例 {i + 1}</text>
            </g>
          );
        })}

        {k === 0 && (
          <text x={28} y={130} fontSize={22} fill={MUTED}>没有示范：只给问题，模型靠猜</text>
        )}

        {k > 8 && (
          <g>
            <rect x={28 + 8 * 122} y={44} width={132} height={150} rx={9} fill="#f2f6fb" stroke={LINE} strokeWidth={2} strokeDasharray="7 5" />
            <text x={28 + 8 * 122 + 66} y={112} fontSize={24} fill={BLUE} textAnchor="middle">×{k - 8}</text>
            <text x={28 + 8 * 122 + 66} y={142} fontSize={17} fill={MUTED} textAnchor="middle">同样格式</text>
          </g>
        )}

        {/* 待答 */}
        <rect x={1196} y={44} width={176} height={150} rx={9} fill="#fff" stroke={BLUE} strokeWidth={3} />
        <rect x={1210} y={58} width={148} height={54} rx={5} fill="#cfe0ea" />
        <circle cx={1252} cy={84} r={9} fill="#f4d3b8" />
        <rect x={1210} y={126} width={148} height={7} rx={3.5} fill="#dbe5ef" />
        <rect x={1210} y={146} width={96} height={7} rx={3.5} fill="#dbe5ef" />
        <text x={1284} y={180} fontSize={17} fill={BLUE} textAnchor="middle">待答</text>

        <text x={28} y={252} fontSize={20} fill={INK}>
          {k === 0 ? '零样本：连格式都要自己猜' : `先摆 ${k} 组「图 + 问 + 答」，再摆一张待答的图——模型接着往下写答案。`}
        </text>
        <text x={28} y={282} fontSize={19} fill={MUTED}>
          格式与标点都照示范来；推理时只做前向计算，不反传、不改权重。
        </text>
      </svg>

      <div style={{ display: 'flex', gap: 16, flex: 1, minHeight: 0 }}>
        <div style={{ flex: '0 0 470px', border: `2px solid ${LINE}`, borderRadius: 12, padding: '14px 18px', background: '#fff', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
          <div style={{ fontSize: 19, color: MUTED }}>聚合表现（趋势）</div>
          <div style={{ marginTop: 8, height: 22, borderRadius: 11, background: '#eef2f8' }}>
            <div style={{ width: `${trend * 100}%`, height: 22, borderRadius: 11, background: GREEN, transition: 'width .25s' }} />
          </div>
          <div style={{ fontSize: 19, color: INK, marginTop: 8, lineHeight: 1.45 }}>
            {k === 0 ? '零样本就能做，但明显低于给例子。' : k === 4 ? '4 组示范已经跨过「能照着做」的门槛。' : '32 组仍在涨，增幅变缓。'}
          </div>
          <div style={{ fontSize: 17, color: MUTED, marginTop: 6 }}>趋势取自 Figure 2 右：聚合分随示例数单调上升，此处未标具体数值。</div>
        </div>
        <div style={{ flex: 1, border: `2px solid ${BLUE}`, borderRadius: 12, padding: '14px 18px', background: '#eef3fb', display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 10 }}>
          <div style={{ fontSize: 22, color: INK, lineHeight: 1.5 }}>
            32 组示范下，<span style={{ color: BLUE, fontWeight: 700 }}>6 / 16</span> 个任务超过在成千上万条标注上微调的 SOTA，
            任务专用数据少约 <span style={{ color: BLUE, fontWeight: 700 }}>1000 倍</span>。
          </div>
          <NoteLine kind="clash" size={16}>
            Table 1 图注写作 seven，摘要与 §3.1 正文两处均为 6；此处取正文的 6。
          </NoteLine>
        </div>
        <div style={{ flex: 1, border: `2px dashed ${ORANGE}`, borderRadius: 12, padding: '14px 18px', background: '#fff7f2', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
          <div style={{ fontSize: 19, color: MUTED }}>代价</div>
          <div style={{ fontSize: 21, color: INK, lineHeight: 1.45 }}>
            示例越多提示越长，推理越贵；且结果对示例的顺序与写法敏感。
          </div>
        </div>
      </div>
    </div>
  );
};
