import React, { useMemo, useState } from 'react';
import type { WidgetProps } from './registry';
import { Bird, C, CELL, Dot, N, PARTS, Tok, cellCenter, cellOf, inBird, inShape, iouWithBird } from './gk-kit';

/* ---------------- g05: greedy mask-to-token conversion + live IoU sparkline ---------------- */
export function G05Greedy(_: WidgetProps) {
  const order = useMemo(() => PARTS.map(p => ({ p, iou: iouWithBird([p.id]) })).sort((a, b) => b.iou - a.iou), []);
  const steps = useMemo(() => {
    const out: { id: string; zh: string; take: boolean; after: number }[] = [];
    let chosen: string[] = [], best = 0;
    for (const { p } of order) {
      const v = iouWithBird([...chosen, p.id]);
      const take = v > best + 1e-9;
      if (take) { chosen = [...chosen, p.id]; best = v; }
      out.push({ id: p.id, zh: p.zh, take, after: best });
    }
    return out;
  }, [order]);
  const [k, setK] = useState(2);
  const done = steps.slice(0, k);
  const chosen = done.filter(s => s.take).map(s => s.id);
  const cur = done.length ? done[done.length - 1] : null;
  const sx = (i: number) => 40 + (i / steps.length) * 520;
  const sy = (v: number) => 136 - v * 112;
  const poly = ['40,136', ...done.map((s, idx) => `${sx(idx + 1).toFixed(1)},${sy(s.after).toFixed(1)}`)].join(' ');

  return <div className="ld-page ld-split">
    <Bird size={600} grid label="贪心挑选最少格点拼出目标掩码" highlight={chosen}>
      {done.map(s => {
        const p = PARTS.find(x => x.id === s.id)!; const [r, c] = cellOf(p.seed[0], p.seed[1]); const [x, y] = cellCenter(r, c);
        return <Dot key={s.id} x={x} y={y} color={s.take ? C.green : '#aab4c3'} r={s.take ? 18 : 13} />;
      })}
    </Bird>
    <div className="ld-col">
      <div className="ld-row">
        <button className="ld-btn" disabled={k === 0} onClick={() => setK(0)}>重置</button>
        <button className="ld-btn ld-btn-main" disabled={k === steps.length} onClick={() => setK(k + 1)}>试下一个候选格点 ({k}/{steps.length})</button>
        <button className="ld-chip" onClick={() => setK(steps.length)}>一步到位</button>
      </div>
      <div className="ld-card">
        <div className="ld-row" style={{ justifyContent: 'space-between' }}>
          <b>并集 IoU 阶梯爬升曲线</b>
          <span className="ld-badge is-good">当前 IoU：{cur ? cur.after.toFixed(2) : '0.00'}</span>
        </div>
        <svg viewBox="0 0 600 160" width="600" height="160" role="img" aria-label="贪心步骤与并集 IoU 曲线">
          <line x1="40" y1="136" x2="570" y2="136" stroke={C.line} strokeWidth="2" />
          <polyline points={poly} fill="none" stroke={C.green} strokeWidth="5" strokeLinecap="round" />
          {done.map((s, idx) => <circle key={s.id} cx={sx(idx + 1)} cy={sy(s.after)} r="8" fill={s.take ? C.green : '#aab4c3'} stroke="#fff" strokeWidth="2" />)}
        </svg>
      </div>
      <p className={`ld-feedback ${!cur ? 'is-info' : cur.take ? 'is-good' : 'is-bad'}`} aria-live="polite">
        {!cur ? '点击按钮按 IoU 降序试探候选格点。' : cur.take ? `加入「${cur.zh}」推高并集 IoU 至 ${cur.after.toFixed(2)}，保留该 grid token。`
          : `加入「${cur.zh}」未带来 IoU 增益（${cur.id === 'wing' ? '已被身体掩码覆盖' : '属于干扰物'}），直接舍弃。`}
      </p>
      <p className="ld-small">最终序列：{chosen.length ? chosen.map(id => { const p = PARTS.find(x => x.id === id)!; const [r, c] = cellOf(p.seed[0], p.seed[1]); return <Tok key={id} tone="green">&lt;grid{r},{c}&gt;</Tok>; }) : '（空）'}</p>
    </div>
  </div>;
}

