import React, { useState } from 'react';

/** 04 · 阶段一：冻结视觉编码器与语言模型，只训练投影，让视觉 token 落进词空间。 */
const INK = '#21324a';
const MUTED = '#68778f';
const LINE = '#d7deea';
const BLUE = '#27446e';
const GREEN = '#228d5c';
const RED = '#c43f52';
const ORANGE = '#f07e47';

function Toggle({ on, label, sub, onClick }: {
  on: boolean; label: string; sub: string; onClick: () => void;
}) {
  return (
    <button onClick={onClick} aria-pressed={on}
      style={{
        display: 'flex', alignItems: 'center', gap: 12, textAlign: 'left', width: '100%',
        padding: '10px 14px', borderRadius: 12, cursor: 'pointer',
        border: `2px solid ${on ? RED : LINE}`, background: on ? '#fdf6f7' : '#fff',
      }}>
      <span style={{
        width: 46, height: 24, borderRadius: 12, background: on ? RED : '#cfd8e3', position: 'relative', flex: 'none',
      }}>
        <span style={{
          position: 'absolute', top: 3, left: on ? 25 : 3, width: 18, height: 18, borderRadius: 9,
          background: '#fff', transition: 'left .18s ease',
        }} />
      </span>
      <span style={{ minWidth: 0 }}>
        <span style={{ display: 'block', fontSize: 22, color: INK, fontWeight: 600 }}>{label}</span>
        <span style={{ display: 'block', fontSize: 18, color: MUTED }}>{sub}</span>
      </span>
    </button>
  );
}

