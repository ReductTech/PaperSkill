import React, { useState } from 'react';
import type { WidgetProps } from './registry';
import { DogShape } from './sort-cover';

const M: number[][] = [
  [0.82, 0.78, 0.10],
  [0.80, 0.34, 0.15],
  [0.12, 0.28, 0.66],
];
const MIN = 0.3;
const GREEDY: Record<number, number> = { 0: 0, 1: 1, 2: 2 }; // T1-D1, T2-D2, T3-D3 -> 1.82
const OPTIMAL: Record<number, number> = { 0: 1, 1: 0, 2: 2 }; // T1-D2, T2-D1, T3-D3 -> 2.24
const total = (pairs: Record<number, number>) => Object.entries(pairs).reduce((s, [r, c]) => s + M[Number(r)][c], 0);

export function SortHungarian() {
  const [pairs, setPairs] = useState<Record<number, number>>({});
  const [mode, setMode] = useState<'manual' | 'greedy' | 'optimal'>('manual');
  const sum = total(pairs);
  const count = Object.keys(pairs).length;
  const complete = count === 3;

  const click = (r: number, c: number) => {
    if (M[r][c] < MIN) return;
    setMode('manual');
    setPairs(prev => {
      const next = { ...prev };
      if (next[r] === c) { delete next[r]; return next; }
      // one per row and column: refuse if the column is taken by another row
      const colTaken = Object.entries(next).some(([rr, cc]) => Number(rr) !== r && cc === c);
      if (colTaken) return prev;
      next[r] = c;
      return next;
    });
  };
  const apply = (preset: Record<number, number>, m: 'greedy' | 'optimal') => { setPairs({ ...preset }); setMode(m); };

  let feedback: { cls: string; text: string };
  if (mode === 'greedy') feedback = { cls: 'is-blue', text: '贪心：先抢最大的 0.82（T1–D1），再抢 0.66（T3–D3），T2 只剩下 0.34。总 IoU = 1.82。大鱼先被叼走，后面的人将就。' };
  else if (mode === 'optimal' || (complete && Math.abs(sum - 2.24) < 1e-9)) feedback = { cls: 'is-good', text: '总 IoU = 2.24，这就是匈牙利算法一次求出的全局最优：T1 让出 D1 给 T2，自己拿 D2，三方总和反而最高。' };
  else if (complete) feedback = { cls: 'is-blue', text: `配满了，但总 IoU = ${sum.toFixed(2)}，比全局最优 2.24 少 ${(2.24 - sum).toFixed(2)}。局部最贪不等于全局最优——点「看匈牙利最优」对比。` };
  else feedback = { cls: 'is-blue', text: `已配 ${count} / 3 对，总 IoU = ${sum.toFixed(2)}。点矩阵中的格子配对；灰色格子低于 IOU_min = 0.3，已作废。` };

  const rowY = [110, 250, 390];
  return (
    <div className="sx-wrap">
      <div className="sx-main">
        <svg viewBox="0 0 760 500" className="sx-scene" role="img" aria-label="三条轨迹与三个检测框，选中的配对之间有连线">
          <rect x="0" y="0" width="760" height="500" fill="#f5f8f0" />
          <rect x="0" y="392" width="760" height="108" fill="#b8c9a7" />
          {rowY.map((y, i) => (
            <g key={`t${i}`}>
              <rect x={96} y={y - 52} width="128" height="100" fill="none" stroke="#27446e" strokeWidth="3" strokeDasharray="9 7" />
              <g transform={`translate(160 ${y}) scale(.62)`}><DogShape coat={i === 1 ? '#e3b96f' : '#d9a45b'} ear={i === 1 ? '#c19245' : '#b57e35'} /></g>
              <text x={60} y={y + 8} fontSize="25" fontWeight="700" fill="#27446e">T{i + 1}</text>
            </g>
          ))}
          {rowY.map((y, j) => (
            <g key={`d${j}`}>
              <rect x={536} y={y - 52} width="128" height="100" fill="none" stroke="#228d5c" strokeWidth="3.5" />
              <text x={688} y={y + 8} fontSize="25" fontWeight="700" fill="#228d5c">D{j + 1}</text>
            </g>
          ))}
          {Object.entries(pairs).map(([r, c]) => (
            <line key={r} x1={224} y1={rowY[Number(r)]} x2={536} y2={rowY[c]} stroke="#f07e47" strokeWidth="5" strokeLinecap="round" opacity=".85" />
          ))}
        </svg>
        <p className={`sx-feedback ${feedback.cls}`} aria-live="polite">{feedback.text}</p>
      </div>
      <aside className="sx-side">
        <p className="sx-heading-sm">IoU 矩阵：点格子配对</p>
        <table className="sx-matrix sx-matrix-big">
          <thead><tr><th></th><th>D1</th><th>D2</th><th>D3</th></tr></thead>
          <tbody>
            {M.map((row, r) => (
              <tr key={r}>
                <th>T{r + 1}</th>
                {row.map((v, c) => {
                  const disabled = v < MIN;
                  const chosen = pairs[r] === c;
                  return (
                    <td key={c}>
                      <button type="button" disabled={disabled} className={`sx-cellbtn ${chosen ? 'is-on' : ''} ${disabled ? 'is-no' : ''}`}
                        onClick={() => click(r, c)} aria-pressed={chosen} title={disabled ? '低于 IOU_min = 0.3，作废' : undefined}>
                        {v.toFixed(2)}
                      </button>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
        <div className="sx-total">当前总 IoU <b>{sum.toFixed(2)}</b> / 最优 2.24</div>
        <div className="sx-row">
          <button type="button" className="sx-btn" onClick={() => apply(GREEDY, 'greedy')}>看贪心选法</button>
          <button type="button" className="sx-btn" onClick={() => apply(OPTIMAL, 'optimal')}>看匈牙利最优</button>
          <button type="button" className="sx-btn" onClick={() => { setPairs({}); setMode('manual'); }}>清空</button>
        </div>
        <p className="sx-text">规则：一行一列最多一对。贪心按单个最大值抢，匈牙利算法直接求总和最大的整套配对——这就是论文里「最优指派」的含义。</p>
      </aside>
    </div>
  );
}

export default SortHungarian;
