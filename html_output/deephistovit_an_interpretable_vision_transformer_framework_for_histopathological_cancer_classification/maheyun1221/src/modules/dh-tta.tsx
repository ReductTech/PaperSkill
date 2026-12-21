import React, { useMemo, useState } from 'react';
import { Mosaic } from './dh-kit';

const views = [
  { id: 'id', label: '原图', probs: [.82, .13, .05], css: {} },
  { id: 'h', label: '水平翻转', probs: [.86, .10, .04], css: { transform: 'scaleX(-1)' } },
  { id: 'v', label: '垂直翻转', probs: [.68, .24, .08], css: { transform: 'scaleY(-1)' } },
  { id: 'p', label: '+10° 旋转', probs: [.74, .20, .06], css: { transform: 'rotate(10deg)' } },
  { id: 'm', label: '−10° 旋转', probs: [.63, .29, .08], css: { transform: 'rotate(-10deg)' } },
] as const;
const classNames = ['类别 A', '类别 B', '类别 C'];

export function DhTta() {
  const [on, setOn] = useState<boolean[]>([true, true, true, true, true]);
  const selected = views.filter((_, i) => on[i]);
  const avg = useMemo(() => [0, 1, 2].map(c => selected.reduce((sum, view) => sum + view.probs[c], 0) / selected.length), [on]);
  const toggle = (index: number) => setOn(prev => {
    if (prev[index] && prev.filter(Boolean).length === 1) return prev;
    return prev.map((v, i) => i === index ? !v : v);
  });
  const top = avg.indexOf(Math.max(...avg));
  const spread = Math.max(...avg) - Math.min(...avg);
  return <div className="dh-page dh-tta-page">
    <div className="dh-tta-views">
      {views.map((view, i) => <button key={view.id} role="checkbox" aria-checked={on[i]} className={`dh-view-card ${on[i] ? 'is-on' : ''}`} onClick={() => toggle(i)}>
        <div className="dh-view-picture"><div style={view.css}><Mosaic rows={3} cols={4} seed={3} /></div></div>
        <span>{on[i] ? '✓ ' : ''}{view.label}</span>
        <small>{(Math.max(...view.probs) * 100).toFixed(0)}% 最高</small>
      </button>)}
    </div>
    <div className="dh-tta-panel" aria-live="polite">
      <div className="dh-tta-title"><span>平均预测概率</span><b>{selected.length} 个视角</b></div>
      {classNames.map((name, c) => <div className={`dh-prob-row ${c === top ? 'is-top' : ''}`} key={name}>
        <span>{name}</span><div><i style={{ width: `${avg[c] * 100}%` }} /></div><b>{(avg[c] * 100).toFixed(1)}%</b>
      </div>)}
      <div className="dh-tta-summary"><strong>最高：{classNames[top]}</strong><span>领先幅度 {(spread * 100).toFixed(1)}%</span></div>
      <div className={`dh-feedback ${selected.length >= 3 ? 'is-ok' : 'is-warn'}`}>
        {selected.length === 1 ? '只剩一个视角：这就是普通单次预测，没有做概率平均。' : `${selected.length} 个视角的概率被平均，方向敏感的单次波动被平滑。`}
      </div>
      <div className="dh-caveat">论文只说明使用翻转与 ±10° 旋转并平均概率；五张卡片与概率是合成演示，视图数量并非论文指定。</div>
    </div>
  </div>;
}
