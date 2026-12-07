import React, { useState } from 'react';
import type { WidgetProps } from './registry';
import { C } from './pc-kit';

const SERIES = [
  { key: 'finetune', name: '朴素微调', color: C.red, params: 217, vals: [26.2, 42.4, 54.24, 60.84, 60.74] },
  { key: 'lwf', name: 'LwF', color: C.orange, params: 217, vals: [62.06, 72.24, 68.44, 68.95, 66.48] },
  { key: 'ewc', name: 'EWC', color: C.purple, params: 11100, vals: [67.32, 71.92, 74.2, 74.46, 75.96] },
  { key: 'online', name: '在线 EWC', color: C.blue, params: 446, vals: [69.99, 73.46, 76.7, 79.26, 79.15] },
  { key: 'pc', name: 'P&C', color: C.green, params: 659, vals: [70.32, 76.28, 78.65, 80.13, 82.84] },
];

const px = (p: number) => 100 + (p - 1) * 207;
const py = (v: number) => 520 - v * 4.6;
const lx = (k: number) => 130 + ((Math.log10(k) - Math.log10(200)) / (Math.log10(150000) - Math.log10(200))) * 760;
const sy = (v: number) => 500 - ((v - 60) / 32) * 400;

export function PcOmniglot(_props: WidgetProps) {
  const [view, setView] = useState<'passes' | 'params'>('passes');
  const [hover, setHover] = useState<string | null>('pc');
  const emphasis = (key: string) => (hover === null || hover === key ? 1 : 0.45);

  return (
    <div className="pc-page" style={{ gridTemplateColumns: '1000px minmax(0,1fr)' }}>
      <div className="pc-scene">
        <svg viewBox="0 0 1000 622" role="img" aria-label={view === 'passes' ? '五种方法在 50 个字母表上的准确率随通过次数变化' : '参数数量与准确率的散点对比'}>
          <rect width={1000} height={622} fill={C.sheet} />
          {view === 'passes' ? (
            <g>
              <text x={100} y={38} fontSize={26} fontWeight={700} fill={C.muted}>测试准确率 %</text>
              <text x={930} y={38} textAnchor="end" fontSize={24} fill={C.muted}>虚线：逐任务模型 88.3 · 渐进网络 86.5</text>
              <line x1={100} y1={60} x2={100} y2={520} stroke={C.line} />
              <line x1={100} y1={520} x2={930} y2={520} stroke={C.line} />
              {[0, 20, 40, 60, 80, 100].map((v) => (
                <g key={v}>
                  <line x1={96} y1={py(v)} x2={930} y2={py(v)} stroke={C.line} strokeDasharray="4 6" opacity={0.6} />
                  <text x={90} y={py(v) + 9} textAnchor="end" fontSize={24} fill={C.muted}>{v}</text>
                </g>
              ))}
              <line x1={100} y1={py(88.34)} x2={930} y2={py(88.34)} stroke={C.muted} strokeWidth={2} strokeDasharray="8 6" />
              <line x1={100} y1={py(86.5)} x2={930} y2={py(86.5)} stroke={C.purple} strokeWidth={2} strokeDasharray="8 6" opacity={0.55} />
              {SERIES.map((s) => (
                <g key={s.key} opacity={emphasis(s.key)}>
                  <polyline points={s.vals.map((v, i) => `${px(i + 1)},${py(v)}`).join(' ')} fill="none" stroke={s.color} strokeWidth={4} />
                  {s.vals.map((v, i) => <circle key={i} cx={px(i + 1)} cy={py(v)} r={5} fill={s.color} />)}
                </g>
              ))}
              {[1, 2, 3, 4, 5].map((p) => <text key={p} x={px(p)} y={552} textAnchor="middle" fontSize={26} fill={C.muted}>{p}</text>)}
              <text x={515} y={590} textAnchor="middle" fontSize={26} fill={C.muted}>通过次数（50 个字母表顺序学习）</text>
            </g>
          ) : (
            <g>
              <text x={130} y={38} fontSize={26} fontWeight={700} fill={C.muted}>5 次通过后的准确率 %</text>
              <line x1={130} y1={70} x2={130} y2={500} stroke={C.line} />
              <line x1={130} y1={500} x2={900} y2={500} stroke={C.line} />
              {[60, 70, 80, 90].map((v) => (
                <g key={v}>
                  <line x1={126} y1={sy(v)} x2={900} y2={sy(v)} stroke={C.line} strokeDasharray="4 6" opacity={0.6} />
                  <text x={120} y={sy(v) + 9} textAnchor="end" fontSize={24} fill={C.muted}>{v}</text>
                </g>
              ))}
              {[200, 1000, 10000, 100000].map((k) => (
                <text key={k} x={lx(k)} y={534} textAnchor="middle" fontSize={24} fill={C.muted}>
                  {k >= 1000 ? `${k / 1000}M` : `${k}K`}
                </text>
              ))}
              <text x={515} y={586} textAnchor="middle" fontSize={26} fill={C.muted}>参数量（对数轴）</text>
              {[{ key: 'single', name: '逐任务模型', color: C.muted, params: 5680, acc: 88.34 },
                { key: 'prognet', name: '渐进网络', color: C.purple, params: 108000, acc: 86.5 },
                ...SERIES.map((s) => ({ key: s.key, name: s.name, color: s.color, params: s.params, acc: s.vals[4] }))].map((pt) => (
                <g key={pt.key} opacity={emphasis(pt.key)}>
                  <circle cx={lx(pt.params)} cy={sy(pt.acc)} r={10} fill={pt.color} />
                  <text x={lx(pt.params) + 16} y={sy(pt.acc) + 8} fontSize={24} fontWeight={800} fill={pt.color}>{pt.name}</text>
                </g>
              ))}
            </g>
          )}
        </svg>
      </div>

      <div className="pc-panel">
        <div className="pc-chip-row">
          <button type="button" className={`pc-chip ${view === 'passes' ? 'is-on' : ''}`} onClick={() => setView('passes')}>通过次数</button>
          <button type="button" className={`pc-chip ${view === 'params' ? 'is-on' : ''}`} onClick={() => setView('params')}>参数–准确率</button>
        </div>
        <div className="pc-legend-list">
          {SERIES.map((s) => (
            <button key={s.key} type="button" className={`pc-legend-row ${hover === s.key ? 'is-on' : ''}`}
              onMouseEnter={() => setHover(s.key)} onMouseLeave={() => setHover('pc')} onFocus={() => setHover(s.key)} onBlur={() => setHover('pc')}>
              <span className="pc-swatch" style={{ background: s.color }} />
              <span className="pc-legend-name">{s.name}</span>
              <span className="pc-legend-meta">{s.params.toLocaleString()}K · {s.vals[4].toFixed(1)}%</span>
            </button>
          ))}
        </div>
        <div className="pc-fb is-green">
          {hover === 'pc' && 'P&C 第 5 轮 82.84%，比逐任务低 5.5 点，只用 659K 参数。'}
          {hover === 'prognet' && '渐进网络 86.50%，但要 108,000K 参数——每科多一本。'}
          {hover === 'ewc' && '原版 EWC 75.96%，参数是 P&C 的约 17 倍。'}
          {hover === 'online' && '在线 EWC 79.15%，参数 446K：比 P&C 略小，也略低。'}
          {hover === 'finetune' && '朴素微调 60.74%：学新字母表时旧能力被覆盖。'}
          {hover === 'lwf' && 'LwF 66.48%：前几科还行，任务一多就守不住。'}
          {hover === 'single' && '逐任务模型 88.34%，每科一个模型，共 5,680K 参数。'}
        </div>
        <div className="pc-note-card">
          非 few-shot 协议，不能与已发表的 Omniglot few-shot 数字直接比较。
        </div>
      </div>
    </div>
  );
}