/* ---------------- g06: offset D-pad ---------------- */
const OFFS: [number, number, string][] = [
  [-1, -1, '↖'], [-1, 0, '↑'], [-1, 1, '↗'],
  [0, -1, '←'], [0, 0, '●'], [0, 1, '→'],
  [1, -1, '↙'], [1, 0, '↓'], [1, 1, '↘'],
];
export function G06Offset(_: WidgetProps) {
  const [off, setOff] = useState<[number, number] | 'del'>([0, 1]);
  const base: [number, number] = [5, 9];
  const [bx, by] = cellCenter(base[0], base[1]);
  const half = CELL / 2;
  const pos = off === 'del' ? null : [bx + off[1] * half, by + off[0] * half];
  return <div className="ld-page ld-split">
    <Bird size={600} grid label="单个格点与 9 种半格偏移 + 删除操作">
      {OFFS.map(([du, dv]) => <circle key={`${du}${dv}`} cx={bx + dv * half} cy={by + du * half} r="9" fill="none" stroke={C.blue} strokeWidth="3" />)}
      <Dot x={bx} y={by} color={C.red} r={14} />
      {pos && <><line x1={bx} y1={by} x2={pos[0]} y2={pos[1]} stroke={C.blue} strokeWidth="6" /><Dot x={pos[0]} y={pos[1]} color={C.green} r={16} /></>}
      {off === 'del' && <g stroke={C.red} strokeWidth="8"><line x1={bx - 26} y1={by - 26} x2={bx + 26} y2={by + 26} /><line x1={bx + 26} y1={by - 26} x2={bx - 26} y2={by + 26} /></g>}
    </Bird>
    <div className="ld-col">
      <div className="ld-row ld-wrap">
        <span className="ld-badge is-good">新增词表：仅 +10</span>
        <span className="ld-badge is-info">有效精度：等效 64 × 64</span>
      </div>
      <p className="ld-small ld-muted">操作 3×3 偏移方向盘或删除键，看粗定位红点如何微调半格：</p>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
        {OFFS.map(([du, dv, arrow]) => <button key={`${du}${dv}`} style={{ fontSize: 20, padding: '4px 8px' }} className={`ld-chip ${off !== 'del' && off[0] === du && off[1] === dv ? 'is-on' : ''}`} onClick={() => setOff([du, dv])}>{arrow} &lt;OFF{dv},{du}&gt;</button>)}
      </div>
      <button className={`ld-chip ${off === 'del' ? 'is-on' : ''}`} onClick={() => setOff('del')}>✕ &lt;DELETE&gt;（剔除错误提议点）</button>
      <p className="ld-feedback is-good">32×32（1024 词）+ 10 个偏移/删除词 = 1034 词，就能达到 64×64（4096 词）的空间分辨率，省下 3062 个新词槽位。</p>
    </div>
  </div>;
}

/* ---------------- g07: propose and refine (clickable point inspector) ---------------- */
type Region = 'inside' | 'ring' | 'far' | 'hard';
const WORM = PARTS.find(p => p.id === 'worm')!;
function classify(r: number, c: number): { region: Region; off: [number, number] | 'del' } {
  const [x, y] = cellCenter(r, c);
  const h = CELL / 2;
  if (inBird(x, y)) return { region: 'inside', off: [0, 0] };
  if (inShape(WORM.shape, x, y) || inShape(WORM.shape, x - h, y) || inShape(WORM.shape, x + h, y)) return { region: 'hard', off: 'del' };
  for (const [du, dv] of OFFS) if ((du || dv) && inBird(x + dv * h, y + du * h)) return { region: 'ring', off: [du, dv] };
  return { region: 'far', off: 'del' };
}
function nearest(region: Region, x: number, y: number): [number, number] {
  let best: [number, number] = [0, 0], bd = 1e18;
  for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
    if (classify(r, c).region !== region) continue;
    const [cx, cy] = cellCenter(r, c); const d = (cx - x) ** 2 + (cy - y) ** 2;
    if (d < bd) { bd = d; best = [r, c]; }
  }
  return best;
}

