import React, { useState } from 'react';
import type { WidgetProps } from './registry';
import { C } from './pc-kit';

const X = (n: number) => 120 + (n - 1) * 180;
const Y = (v: number) => 520 - (v / 140) * 430;

const SERIES = [
  { key: 'reinit', name: 'P&C（重开）', color: C.green, vals: [127, 129, 125, 129, 128] },
  { key: 'pc', name: 'P&C（不重开）', color: C.blue, vals: [131, 127, 114, 106, 101] },
  { key: 'finetune', name: '朴素微调', color: C.orange, vals: [117, 125, 117, 105, 98] },
  { key: 'ewc', name: 'EWC', color: C.red, vals: [55, 53, 53, 50, 54] },
  { key: 'online', name: '在线 EWC', color: C.purple, vals: [53, 53, 49, 50, 57] },
];

export function PcAtari(_props: WidgetProps) {
  const [showReinit, setShowReinit] = useState(true);
  const [hover, setHover] = useState<string | null>('reinit');
  const visible = SERIES.filter((s) => showReinit || s.key !== 'reinit');
  const emphasis = (key: string) => (hover === null || hover === key ? 1 : 0.45);

  return (
    <div className="pc-page" style={{ gridTemplateColumns: '1000px minmax(0,1fr)' }}>
      <div className="pc-scene">
        <svg viewBox="0 0 1000 622" role="img" aria-label="六个 Atari 游戏上相对单任务性能随之前任务数的变化">
          <rect width={1000} height={622} fill={C.sheet} />
          <text x={120} y={44} fontSize={26} fontWeight={700} fill={C.muted}>相对单任务性能 %</text>
          <line x1={120} y1={60} x2={120} y2={520} stroke={C.line} />
          <line x1={120} y1={520} x2={900} y2={520} stroke={C.line} />
          {[0, 40, 80, 120, 140].map((v) => (
            <g key={v}>
              <line x1={116} y1={Y(v)} x2={900} y2={Y(v)} stroke={C.line} strokeDasharray="4 6" opacity={0.6} />
              <text x={110} y={Y(v) + 9} textAnchor="end" fontSize={24} fill={C.muted}>{v}</text>
            </g>
          ))}
          <line x1={120} y1={Y(100)} x2={900} y2={Y(100)} stroke={C.muted} strokeWidth={3} strokeDasharray="10 7" />
          <text x={140} y={Y(100) - 12} fontSize={24} fill={C.muted}>100% = 逐任务模型</text>

          {visible.map((s) => (
            <g key={s.key} opacity={emphasis(s.key)}>
              <polyline points={s.vals.map((v, i) => `${X(i + 1)},${Y(v)}`).join(' ')} fill="none" stroke={s.color} strokeWidth={4} />
              {s.vals.map((v, i) => <circle key={i} cx={X(i + 1)} cy={Y(v)} r={5} fill={s.color} />)}
            </g>
          ))}
          {[1, 2, 3, 4, 5].map((n) => <text key={n} x={X(n)} y={552} textAnchor="middle" fontSize={26} fill={C.muted}>{n}</text>)}
          <text x={510} y={590} textAnchor="middle" fontSize={26} fill={C.muted}>此前学过的游戏数</text>
        </svg>
      </div>

      <div className="pc-panel">
        <button type="button" className={`pc-toggle ${showReinit ? 'is-on' : ''}`} aria-pressed={showReinit}
          onClick={() => setShowReinit(!showReinit)}>
          显示"重开的草稿本"
        </button>
        <div className="pc-legend-list">
          {SERIES.filter((s) => showReinit || s.key !== 'reinit').map((s) => (
            <button key={s.key} type="button" className={`pc-legend-row ${hover === s.key ? 'is-on' : ''}`}
              onMouseEnter={() => setHover(s.key)} onMouseLeave={() => setHover(showReinit ? 'reinit' : 'pc')}
              onFocus={() => setHover(s.key)} onBlur={() => setHover(showReinit ? 'reinit' : 'pc')}>
              <span className="pc-swatch" style={{ background: s.color }} />
              <span className="pc-legend-name">{s.name}</span>
              <span className="pc-legend-meta">{s.vals[4]}%</span>
            </button>
          ))}
        </div>
        <div className={`pc-fb ${showReinit ? 'is-green' : 'is-orange'}`}>
          {showReinit
            ? '重开草稿本后，P&C 在第 5 个游戏时仍保持 125–129%。'
            : '不重开时，P&C 从 131% 掉到 101%：旧习惯在差异大的任务上失效了。'}
        </div>
        <div className="pc-note-card">
          EWC 两版都掉到 50% 附近：负迁移超过 40%。4 个随机种子。
        </div>
      </div>
    </div>
  );
}
