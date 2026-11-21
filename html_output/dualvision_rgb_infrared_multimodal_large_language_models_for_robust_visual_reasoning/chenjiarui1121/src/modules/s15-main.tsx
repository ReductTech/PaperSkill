import React, { useState } from 'react';
import type { WidgetProps } from './registry';
import { C, LEVELS, T3, TEXT_ONLY, TYPES, TYPE_ZH, series, wins, type DegType, Label } from './dv-kit';

// Table 3 (p.8): DV-500 exact-match accuracy (%), higher is better. All baselines receive RGB and
// IR at 336 × 336 (2N visual tokens); DualVision passes N fused tokens. Fig. 7 (p.8) example below.

const X = (i: number) => 70 + i * 160;
const Y = (v: number) => 14 + (92 - v) * 7.6; // 45–92 %
const COLOR = (g: string) => g === 'ours' ? C.green : g === 'ft' ? C.blue : g === 'closed' ? '#8f7bb8' : '#9aa5b5';

export function S15Main(_: WidgetProps) {
  const [t, setT] = useState<DegType>('fog');
  const [focus, setFocus] = useState('LLaVA 1.5（微调）');
  const w = wins(T3);
  const dvWins = w[T3.length - 1];
  const m = T3.find(r => r.name === focus)!;
  const dv = T3[T3.length - 1];
  const sm = series(m, t), sd = series(dv, t);
  const drop = (s: number[]) => (s[0] - s[4]).toFixed(1);
  const pc = (v: number) => Number.isInteger(Math.round(v * 100) / 10) ? v.toFixed(1) : v.toFixed(2);
  const fb = m === dv
    ? `DualVision：原图 ${pc(sd[0])}%，${TYPE_ZH[t]}最高 ${pc(sd[4])}%，下降 ${drop(sd)} 点；13 列中 ${dvWins} 列最高。原图上 Qwen2.5-VL（90.2）、轻度暗光上 Qwen2-VL（89.6）更高。`
    : `${m.name}：原图 ${pc(sm[0])}%，${TYPE_ZH[t]}最高 ${pc(sm[4])}%，下降 ${drop(sm)} 点；同条件 DualVision 只降 ${drop(sd)} 点，最后高出 ${(sd[4] - sm[4]).toFixed(1)} 点。`;
  return <div className="dv-page dv-s11">
    <div className="dv-s11-left">
      <div className="dv-row" role="group" aria-label="退化类型">
        {TYPES.map(x => <button key={x.id} className={`dv-chip ${t === x.id ? 'is-on' : ''}`} aria-pressed={t === x.id} onClick={() => setT(x.id)}>{x.zh}</button>)}
        <span className="dv-text dv-muted">DV-500 准确率 %，越高越好</span>
      </div>
      <svg viewBox="0 0 760 406" width="760" height="406" role="img" aria-label={`表 3：${TYPE_ZH[t]}下各模型准确率随强度的变化`}>
        {[50, 60, 70, 80, 90].map(v => <g key={v}><line x1="56" x2="750" y1={Y(v)} y2={Y(v)} stroke={C.line} /><Label x={0} y={Y(v) + 9} size={26} fill={C.muted}>{v}</Label></g>)}
        <line x1="56" x2="750" y1={Y(TEXT_ONLY)} y2={Y(TEXT_ONLY)} stroke={C.red} strokeDasharray="8 8" strokeWidth="2" />
        <Label x={742} y={Y(TEXT_ONLY) - 10} size={26} anchor="end" fill={C.red}>只给文字 48.8</Label>
        {LEVELS.map((s, i) => <Label key={s} x={X(i)} y={394} size={26} anchor="middle" fill={C.muted}>{s}</Label>)}
        {T3.map(r => {
          const v = series(r, t), on = r.name === focus || r.group === 'ours';
          return <g key={r.name} opacity={on ? 1 : .5} style={{ cursor: 'pointer' }} onClick={() => setFocus(r.name)}>
            <path d={v.map((y, i) => `${i ? 'L' : 'M'}${X(i)} ${Y(y)}`).join(' ')} stroke={COLOR(r.group)} strokeWidth={on ? 6 : 2.5} fill="none" strokeDasharray={r.group === 'closed' ? '10 6' : undefined} />
            {on && v.map((y, i) => <circle key={i} cx={X(i)} cy={Y(y)} r="7" fill={COLOR(r.group)}><title>{`${r.name} · ${LEVELS[i]}：${y}%`}</title></circle>)}
          </g>;
        })}
      </svg>
      <div className="dv-s11-fig7">
        <img src="./images/fig7-bins-dark.jpg" alt="变暗的 RGB：路边垃圾桶" width={150} height={113} />
        <img src="./images/fig7-bins-ir.jpg" alt="同一场景的红外" width={150} height={113} />
        <p className="dv-text">图 7：RGB 变暗后问“垃圾桶是绿色的吗？”微调 LLaVA 答“不，是蓝色”，DualVision 答“是绿色”。</p>
      </div>
    </div>
    <div className="dv-s11-right">
      <div className="dv-s11-legend" role="group" aria-label="选择要比较的模型">
        {T3.map(r => <button key={r.name} className={`dv-legend-item ${focus === r.name ? 'is-on' : ''}`} aria-pressed={focus === r.name} onClick={() => setFocus(r.name)}>
          <span className="dv-key" style={{ background: COLOR(r.group) }} />{r.name}<em className="dv-muted">{r.tokens}</em>
        </button>)}
      </div>
      <p className="dv-text dv-s11-note" aria-live="polite">{fb}</p>
    </div>
  </div>;
}
