import React, { useState } from 'react';

/** 02 · 投影在对齐什么：把视觉特征搬到词嵌入空间，让它落到对应词附近。 */
const INK = '#21324a';
const MUTED = '#68778f';
const LINE = '#d7deea';
const BLUE = '#27446e';
const GREEN = '#228d5c';
const RED = '#c43f52';
const ORANGE = '#f07e47';

const WORDS = [
  { w: '车顶', x: 300, y: 150 },
  { w: '熨衣板', x: 430, y: 262 },
  { w: '男人', x: 180, y: 110 },
  { w: '椅子', x: 120, y: 330 },
  { w: '天空', x: 520, y: 340 },
];
const START = { x: 690, y: 34 };

export const V2Align: React.FC<{ chapterId: string; moduleId: string }> = () => {
  const [t, setT] = useState(0.15);
  const px = START.x + (318 - START.x) * t;
  const py = START.y + (168 - START.y) * t;

  const ranked = WORDS.map((d) => {
    const dist = Math.hypot(d.x - px, d.y - py);
    return { ...d, dist, sim: Math.max(0.02, Math.min(0.95, 0.85 - dist / 300)) };
  }).sort((a, b) => a.dist - b.dist);
  const near = ranked[0];
  const ok = near.sim > 0.55;

  return (
    <div style={{ display: 'flex', gap: 26, height: '100%', boxSizing: 'border-box' }}>
      <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 10 }}>
        <svg viewBox="0 0 720 420" style={{ width: '100%', height: 420, display: 'block' }} role="img"
          aria-label="投影后的视觉特征在词嵌入空间中的位置">
          <rect x={0} y={0} width={720} height={420} rx={14} fill="#fbfcfe" stroke={LINE} strokeWidth={1.5} />
          <text x={18} y={30} fontSize={17} fill={MUTED}>词嵌入空间（二维投影，示意）</text>

          {WORDS.map((d) => (
            <g key={d.w}>
              <circle cx={d.x} cy={d.y} r={7} fill="#dfe8f6" stroke={BLUE} strokeWidth={2} />
              <text x={d.x + 12} y={d.y + 6} fontSize={18} fill={BLUE}>{d.w}</text>
            </g>
          ))}

          {/* 落点与最近邻连线 */}
          <line x1={px} y1={py} x2={near.x} y2={near.y} stroke={ok ? GREEN : RED} strokeWidth={2} strokeDasharray="6 5" />
          <circle cx={px} cy={py} r={13} fill={ok ? GREEN : ORANGE} opacity={0.9} />
          <circle cx={px} cy={py} r={13} fill="none" stroke="#fff" strokeWidth={3} />
          <text x={px + 18} y={py - 14} fontSize={18} fill={ok ? GREEN : ORANGE} fontWeight={700}>H_v 落点</text>

          <text x={18} y={396} fontSize={16} fill={MUTED}>横纵轴只是示意，真实空间是 D 维；这里用平面帮你看“远近”。</text>
        </svg>

        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <span style={{ fontSize: 22, color: MUTED, whiteSpace: 'nowrap' }}>训练进度</span>
          <input type="range" min={0} max={1} step={0.01} value={t}
            onChange={(e) => setT(Number(e.target.value))}
            style={{ flex: 1, accentColor: GREEN }} aria-label="投影训练进度" />
          <span style={{ fontSize: 22, fontWeight: 700, width: 70, textAlign: 'right' }}>{Math.round(t * 100)}%</span>
        </div>
      </div>

      <div style={{ flex: '0 0 540px', display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div style={{ fontSize: 26, fontWeight: 700, color: INK }}>最近的词：{near.w}</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <span style={{ fontSize: 20, color: MUTED, width: 96 }}>余弦相似度</span>
          <div style={{ flex: 1, height: 26, background: '#e6ebf3', borderRadius: 6, overflow: 'hidden' }}>
            <div style={{ width: `${near.sim * 100}%`, height: '100%', background: ok ? GREEN : ORANGE }} />
          </div>
          <span style={{ fontSize: 22, fontWeight: 700, color: ok ? GREEN : ORANGE, width: 66, textAlign: 'right' }}>
            {near.sim.toFixed(2)}
          </span>
        </div>

        <div style={{
          border: `2px solid ${ok ? GREEN : RED}`, borderRadius: 12, padding: '14px 18px',
          background: ok ? '#f4fbf7' : '#fdf6f7', fontSize: 23, color: INK, lineHeight: 1.5,
        }}>
          {ok
            ? '此时视觉特征落在“车顶”附近：线性投影已经和语言模型的词空间接上了。'
            : '投影还没训练好：落点离所有词都远，最近的词也只是碰巧，模型读不懂它在说什么。'}
        </div>

        <div style={{ fontSize: 21, color: INK, lineHeight: 1.5 }}>
          <span style={{ color: MUTED }}>为什么是“线性”：</span>
          只做一次矩阵乘法 W。维度对齐是硬条件，
          <span style={{ fontWeight: 700 }}>语义靠数据对齐</span>——第 1 阶段用 caption 训练 W，
          就是让落点朝正确的词靠。
        </div>

        <div style={{ marginTop: 'auto', fontSize: 19, color: MUTED, lineHeight: 1.45 }}>
          注意：画面里的二维坐标与相似度是教学示意，论文没有报告这组数值；它只演示“训练把落点推近对应词”这件事。
        </div>
      </div>
    </div>
  );
};
