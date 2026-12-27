import React, { useState } from 'react';

/** 04 · 多灶眼：一句话只点着离它最近的那口锅，更早的靠余温。 */
const INK = '#21324a';
const MUTED = '#68778f';
const LINE = '#d7deea';
const GREEN = '#228d5c';
const BLUE = '#27446e';
const RED = '#c43f52';
const WOOD = '#92400e';

type Item = { k: 'img'; n: number } | { k: 'txt'; s: string };

const ITEMS: Item[] = [
  { k: 'img', n: 1 },
  { k: 'txt', s: '这是一只小狗' },
  { k: 'img', n: 2 },
  { k: 'txt', s: '这是一只猫' },
  { k: 'img', n: 3 },
  { k: 'txt', s: '这张呢？' },
  { k: 'txt', s: '答：也是猫' },
];

export const FgMask: React.FC<{ chapterId: string; moduleId: string }> = () => {
  const [cur, setCur] = useState(5);
  const [allMode, setAllMode] = useState(false);

  const lastImg = ITEMS.slice(0, cur).map((it, i) => (it.k === 'img' ? i : -1)).filter((i) => i >= 0).pop() ?? -1;
  const lastImgNo = lastImg >= 0 && ITEMS[lastImg].k === 'img' ? (ITEMS[lastImg] as { n: number }).n : null;

  const X = (i: number) => 40 + i * 190;
  const W = 168;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14, height: '100%', boxSizing: 'border-box' }}>
      <svg viewBox="0 0 1400 330" style={{ width: '100%', height: 330, display: 'block' }} role="img"
        aria-label="交错序列中，每个文字位置只连到它前面最近的一张图">
        <rect x={0} y={0} width={1400} height={330} rx={14} fill="#fbfcfe" stroke={LINE} strokeWidth={2} />
        <text x={30} y={32} fontSize={20} fill={MUTED}>一条交错的输入：图与文字轮流出现（点任一文字，看它连到哪口锅）</text>

        {/* 连线 */}
        {ITEMS.map((it, i) => {
          if (it.k !== 'img') return null;
          const toCur = i === lastImg;
          if (!toCur && !allMode) return null;
          const color = toCur ? GREEN : RED;
          return (
            <path key={`l${i}`} d={`M${X(i) + W / 2} 132 Q ${X(i) + W / 2} 190 ${X(cur) + W / 2} 208`}
              fill="none" stroke={color} strokeWidth={toCur ? 3.5 : 2}
              strokeDasharray={toCur ? '0' : '7 5'} opacity={toCur ? 1 : 0.55} />
          );
        })}

        {/* 序列 */}
        {ITEMS.map((it, i) => {
          const on = i === cur;
          const dim = it.k === 'img' && !allMode && i !== lastImg && i < cur;
          if (it.k === 'img') {
            return (
              <g key={i} opacity={dim ? 0.4 : 1}>
                <rect x={X(i)} y={50} width={W} height={82} rx={10} fill="#fff"
                  stroke={i === lastImg ? GREEN : WOOD} strokeWidth={i === lastImg ? 3 : 2} />
                <rect x={X(i) + 14} y={64} width={52} height={52} rx={6} fill="#cfe0ea" />
                <circle cx={X(i) + 33} cy={82} r={7} fill="#f4d3b8" />
                <circle cx={X(i) + 50} cy={82} r={7} fill="#f4d3b8" />
                <rect x={X(i) + 74} y={72} width={78} height={8} rx={4} fill="#dbe5ef" />
                <rect x={X(i) + 74} y={88} width={56} height={8} rx={4} fill="#dbe5ef" />
                <text x={X(i) + W / 2} y={120} fontSize={17} fill={MUTED} textAnchor="middle">图 {it.n}</text>
              </g>
            );
          }
          return (
            <g key={i} onClick={() => setCur(i)} style={{ cursor: 'pointer' }}
              role="button" tabIndex={0} aria-pressed={on} aria-label={`选中第 ${i + 1} 个文字位置`}
              onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setCur(i); } }}>
              <rect x={X(i)} y={208} width={W} height={76} rx={10}
                fill={on ? '#eef3fb' : '#fff'} stroke={on ? BLUE : LINE} strokeWidth={on ? 3 : 2} />
              <text x={X(i) + 14} y={240} fontSize={18} fill={on ? BLUE : INK}>
                {it.s.length > 9 ? it.s.slice(0, 8) : it.s}
              </text>
              {it.s.length > 9 && <text x={X(i) + 14} y={266} fontSize={18} fill={on ? BLUE : INK}>{it.s.slice(8)}</text>}
            </g>
          );
        })}

        <text x={30} y={312} fontSize={19} fill={MUTED}>
          {allMode
            ? '对照：让它直接读所有之前的图，连线全乱；论文实测不如只看最近一张。'
            : `当前这句只接到图 ${lastImgNo ?? '—'} 的 64 碟；更早的图不在连线里，但已经写进了上下文的余温。`}
        </text>
      </svg>

      <div style={{ display: 'flex', gap: 16, flex: '0 0 160px' }}>
        <div style={{ flex: 1, border: `2px solid ${GREEN}`, borderRadius: 12, padding: '14px 18px', background: '#f4fbf7', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
          <div style={{ fontSize: 19, color: MUTED }}>训练时</div>
          <div style={{ fontSize: 23, color: INK, lineHeight: 1.45 }}>
            每条序列最多放 <span style={{ color: GREEN, fontWeight: 700 }}>5 张</span>图，多的直接丢掉省算力。<br />格式学会之后，张数不必再训。
          </div>
        </div>
        <div style={{ flex: 1, border: `2px solid ${BLUE}`, borderRadius: 12, padding: '14px 18px', background: '#eef3fb', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
          <div style={{ fontSize: 19, color: MUTED }}>推理时</div>
          <div style={{ fontSize: 23, color: INK, lineHeight: 1.45 }}>
            能排到 <span style={{ color: BLUE, fontWeight: 700 }}>32 组</span>图文对，照样吃得下。<br />没训过更多张，也能按同样的规则读。
          </div>
        </div>
        <button onClick={() => setAllMode((v) => !v)} aria-pressed={allMode}
          style={{
            flex: '0 0 340px', cursor: 'pointer', borderRadius: 12, padding: '14px 18px', fontSize: 21, display: 'flex', alignItems: 'center',
            border: `2px solid ${allMode ? RED : LINE}`, background: allMode ? '#fdf3f4' : '#fff',
            color: allMode ? RED : INK, textAlign: 'left', lineHeight: 1.4,
          }}>
          {allMode ? '✓ 已切到「看所有之前的图」' : '切到对照：让它看所有之前的图'}
        </button>
      </div>
      <div style={{
        flex: 1, minHeight: 0, display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: 24, color: INK, borderTop: `2px solid ${LINE}`, textAlign: 'center', lineHeight: 1.5,
      }}>
        只看最近一张，是刻意的取舍：连线少、能扩展到任意张数，代价是要靠上下文自己记住更早的图。
      </div>
    </div>
  );
};
