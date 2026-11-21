import React, { useMemo, useState } from 'react';
import type { WidgetProps } from './registry';
import { Bird, C, CELL, Dot, N, PARTS, Tok, cellCenter, cellOf, inBird, inShape, iouWithBird } from './gk-kit';

/* ---------------- g05: greedy mask-to-token conversion ---------------- */
export function G05Greedy(_: WidgetProps) {
  // Each part = one SAM proposal triggered by one grid point. Sort by IoU with the bird mask, then add greedily.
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
  const [k, setK] = useState(0);
  const done = steps.slice(0, k);
  const chosen = done.filter(s => s.take).map(s => s.id);
  const cur = done.length ? done[done.length - 1] : null;
  return <div className="ld-page ld-split">
    <Bird size={600} grid label="贪心地挑选格子，用分割结果拼出小鸟" highlight={chosen}>
      {done.map(s => { const p = PARTS.find(x => x.id === s.id)!; const [r, c] = cellOf(p.seed[0], p.seed[1]); const [x, y] = cellCenter(r, c);
        return <Dot key={s.id} x={x} y={y} color={s.take ? C.green : '#aab4c3'} r={s.take ? 18 : 13} />; })}
    </Bird>
    <div className="ld-col">
      <p className="ld-text">训练数据里的分割答案是一整块轮廓，要先把它换成几个格子词。作者把每个格子点交给 SAM，各得到一块候选区域，再<b>贪心地</b>挑：按和答案的重合度从高到低试，加上后重合度变高才留下。</p>
      <div className="ld-row">
        <button className="ld-btn" disabled={k === 0} onClick={() => setK(0)}>重来</button>
        <button className="ld-btn ld-btn-main" disabled={k === steps.length} onClick={() => setK(k + 1)}>试下一块</button>
      </div>
      <p className={`ld-feedback ${!cur ? 'is-info' : cur.take ? 'is-good' : 'is-bad'}`} aria-live="polite">
        {!cur ? '点“试下一块”开始。' : cur.take ? `加上“${cur.zh}”，重合度升到 ${cur.after.toFixed(2)}，留下这个格子。`
          : `加上“${cur.zh}”不能让重合度变高（${cur.id === 'wing' ? '翅膀已经被身体盖住了' : '它不属于小鸟'}），不要。`}
      </p>
      <p className="ld-text">留下的格子词：{chosen.length ? chosen.map(id => { const p = PARTS.find(x => x.id === id)!; const [r, c] = cellOf(p.seed[0], p.seed[1]); return <Tok key={id} tone="green">&lt;grid{r},{c}&gt;</Tok>; }) : '（还没有）'}</p>
      <p className="ld-text ld-muted">这一步不需要训练，全自动，所以能把大量分割数据转成训练用的格子词。</p>
    </div>
  </div>;
}

/* ---------------- g06: offset tokens ---------------- */
const OFFS: [number, number][] = [[-1, -1], [-1, 0], [-1, 1], [0, -1], [0, 0], [0, 1], [1, -1], [1, 0], [1, 1]];
export function G06Offset(_: WidgetProps) {
  const [off, setOff] = useState<[number, number] | 'del'>([0, 0]);
  const base: [number, number] = [5, 9];
  const [bx, by] = cellCenter(base[0], base[1]);
  const half = CELL / 2;
  const pos = off === 'del' ? null : [bx + off[1] * half, by + off[0] * half];
  return <div className="ld-page ld-split">
    <Bird size={600} grid label="一个格子点和它的九种偏移">
      {OFFS.map(([du, dv]) => <circle key={`${du}${dv}`} cx={bx + dv * half} cy={by + du * half} r="9" fill="none" stroke={C.blue} strokeWidth="3" />)}
      <Dot x={bx} y={by} color={C.red} r={14} />
      {pos && <><line x1={bx} y1={by} x2={pos[0]} y2={pos[1]} stroke={C.blue} strokeWidth="6" /><Dot x={pos[0]} y={pos[1]} color={C.green} r={16} /></>}
      {off === 'del' && <g stroke={C.red} strokeWidth="8"><line x1={bx - 26} y1={by - 26} x2={bx + 26} y2={by + 26} /><line x1={bx + 26} y1={by - 26} x2={bx - 26} y2={by + 26} /></g>}
    </Bird>
    <div className="ld-col">
      <p className="ld-text">格子越细越准，可 32 × 32 换成 64 × 64，词表要从 1024 个涨到 4096 个。GETok 改用<b>偏移词</b>：让红点往八个方向挪半格，或者删掉它。点一个按钮试试：</p>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 170px)', gap: 8 }}>
        {OFFS.map(([du, dv]) => <button key={`${du}${dv}`} style={{ fontSize: 22, padding: '2px 8px' }} className={`ld-chip ${off !== 'del' && off[0] === du && off[1] === dv ? 'is-on' : ''}`} onClick={() => setOff([du, dv])}>&lt;OFF{dv},{du}&gt;</button>)}
      </div>
      <button className={`ld-chip ${off === 'del' ? 'is-on' : ''}`} style={{ width: 526 }} onClick={() => setOff('del')}>&lt;DELETE&gt;（删掉这个点）</button>
      <p className="ld-feedback is-good">一共只加 9 个偏移词和 1 个删除词。1024 + 10 个词，就能达到 64 × 64 的精度，比直接加 3072 个格子词省得多。</p>
    </div>
  </div>;
}