export function G07Refine(_: WidgetProps) {
  const [refined, setRefined] = useState(true);
  const [selIdx, setSelIdx] = useState<number>(3);
  const half = CELL / 2;
  const pts = useMemo(() => [
    nearest('inside', 470, 480), nearest('inside', 655, 360), nearest('inside', 240, 450),
    nearest('ring', 470, 330), nearest('ring', 560, 620), nearest('far', 400, 150), nearest('far', 900, 800),
  ].map(([r, c]) => ({ r, c, off: classify(r, c).off })), []).map(p => {
    const [x, y] = cellCenter(p.r, p.c);
    const fx = p.off === 'del' ? null : x + p.off[1] * half, fy = p.off === 'del' ? null : y + p.off[0] * half;
    return { ...p, x, y, fx, fy };
  });
  const hit0 = pts.filter(p => inBird(p.x, p.y)).length;
  const kept = pts.filter(p => p.fx !== null);
  const hit1 = kept.filter(p => inBird(p.fx!, p.fy!)).length;
  const cur = pts[selIdx];
  const tokStr = cur.off === 'del' ? '<DELETE>' : `<OFF${cur.off[1]},${cur.off[0]}>`;

  return <div className="ld-page ld-split">
    <Bird size={600} grid label="第一轮粗定位与第二轮偏移自修正，点击任意点查看指令">
      {pts.map((p, i) => {
        const active = i === selIdx;
        return <g key={i} className="ld-click" onClick={() => setSelIdx(i)}>
          <Dot x={p.x} y={p.y} color={refined ? 'rgba(196,63,82,.45)' : C.red} r={active ? 20 : 15} />
          {refined && p.fx !== null && (p.fx !== p.x || p.fy !== p.y) && <line x1={p.x} y1={p.y} x2={p.fx} y2={p.fy!} stroke={C.blue} strokeWidth={active ? 9 : 6} />}
          {refined && p.fx !== null && <Dot x={p.fx} y={p.fy!} color={C.green} r={active ? 20 : 15} />}
          {refined && p.fx === null && <g stroke={C.red} strokeWidth={active ? 9 : 7}><line x1={p.x - 22} y1={p.y - 22} x2={p.x + 22} y2={p.y + 22} /><line x1={p.x + 22} y1={p.y - 22} x2={p.x - 22} y2={p.y + 22} /></g>}
        </g>;
      })}
    </Bird>
    <div className="ld-col">
      <div className="ld-row">
        <button className={`ld-btn ${refined ? '' : 'ld-btn-main'}`} onClick={() => setRefined(false)}>第 1 轮：粗提议 ({hit0}/{pts.length} 命中)</button>
        <button className={`ld-btn ${refined ? 'ld-btn-main' : ''}`} onClick={() => setRefined(true)}>第 2 轮：自修正 ({hit1}/{kept.length} 命中)</button>
      </div>
      <div className="ld-card is-active">
        <div className="ld-row" style={{ justifyContent: 'space-between' }}>
          <b>点 #{selIdx + 1}（点击左图切换点）</b>
          <Tok tone={cur.off === 'del' ? 'blue' : 'green'}>{tokStr}</Tok>
        </div>
        <span className="ld-small ld-muted">
          初始落点 &lt;grid{cur.r},{cur.c}&gt; → {cur.off === 'del' ? '远离目标，第二轮直接用 <DELETE> 剔除。' : (cur.off[0] === 0 && cur.off[1] === 0) ? '已在目标内部，保持原位不动。' : '紧贴边界外侧，沿偏移向量向内拉半格落入目标！'}
        </span>
      </div>
      <p className={`ld-feedback ${refined ? 'is-good' : 'is-bad'}`} aria-live="polite">{refined
        ? `拉回 ${kept.filter(p => p.fx !== p.x || p.fy !== p.y).length} 个边缘点、删掉 ${pts.length - kept.length} 个背景错点，前景命中率从 ${Math.round((hit0 / pts.length) * 100)}% 跃升至 100%！`
        : `第一轮粗定位只有 ${hit0}/${pts.length} 个点落在鸟身上，直接送进 SAM 会切出大片背景噪声。`}</p>
    </div>
  </div>;
}

/* ---------------- g08: four regions for offset training data ---------------- */
const RNAME: Record<Region, string> = { inside: 'Inside（目标内部）', ring: 'Ring（边界外环）', far: 'Far（远处背景）', hard: 'Hard-Delete（混淆难点）' };
const RCOL: Record<Region, string> = { inside: C.green, ring: C.blue, far: '#9aa5b8', hard: C.red };
export function G08Regions(_: WidgetProps) {
  const [cell, setCell] = useState<[number, number]>([6, 3]);
  const res = classify(cell[0], cell[1]);
  const [x, y] = cellCenter(cell[0], cell[1]);
  const all = useMemo(() => { const m: Region[][] = []; for (let r = 0; r < N; r++) { m.push([]); for (let c = 0; c < N; c++) m[r].push(classify(r, c).region); } return m; }, []);
  const [show, setShow] = useState(true);
  return <div className="ld-page ld-split">
    <Bird size={600} grid label="点击网格查看四类区域对应的偏移监督标签" onCell={(r, c) => setCell([r, c])}>
      {show && all.map((row, r) => row.map((g, c) => g !== 'far' ? <rect key={`${r}-${c}`} x={c * CELL + 4} y={r * CELL + 4} width={CELL - 8} height={CELL - 8} fill={RCOL[g]} opacity=".34" /> : null))}
      <rect x={cell[1] * CELL} y={cell[0] * CELL} width={CELL} height={CELL} fill="none" stroke={RCOL[res.region]} strokeWidth="7" />
      <Dot x={x} y={y} color={RCOL[res.region]} r={14} />
    </Bird>
    <div className="ld-col">
      <label className="ld-check ld-text"><input type="checkbox" checked={show} onChange={() => setShow(!show)} />显示全图四类区域分层热力图</label>
      <div className="ld-card is-active">
        <span className="ld-small ld-muted">当前选中格点 &lt;grid{cell[0]},{cell[1]}&gt;</span>
        <p className="ld-h" style={{ color: RCOL[res.region] }} aria-live="polite">{RNAME[res.region]} → {res.off === 'del' ? '<DELETE>' : `<OFF${res.off[1]},${res.off[0]}>`}</p>
      </div>
      <p className="ld-feedback is-info">{{
        inside: '落在目标内部：监督标签为 <OFF0,0>，教模型“已经对了就别乱动”。',
        ring: '紧贴边界外侧一圈：监督指向目标内部的非零偏移，专治边界微偏。',
        far: '远离目标的背景区：直接标为 <DELETE>，学会主动剔除错点。',
        hard: '紧邻干扰物（此处为虫子）：作为 Hard-Delete 难例，防止模型把邻近物体并进来。',
      }[res.region]}</p>
      <p className="ld-small ld-muted">训练采样特意偏向 Inside 与 Ring 两类，因为精修决策主要发生在边界附近。</p>
    </div>
  </div>;
}
