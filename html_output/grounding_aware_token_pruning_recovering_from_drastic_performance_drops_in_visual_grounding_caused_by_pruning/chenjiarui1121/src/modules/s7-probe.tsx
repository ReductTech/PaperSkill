import React, { useState } from 'react';
import type { WidgetProps } from './registry';
import { C, CELL, Chart, GridLines, N, Photo, cellBox, rng } from './gap-kit';
import { TABLE2 } from './gap-data';

// Which cells the probe gets right is illustrative; the proportion is Table 2.
const ORDER = (() => { const r = rng(11); return Array.from({ length: N }, (_, i) => i).map(i => ({ i, k: r() })).sort((a, b) => a.k - b.k).map(o => o.i); })();
const FEEDBACK = [
  '第 1 层：top-1 准确率 98.37%，浅层特征几乎完整保留了位置信息。',
  '第 12 层：降到 61.92%。',
  '第 17 层：降到 7.30%，大多数图块的位置已无法从特征线性预测。',
  '第 23 层：只剩 2.61%。这一层正是送进语言模型的特征，所以语言模型几乎只能靠位置编号判断位置。',
];
const W = 940, H = 330, PL = 70, PB = 54;

export function S7Probe(_: WidgetProps) {
  const [li, setLi] = useState(3);
  const { layer, acc } = TABLE2[li];
  const good = new Set(ORDER.slice(0, Math.round((N * acc) / 100)));
  const bw = 130, gap = (W - PL - 4 * bw) / 4;
  const y = (v: number) => 44 + (1 - v / 100) * (H - 44 - PB);
  return <div className="gap-page gap-s7">
    <div className="gap-s7-left">
      <p className="gap-text">作者在 LLaVA 视觉编码器的每一层后面接一个<b>线性探针</b>，用图块特征去猜它的位置编号。top-1 准确率越高，特征中可线性读出的位置信息越多。</p>
      <Chart w={W} h={H} label="各层位置预测 top-1 准确率：1 层 98.37，12 层 61.92，17 层 7.30，23 层 2.61" labels={[
        ...[0, 50, 100].map(g => ({ x: PL - 12, y: y(g) + 9, t: g, a: 'end' as const })),
        ...TABLE2.flatMap((d, j) => { const x = PL + gap / 2 + j * (bw + gap) + bw / 2; return [
          { x, y: y(d.acc) - 10, t: d.acc, a: 'middle' as const, c: C.ink, b: true },
          { x, y: H - 14, t: `第 ${d.layer} 层`, a: 'middle' as const }]; })]}>
        {[0, 50, 100].map(g => <line key={g} x1={PL} x2={W} y1={y(g)} y2={y(g)} stroke={C.line} strokeWidth="1.5" />)}
        {TABLE2.map((d, j) => {
          const x = PL + gap / 2 + j * (bw + gap);
          return <rect key={d.layer} x={x} y={y(d.acc)} width={bw} height={y(0) - y(d.acc)} rx="6" style={{ cursor: 'pointer' }} onClick={() => setLi(j)}
            fill={j === li ? C.orange : d.layer === 23 ? C.red : C.blue} opacity={j === li ? 1 : 0.55} />;
        })}
      </Chart>
      <label className="gap-slider">
        <span className="gap-text">探针所在层</span>
        <input type="range" min={0} max={3} step={1} value={li} onChange={e => setLi(Number(e.target.value))} aria-valuetext={`第 ${layer} 层，准确率 ${acc}%`} />
        <b className="gap-text gap-blue">第 {layer} 层</b>
      </label>
      <p className={`gap-feedback ${li === 3 ? 'is-bad' : 'is-info'}`} aria-live="polite">{FEEDBACK[li]}</p>
    </div>
    <div className="gap-s7-right">
      <Photo size={470} label={`第 ${layer} 层：绿色是猜对位置的图块，红色是猜错的`}>
        {Array.from({ length: N }, (_, i) => { const [x, yy] = cellBox(i); return <rect key={i} x={x + 1} y={yy + 1} width={CELL - 2} height={CELL - 2} rx="3"
          fill={good.has(i) ? 'rgba(34,141,92,.38)' : 'rgba(196,63,82,.3)'} />; })}
        <GridLines color="rgba(255,255,255,.7)" width={0.7} />
      </Photo>
      <div className="gap-s7-legend">
        <p className="gap-text">绿：预测正确 {good.size} 格<br />红：预测错误 {N - good.size} 格</p>
      </div>
    </div>
  </div>;
}