/* ---------------- g07: propose and refine ---------------- */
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
  const [refined, setRefined] = useState(false);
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
  return <div className="ld-page ld-split">
    <Bird size={600} grid label="先用格子词粗定位，再用偏移词修正">
      {pts.map((p, i) => <g key={i}>
        <Dot x={p.x} y={p.y} color={refined ? 'rgba(196,63,82,.45)' : C.red} r={15} />
        {refined && p.fx !== null && (p.fx !== p.x || p.fy !== p.y) && <line x1={p.x} y1={p.y} x2={p.fx} y2={p.fy!} stroke={C.blue} strokeWidth="6" />}
        {refined && p.fx !== null && <Dot x={p.fx} y={p.fy!} color={C.green} r={15} />}
        {refined && p.fx === null && <g stroke={C.red} strokeWidth="7"><line x1={p.x - 22} y1={p.y - 22} x2={p.x + 22} y2={p.y + 22} /><line x1={p.x + 22} y1={p.y - 22} x2={p.x - 22} y2={p.y + 22} /></g>}
      </g>)}
    </Bird>
    <div className="ld-col">
      <p className="ld-text">第一轮，模型用格子词说出 7 个点（红色）：有的在鸟身上，有的落在边缘外，有的落错了地方。第二轮，模型回头检查自己的答案，给每个点配一个偏移词：</p>
      <div className="ld-row">
        <button className={`ld-btn ${refined ? '' : 'ld-btn-main'}`} onClick={() => setRefined(false)}>第一轮：粗定位</button>
        <button className={`ld-btn ${refined ? 'ld-btn-main' : ''}`} onClick={() => setRefined(true)}>第二轮：用偏移词修正</button>
      </div>
      <p className={`ld-feedback ${refined ? 'is-good' : 'is-bad'}`} aria-live="polite">{refined
        ? `挪准了 ${kept.filter(p => p.fx !== p.x || p.fy !== p.y).length} 个，删掉了 ${pts.length - kept.length} 个，留下的 ${kept.length} 个点中有 ${hit1} 个落在小鸟身上。`
        : `只有 ${hit0}/${pts.length} 个点落在小鸟身上，交给 SAM 会画出错误的轮廓。`}</p>
      <p className="ld-text">修正写在模型自己的回答里，例如 <Tok>&lt;offset&gt;&lt;seg&gt;&lt;OFF0,0&gt;&lt;OFF0,1&gt;…&lt;DELETE&gt;&lt;/seg&gt;&lt;/offset&gt;</Tok>：一次说不准，可以再改。</p>
    </div>
  </div>;
}

/* ---------------- g08: four regions for offset training data ---------------- */
const RNAME: Record<Region, string> = { inside: '内部', ring: '边缘外侧', far: '远处', hard: '难删的点' };
const RCOL: Record<Region, string> = { inside: C.green, ring: C.blue, far: '#9aa5b8', hard: C.red };
export function G08Regions(_: WidgetProps) {
  const [cell, setCell] = useState<[number, number]>([6, 3]);
  const res = classify(cell[0], cell[1]);
  const [x, y] = cellCenter(cell[0], cell[1]);
  const all = useMemo(() => { const m: Region[][] = []; for (let r = 0; r < N; r++) { m.push([]); for (let c = 0; c < N; c++) m[r].push(classify(r, c).region); } return m; }, []);
  const [show, setShow] = useState(false);
  return <div className="ld-page ld-split">
    <Bird size={600} grid label="点一个格子，看它在训练数据里该配哪个偏移词" onCell={(r, c) => setCell([r, c])}>
      {show && all.map((row, r) => row.map((g, c) => g !== 'far' ? <rect key={`${r}-${c}`} x={c * CELL + 4} y={r * CELL + 4} width={CELL - 8} height={CELL - 8} fill={RCOL[g]} opacity=".35" /> : null))}
      <rect x={cell[1] * CELL} y={cell[0] * CELL} width={CELL} height={CELL} fill="none" stroke={RCOL[res.region]} strokeWidth="7" />
      <Dot x={x} y={y} color={RCOL[res.region]} r={14} />
    </Bird>
    <div className="ld-col">
      <p className="ld-text">偏移词也需要训练数据。作者按格子点和物体边界的远近，把它分成四类，每类配一个标准答案。点图上的格子：</p>
      <p className="ld-em" style={{ color: RCOL[res.region] }} aria-live="polite">{RNAME[res.region]} → {res.off === 'del' ? '<DELETE>' : `<OFF${res.off[1]},${res.off[0]}>`}</p>
      <p className="ld-text">{{
        inside: '在物体内部、位置稳定：不用动。',
        ring: '紧贴物体边界的外侧：往物体方向挪半格。',
        far: '离物体很远：删掉。',
        hard: '靠近容易混淆的东西（这里是虫子）：也要删掉。',
      }[res.region]}</p>
      <label className="ld-check ld-text"><input type="checkbox" checked={show} onChange={() => setShow(!show)} />显示全部格子的分类</label>
      <p className="ld-text ld-muted">训练时多采“内部”和“边缘外侧”这两类，因为修正主要发生在边界附近。</p>
    </div>
  </div>;
}