export const V2Stage1: React.FC<{ chapterId: string; moduleId: string }> = () => {
  const [freezeEnc, setFreezeEnc] = useState(true);
  const [freezeLlm, setFreezeLlm] = useState(true);
  const [ran, setRan] = useState(false);

  const legal = freezeEnc && freezeLlm;
  const reason = !freezeEnc
    ? '这一阶段冻结视觉编码器：只学“怎么把视觉特征翻译成词”，不重新学看。'
    : !freezeLlm
    ? '这一阶段冻结语言模型：一旦放开，就成了端到端微调，属于阶段二。'
    : '';

  return (
    <div style={{ display: 'flex', gap: 26, height: '100%', boxSizing: 'border-box' }}>
      {/* 左：流程图 */}
      <div style={{ flex: '0 0 660px', display: 'flex', flexDirection: 'column' }}>
        <svg viewBox="0 0 660 470" style={{ width: 660, height: 470, display: 'block' }} role="img"
          aria-label="图像经冻结的视觉编码器、可训练的投影、冻结的语言模型，输出一句描述">
          <rect x={0} y={0} width={660} height={470} rx={16} fill="#f5f8f0" />

          {/* 图像 */}
          <rect x={24} y={54} width={104} height={84} rx={8} fill="#fff" stroke={LINE} strokeWidth={2} />
          <rect x={32} y={62} width={88} height={52} rx={5} fill="#cfe0ea" />
          <rect x={32} y={118} width={88} height={14} rx={4} fill="#9fc3a8" />
          <rect x={56} y={82} width={40} height={22} rx={4} fill="#3b4653" />
          <text x={76} y={158} fontSize={16} fill={MUTED} textAnchor="middle">图像</text>

          <path d="M130 96 L154 96" stroke={MUTED} strokeWidth={2} />

          {/* 冻结编码器 */}
          <rect x={154} y={54} width={150} height={84} rx={10} fill="#fff4ec" stroke={ORANGE} strokeWidth={2.5} strokeDasharray="7 5" />
          <text x={229} y={86} fontSize={19} fill="#92400e" textAnchor="middle" fontWeight={700}>视觉编码器</text>
          <text x={229} y={112} fontSize={16} fill={MUTED} textAnchor="middle">冻结</text>
          {/* 锁 */}
          <g transform="translate(272,62)">
            <rect x={0} y={7} width={16} height={12} rx={3} fill={ORANGE} />
            <path d="M3 7 v-4 a5 5 0 0 1 10 0 v4" fill="none" stroke={ORANGE} strokeWidth={2.4} />
          </g>

          <path d="M306 96 L330 96" stroke={MUTED} strokeWidth={2} />
          <rect x={330} y={78} width={56} height={36} rx={6} fill="#fdeee2" stroke={ORANGE} strokeWidth={2} />
          <text x={358} y={102} fontSize={16} fill="#92400e" textAnchor="middle">Z_v</text>

          <path d="M388 96 L410 96" stroke={MUTED} strokeWidth={2} />

          {/* 投影：唯一训练 */}
          <rect x={410} y={54} width={130} height={84} rx={10} fill="#e9f6ef" stroke={GREEN} strokeWidth={2.5} />
          <text x={475} y={86} fontSize={19} fill={GREEN} textAnchor="middle" fontWeight={700}>投影 W</text>
          <text x={475} y={112} fontSize={16} fill={GREEN} textAnchor="middle">唯一在训练</text>

          {/* 视觉 token */}
          <path d="M542 96 L560 96" stroke={MUTED} strokeWidth={2} />
          {[0, 1, 2].map((i) => (
            <rect key={i} x={552 + i * 28} y={84} width={22} height={22} rx={4} fill="#e9f6ef" stroke={GREEN} strokeWidth={2} />
          ))}
          <text x={552} y={128} fontSize={14} fill={GREEN}>H_v 视觉 token</text>

          {/* 语言模型 */}
          <rect x={154} y={196} width={300} height={72} rx={10} fill="#eef3fb" stroke={BLUE} strokeWidth={2} strokeDasharray="7 5" />
          <text x={304} y={226} fontSize={19} fill={BLUE} textAnchor="middle" fontWeight={700}>语言模型（冻结）</text>
          <text x={304} y={252} fontSize={16} fill={MUTED} textAnchor="middle">只读 token，不看图</text>
          <g transform="translate(422,204)">
            <rect x={0} y={7} width={16} height={12} rx={3} fill={BLUE} />
            <path d="M3 7 v-4 a5 5 0 0 1 10 0 v4" fill="none" stroke={BLUE} strokeWidth={2.4} />
          </g>

          {/* 汇入序列 */}
          <path d="M304 138 L304 196" stroke={MUTED} strokeWidth={2} strokeDasharray="6 4" />
          <path d="M600 106 L600 168 L454 168 L454 196" stroke={MUTED} strokeWidth={2} strokeDasharray="6 4" fill="none" />

          {/* 输出 */}
          <path d="M304 268 L304 300" stroke={MUTED} strokeWidth={2} />
          <rect x={118} y={300} width={372} height={70} rx={10} fill="#fff" stroke={GREEN} strokeWidth={2} />
          <text x={134} y={330} fontSize={16} fill={MUTED}>输出：一句描述</text>
          <text x={134} y={356} fontSize={19} fill={INK}>“一辆黑色 SUV，几个人正往车上装行李。”</text>

          <text x={24} y={406} fontSize={19} fill={INK}>数据：过滤后的图文对，答案就是原图注</text>
          <text x={24} y={438} fontSize={19} fill={MUTED}>目标：让“翻译出来的词”正好是语言模型熟悉的词</text>
        </svg>
      </div>

      {/* 右：冻结面板 */}
      <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div style={{ fontSize: 26, fontWeight: 700, color: INK }}>阶段一 · 特征对齐</div>
        <Toggle on={freezeEnc} label="冻结视觉编码器" sub="不更新，只做特征提取" onClick={() => { setFreezeEnc(!freezeEnc); setRan(false); }} />
        <Toggle on={freezeLlm} label="冻结语言模型" sub="不更新，只当作“词的接收端”" onClick={() => { setFreezeLlm(!freezeLlm); setRan(false); }} />
        <div style={{
          display: 'flex', alignItems: 'center', gap: 12, padding: '10px 14px', borderRadius: 12,
          border: `2px dashed ${GREEN}`, background: '#f6fdf9',
        }}>
          <span style={{ fontSize: 20, color: GREEN, fontWeight: 700 }}>可训练</span>
          <span style={{ fontSize: 21, color: INK }}>只有投影矩阵 W</span>
        </div>

        {!legal && (
          <div style={{ fontSize: 20, color: RED, lineHeight: 1.45, borderLeft: `4px solid ${RED}`, paddingLeft: 12 }}>
            {reason}
          </div>
        )}

        <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginTop: 4 }}>
          <button disabled={!legal} onClick={() => setRan(true)}
            style={{
              fontSize: 22, padding: '9px 22px', borderRadius: 10, fontWeight: 700,
              cursor: legal ? 'pointer' : 'not-allowed',
              border: `2px solid ${legal ? GREEN : LINE}`,
              background: legal ? GREEN : '#eef1f5', color: legal ? '#fff' : '#9aa7b8',
            }}>开始对齐</button>
          <div style={{ flex: 1, height: 24, background: '#e6ebf3', borderRadius: 6, overflow: 'hidden' }}>
            <div style={{
              width: ran && legal ? '100%' : '0%', height: '100%', background: GREEN,
              transition: 'width 1.4s ease',
            }} />
          </div>
        </div>

        <div style={{ fontSize: 23, color: ran && legal ? GREEN : INK, lineHeight: 1.5, minHeight: 108 }}>
          {ran && legal
            ? '对齐完成：同样的视觉特征，现在会被投影到语言模型认得的词附近，配一句图注已经对得上。'
            : '两个开关都保持冻结，点“开始对齐”，看这一阶段究竟改变了什么。'}
        </div>

        <div style={{ marginTop: 'auto', fontSize: 19, color: MUTED, lineHeight: 1.45 }}>
          这一阶段的产出不是“会答题”，而是一个能被冻结语言模型读懂的视觉词表；
          编码器和语言模型的知识都不动，避免把预训练能力冲掉。
        </div>
      </div>
    </div>
  );
};
