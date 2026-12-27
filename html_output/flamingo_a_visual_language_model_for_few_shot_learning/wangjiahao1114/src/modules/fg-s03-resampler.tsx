import React, { useState } from 'react';
import { NoteLine } from './ui-note';

/** 02 · 备菜台：输入端食材多少不定，出品恒为固定 64 碟。 */
const INK = '#21324a';
const MUTED = '#68778f';
const LINE = '#d7deea';
const GREEN = '#228d5c';
const BLUE = '#27446e';
const ORANGE = '#f07e47';
const RED = '#c43f52';
const WOOD = '#92400e';

const RES = [
  { k: 'low', label: '224²', grid: 7 },
  { k: 'mid', label: '448²', grid: 14 },
  { k: 'high', label: '896²', grid: 28 },
];
const FRAMES = [1, 8, 32];
const TOKENS = 64;

export const FgResampler: React.FC<{ chapterId: string; moduleId: string }> = () => {
  const [res, setRes] = useState('low');
  const [frames, setFrames] = useState(1);
  const r = RES.find((x) => x.k === res)!;
  const n = r.grid * r.grid * frames;
  const ratio = n / TOKENS;

  return (
    <div style={{ display: 'flex', gap: 24, height: '100%', boxSizing: 'border-box' }}>
      {/* 控制 */}
      <div style={{ flex: '0 0 296px', display: 'flex', flexDirection: 'column', gap: 18 }}>
        <div>
          <div style={{ fontSize: 22, color: MUTED, marginBottom: 8 }}>画面精度</div>
          <div style={{ display: 'flex', gap: 8 }}>
            {RES.map((x) => (
              <button key={x.k} onClick={() => setRes(x.k)} aria-pressed={res === x.k}
                style={{
                  flex: 1, cursor: 'pointer', padding: '10px 0', borderRadius: 10, fontSize: 22,
                  border: `2px solid ${res === x.k ? BLUE : LINE}`,
                  background: res === x.k ? '#eef3fb' : '#fff', color: res === x.k ? BLUE : INK,
                  fontWeight: res === x.k ? 700 : 500,
                }}>{x.label}</button>
            ))}
          </div>
        </div>
        <div>
          <div style={{ fontSize: 22, color: MUTED, marginBottom: 8 }}>视频帧数</div>
          <div style={{ display: 'flex', gap: 8 }}>
            {FRAMES.map((f) => (
              <button key={f} onClick={() => setFrames(f)} aria-pressed={frames === f}
                style={{
                  flex: 1, cursor: 'pointer', padding: '10px 0', borderRadius: 10, fontSize: 22,
                  border: `2px solid ${frames === f ? BLUE : LINE}`,
                  background: frames === f ? '#eef3fb' : '#fff', color: frames === f ? BLUE : INK,
                  fontWeight: frames === f ? 700 : 500,
                }}>{f} 帧</button>
            ))}
          </div>
        </div>

        <div style={{ border: `2px solid ${LINE}`, borderRadius: 12, padding: '14px 16px', background: '#fbfcfe' }}>
          <div style={{ fontSize: 20, color: MUTED }}>送进备菜台的食材格</div>
          <div style={{ fontSize: 44, color: INK, fontWeight: 700, fontVariantNumeric: 'tabular-nums', lineHeight: 1.2 }}>
            {n.toLocaleString()}
          </div>
          <div style={{ fontSize: 19, color: MUTED }}>格数按每 32 像素一格示意</div>
        </div>
        <div style={{ border: `2px solid ${GREEN}`, borderRadius: 12, padding: '14px 16px', background: '#f4fbf7' }}>
          <div style={{ fontSize: 20, color: MUTED }}>出品：永远是</div>
          <div style={{ fontSize: 44, color: GREEN, fontWeight: 700, lineHeight: 1.2 }}>64 碟</div>
          <div style={{ fontSize: 19, color: MUTED }}>与输入多少无关 · {n >= 64 ? `压缩 ${ratio < 10 ? ratio.toFixed(1) : Math.round(ratio)} 倍` : `输入比 64 还少，靠查询补齐`}</div>
        </div>
      </div>

      {/* 中：备菜台 */}
      <div style={{ flex: '0 0 520px', alignSelf: 'flex-start', display: 'flex', flexDirection: 'column', gap: 8 }}>
      <svg viewBox="0 0 520 470" style={{ width: '100%', height: 428, display: 'block' }} role="img"
        aria-label="备菜台把可变数量的食材格压成固定 64 碟">
        <rect x={0} y={0} width={520} height={470} rx={14} fill="#fbfcfe" stroke={LINE} strokeWidth={2} />

        {/* 输入网格 */}
        <text x={20} y={30} fontSize={20} fill={MUTED}>输入端：{r.grid} × {r.grid} × {frames}</text>
        <g>
          {Array.from({ length: Math.min(r.grid * r.grid, 784) }, (_, i) => {
            const cols = r.grid;
            const cell = 300 / cols;
            const cx = 20 + (i % cols) * cell;
            const cy = 46 + Math.floor(i / cols) * Math.min(cell, 300 / cols);
            return <rect key={i} x={cx} y={cy} width={Math.max(1.4, cell - 1)} height={Math.max(1.4, cell - 1)}
              fill={i % 3 === 0 ? '#cfe0ea' : '#e7eef6'} opacity={0.9} />;
          })}
        </g>
        <text x={170} y={366} fontSize={19} fill={MUTED} textAnchor="middle">{n.toLocaleString()} 个特征</text>

        {/* 压缩箭头 */}
        <path d="M330 200 L378 200" stroke={GREEN} strokeWidth={3} />
        <path d="M370 194 L380 200 L370 206" fill="none" stroke={GREEN} strokeWidth={3} />
        <text x={354} y={186} fontSize={18} fill={GREEN} textAnchor="middle">交替读</text>

        {/* 输出 64 碟 */}
        <rect x={386} y={92} width={118} height={118} rx={10} fill="#fff" stroke={WOOD} strokeWidth={2.5} />
        {Array.from({ length: 64 }, (_, i) => (
          <circle key={i} cx={396 + (i % 8) * 13.4} cy={102 + Math.floor(i / 8) * 13.4} r={4.6}
            fill="#e7eef6" stroke={BLUE} strokeWidth={1.3} />
        ))}
        <text x={445} y={232} fontSize={19} fill={BLUE} textAnchor="middle">64 碟</text>

        {/* 说明 */}
        <text x={20} y={412} fontSize={19} fill={INK}>一筐食材 → 固定 64 碟：后端要接多少，事先就定了。</text>
        <text x={20} y={442} fontSize={19} fill={MUTED}>每碟都从全部食材里挑选所需，不是简单切块或取平均。</text>
      </svg>
      <NoteLine kind="demo" size={17}>
        输入格数与压缩比按「每 32 像素一格」估算，论文未给出该网格尺寸——<span style={{ color: '#b45309' }}>非论文数值，仅为示意估算</span>。
      </NoteLine>
      </div>

      {/* 右：成本 */}
      <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div style={{ fontSize: 22, color: MUTED }}>后面加料时要读多少份？</div>
        <svg viewBox="0 0 460 250" style={{ width: '100%', height: 250, display: 'block' }} role="img"
          aria-label="交叉注意力的键值长度：本文恒为 64，直接送原始特征则随输入增长">
          <rect x={0} y={0} width={460} height={250} rx={12} fill="#fbfcfe" stroke={LINE} strokeWidth={2} />
          <text x={24} y={34} fontSize={19} fill={MUTED}>读入份数（键值长度）</text>

          <rect x={24} y={56} width={Math.max(18, (400 * TOKENS) / Math.max(n, TOKENS))} height={44} rx={8} fill={GREEN} opacity={0.85} />
          <text x={24 + Math.max(18, (400 * TOKENS) / Math.max(n, TOKENS)) + 12} y={84} fontSize={21} fill={GREEN} fontWeight={700}>
            64 · 固定
          </text>

          <rect x={24} y={124} width={400} height={44} rx={8} fill={RED} opacity={0.22} />
          <rect x={24} y={124} width={400} height={44} rx={8} fill="none" stroke={RED} strokeWidth={2} strokeDasharray="6 4" />
          <text x={36} y={152} fontSize={21} fill={RED} fontWeight={700}>{n.toLocaleString()} · 随输入涨</text>

          <text x={24} y={196} fontSize={19} fill={MUTED}>虚线：直接拿原始特征去加料会怎样</text>
          <text x={24} y={226} fontSize={19} fill={INK}>备菜台把这一步的成本钉死在常数上。</text>
        </svg>

        <div style={{ border: `2px dashed ${LINE}`, borderRadius: 12, padding: '12px 16px', background: '#fff', fontSize: 21, color: INK, lineHeight: 1.5 }}>
          <span style={{ color: ORANGE, fontWeight: 700 }}>换掉它会怎样：</span>
          论文把备菜台换成 MLP 或普通 Transformer（同参数量），两种都更差、也更慢。
        </div>

      </div>
    </div>
  );
};
