import React, { useState } from 'react';

/** 02 · 一座桥：图像特征经线性投影变成词嵌入空间里的 token，再拼进同一条序列。 */
const INK = '#21324a';
const MUTED = '#68778f';
const LINE = '#d7deea';
const BLUE = '#27446e';
const GREEN = '#228d5c';
const RED = '#c43f52';
const ORANGE = '#f07e47';

export const V2Bridge: React.FC<{ chapterId: string; moduleId: string }> = () => {
  const [on, setOn] = useState(true);
  const tokenColor = on ? GREEN : '#9aa7b8';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10, height: '100%', boxSizing: 'border-box' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
        <button onClick={() => setOn(true)} aria-pressed={on}
          style={{
            fontSize: 23, padding: '7px 20px', borderRadius: 10, cursor: 'pointer',
            border: `2px solid ${on ? GREEN : LINE}`, background: on ? '#e9f6ef' : '#fff',
            color: on ? GREEN : INK, fontWeight: on ? 700 : 500,
          }}>接上投影</button>
        <button onClick={() => setOn(false)} aria-pressed={!on}
          style={{
            fontSize: 23, padding: '7px 20px', borderRadius: 10, cursor: 'pointer',
            border: `2px solid ${!on ? RED : LINE}`, background: !on ? '#fdeef0' : '#fff',
            color: !on ? RED : INK, fontWeight: !on ? 700 : 500,
          }}>拆掉投影</button>
        <span style={{ fontSize: 22, color: MUTED }}>同一张照片、同一句提问，只改中间那一层</span>
      </div>

      <svg viewBox="0 0 1432 486" style={{ width: '100%', height: 486, display: 'block' }} role="img"
        aria-label="图像经视觉编码器与线性投影变成视觉 token，再与问题拼接">
        <rect x={0} y={0} width={1432} height={486} rx={14} fill="#fbfcfe" stroke={LINE} strokeWidth={1.5} />

        {/* 照片 */}
        <rect x={22} y={54} width={150} height={112} rx={10} fill="#eef2f8" stroke={LINE} strokeWidth={2} />
        <rect x={34} y={68} width={126} height={66} rx={6} fill="#cfe0ea" />
        <rect x={34} y={138} width={126} height={20} rx={4} fill="#9fc3a8" />
        <text x={97} y={192} fontSize={17} fill={MUTED} textAnchor="middle">X_v 图像</text>

        {/* 视觉编码器 */}
        <path d="M182 110 L212 110" stroke={MUTED} strokeWidth={2} />
        <rect x={212} y={70} width={168} height={80} rx={10} fill="#fff4ec" stroke={ORANGE} strokeWidth={2.5} />
        <text x={296} y={104} fontSize={20} fill="#92400e" textAnchor="middle" fontWeight={700}>视觉编码器</text>
        <text x={296} y={130} fontSize={16} fill={MUTED} textAnchor="middle">CLIP ViT-L/14（冻结）</text>

        {/* Z_v */}
        <path d="M380 110 L410 110" stroke={MUTED} strokeWidth={2} />
        <rect x={410} y={86} width={78} height={48} rx={8} fill="#fdeee2" stroke={ORANGE} strokeWidth={2} />
        <text x={449} y={116} fontSize={18} fill="#92400e" textAnchor="middle">Z_v</text>

        {/* W */}
        <path d="M488 110 L516 110" stroke={MUTED} strokeWidth={2} />
        <rect x={516} y={70} width={150} height={80} rx={10}
          fill={on ? '#e9f6ef' : '#f4f5f7'} stroke={on ? GREEN : '#9aa7b8'} strokeWidth={2.5}
          strokeDasharray={on ? '0' : '7 5'} />
        <text x={591} y={104} fontSize={20} fill={on ? GREEN : MUTED} textAnchor="middle" fontWeight={700}>投影 W</text>
        <text x={591} y={130} fontSize={16} fill={MUTED} textAnchor="middle">{on ? '可训练' : '缺失'}</text>

        {/* H_v token 串 */}
        <path d="M666 110 L700 110" stroke={on ? MUTED : '#c9d2de'} strokeWidth={2} strokeDasharray={on ? '0' : '6 5'} />
        {[0, 1, 2, 3, 4].map((i) => (
          <rect key={i} x={700 + i * 34} y={84} width={26} height={26} rx={5}
            fill={on ? '#e9f6ef' : '#eef1f5'} stroke={tokenColor} strokeWidth={2} opacity={on ? 1 : 0.7} />
        ))}
        <text x={700} y={132} fontSize={16} fill={on ? GREEN : RED}>
          {on ? 'H_v：视觉 token' : '维度不一致，拼不进去'}
        </text>

        {/* 序列 */}
        <rect x={900} y={56} width={500} height={128} rx={12} fill="#eef3fb" stroke={BLUE} strokeWidth={2} />
        <text x={916} y={80} fontSize={16} fill={BLUE}>语言模型的输入序列</text>
        {/* 问题 token */}
        {[0, 1, 2].map((i) => (
          <rect key={`q${i}`} x={916 + i * 32} y={94} width={24} height={24} rx={5} fill="#dfe8f6" stroke={BLUE} strokeWidth={2} />
        ))}
        <text x={916} y={140} fontSize={15} fill={MUTED}>问题 X_q</text>
        {on ? (
          <>
            {[0, 1, 2].map((i) => (
              <rect key={`v${i}`} x={1040 + i * 32} y={94} width={24} height={24} rx={5} fill="#e9f6ef" stroke={GREEN} strokeWidth={2} />
            ))}
            <text x={1040} y={140} fontSize={15} fill={GREEN}>视觉 H_v（5 个示意）</text>
            <text x={1180} y={110} fontSize={15} fill={MUTED}>… → 回答 X_a</text>
          </>
        ) : (
          <>
            <rect x={1040} y={94} width={120} height={24} rx={6} fill="none" stroke={RED} strokeWidth={2} strokeDasharray="7 5" />
            <text x={1100} y={112} fontSize={15} fill={RED} textAnchor="middle">空位</text>
            <text x={1180} y={110} fontSize={15} fill={RED}>模型看不到图</text>
          </>
        )}

        {/* 底部：论文原图小对照 */}
        <g opacity={0.95}>
          <image href="./images/fig1.png" x={32} y={252} width={330} height={112} preserveAspectRatio="xMidYMid meet" />
          <text x={32} y={392} fontSize={15} fill={MUTED}>论文 Figure 1（p.4）：同一套结构，投影在中间</text>
        </g>

        {/* 右侧解释 */}
        <g>
          <text x={400} y={252} fontSize={24} fill={INK} fontWeight={700}>为什么只做一次线性映射</text>
          <text x={400} y={296} fontSize={20} fill={MUTED}>维度是硬条件：投影后必须与词嵌入同宽，才拼得进一条序列；</text>
          <text x={400} y={330} fontSize={20} fill={MUTED}>权重轻，便于快速迭代数据侧实验；更强的连接方案留作后续工作。</text>
          <text x={400} y={382} fontSize={19} fill={ORANGE}>注意：语义对齐不靠这个结构保证，它是第 1 阶段用图文对训出来的。</text>
        </g>
      </svg>

      <div style={{ display: 'flex', alignItems: 'baseline', gap: 18, fontSize: 26, color: INK }}>
        <span style={{ fontWeight: 700, color: GREEN }}>H_v = W · Z_v</span>
        <span style={{ color: MUTED, fontSize: 22 }}>，其中 Z_v = g(X_v)：g 是冻结的视觉编码器，W 是唯一新增的可训练矩阵</span>
      </div>
    </div>
  );
};
