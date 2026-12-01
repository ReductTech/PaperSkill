import React, { useState } from 'react';
import type { WidgetProps } from './registry';
import { useCoverPlayback } from '../components/CoverPlayback';
import { Bird, C, CELL, Chips, Dot, N, PARTS, Tok, cellCenter, cellOf } from './gk-kit';

/* ---------------- cover ---------------- */
export function CoverCompare({ moduleId }: WidgetProps) {
  const { progress } = useCoverPlayback();
  const isNew = moduleId === 'newMethod';
  const phase = progress < 0.3 ? 0 : progress < 0.65 ? 1 : 2;
  const pts = [[470, 490], [655, 360], [230, 450], [812, 420]] as const;
  return <div className="ld-cover">
    <Bird size={300} grid={isNew} label="小鸟叼着虫子">
      {phase >= 1 && pts.map(([x, y], i) => {
        const [r, c] = cellOf(x, y); const [cx, cy] = cellCenter(r, c);
        const bad = i === 3;
        return isNew ? <g key={i}><Dot x={cx} y={cy} color={bad && phase >= 2 ? '#aab4c3' : C.red} r={20} />
          {phase >= 2 && !bad && <Dot x={x} y={y} color={C.green} r={16} />}</g>
          : <Dot key={i} x={x + (i % 2 ? 60 : -50)} y={y + 40} color={C.red} r={20} />;
      })}
    </Bird>
    <div className="ld-cover-side">
      <p className={phase === 0 ? 'is-on' : ''}>① 任务：“分割图中叼着虫子的小鸟”</p>
      <p className={phase === 1 ? 'is-on' : ''}>② {isNew ? '先输出二维网格词元：<grid i,j>' : '逐位输出坐标数字字符串'}</p>
      <p className={`ld-cover-result ${phase >= 2 ? (isNew ? 'is-good' : 'is-bad') : ''}`}>
        {phase >= 2 ? (isNew ? '再用 offset 精修位置、删去错点' : '错一位数字，落点直接跑偏') : '③ 位置表示够准、够省吗？'}
      </p>
    </div>
  </div>;
}

/* ---------------- g01: 4 spatial encoding cards + token sequence visualizer ---------------- */
const WAYS = [
  { id: 'text', name: '文本数字坐标', eg: '( 1 2 , 2 3 ) , ( 2 3 , 3 4 )', len: 13, who: 'Qwen2.5-VL 等', topo: '丢失二维拓扑', con: '一个框要拆成约 13 个字符 token，存在分词偏差与语法开销。' },
  { id: 'patch', name: '图像 Patch 索引', eg: '<p14><p15><p30>…', len: 9, who: 'ClawMachine 等', topo: '纹理与位置纠缠', con: '分辨率被视觉编码器写死，纹理相似的不同物体极易混淆。' },
  { id: 'bin', name: '一维分格词', eg: '<12> <23> <23> <34>', len: 4, who: 'Pix2Seq 等', topo: '仅保留一维序', con: '序列缩短到 4 token，但一维编号的微小变化无法平滑反映二维邻域。' },
  { id: 'grid', name: '二维网格词元', eg: '<grid0,1> <grid1,2>', len: 2, who: 'GETok（本文）', topo: '原生保留二维拓扑', con: '每个词元直接锚定图上一个二维格点，1 个框只需 2 个 token。' },
] as const;

export function G01Ways(_: WidgetProps) {
  const [w, setW] = useState<(typeof WAYS)[number]['id']>('grid');
  const way = WAYS.find(x => x.id === w)!;
  return <div className="ld-page ld-split-even">
    <div className="ld-col">
      <p className="ld-small ld-muted">点击任意一种空间编码方案，对比 token 序列与结构差异：</p>
      {WAYS.map(x => {
        const active = x.id === w;
        const isOurs = x.id === 'grid';
        return <button key={x.id} className={`ld-card ld-click ${active ? (isOurs ? 'is-new' : 'is-active') : ''}`} style={{ textAlign: 'left' }} onClick={() => setW(x.id)}>
          <div className="ld-row" style={{ justifyContent: 'space-between' }}>
            <b>{x.name} <span className="ld-small ld-muted">· {x.who}</span></b>
            <span className={`ld-badge ${isOurs ? 'is-good' : 'is-info'}`}>{x.id === 'text' || x.id === 'patch' ? '约 ' : ''}{x.len} token</span>
          </div>
          <div className="ld-row" style={{ gap: 6, flexWrap: 'wrap' }}>
            {Array.from({ length: x.len }, (_, i) => <span key={i} style={{ width: 22, height: 10, borderRadius: 4, background: active ? (isOurs ? C.green : C.orange) : '#cfd8e6' }} />)}
          </div>
        </button>;
      })}
    </div>
    <div className="ld-col">
      <div className={`ld-card ${w === 'grid' ? 'is-new' : 'is-old'}`}>
        <div className="ld-row" style={{ justifyContent: 'space-between' }}>
          <b className="ld-h">{way.name}</b>
          <span className={`ld-badge ${w === 'grid' ? 'is-good' : 'is-bad'}`}>{way.topo}</span>
        </div>
        <p className="ld-text">框输出示例：<Tok tone={w === 'grid' ? 'green' : 'blue'}>{way.eg}</Tok></p>
        <p className="ld-text" aria-live="polite">{way.con}</p>
      </div>
      <p className="ld-feedback is-info">核心取舍：序列越短、二维邻域越平滑，自回归生成越快，后续强化学习探索也越稳定（数据取自论文图 2）。</p>
    </div>
  </div>;
}

/* ---------------- g02: spatial ruler vs digit-wise CE loss paradox ---------------- */
export function G02Digits(_: WidgetProps) {
  const truth = 199;
  const [pred, setPred] = useState(200);
  const t = String(truth).padStart(3, '0').split('');
  const p = String(pred).padStart(3, '0').split('');
  const wrong = p.filter((d, i) => d !== t[i]).length;
  const dist = Math.abs(pred - truth);
  const rx = (v: number) => 40 + (v / 999) * 560;

  return <div className="ld-page ld-split-even">
    <div className="ld-col">
      <p className="ld-h">1D 空间尺：真值 x = 199 vs 预测值 {pred}</p>
      <svg viewBox="0 0 640 160" width="640" height="160" role="img" aria-label="真值与预测值在坐标轴上的真实距离">
        <line x1="40" y1="88" x2="600" y2="88" stroke={C.line} strokeWidth="6" strokeLinecap="round" />
        <line x1={rx(truth)} y1="88" x2={rx(pred)} y2="88" stroke={dist > 200 ? C.red : C.green} strokeWidth="8" />
        <circle cx={rx(truth)} cy="88" r="12" fill={C.green} />
        <text x={rx(truth)} y="58" textAnchor="middle" fontSize="20" fontWeight="800" fill={C.green}>真值 199</text>
        <circle cx={rx(pred)} cy="88" r="12" fill={C.orange} stroke="#fff" strokeWidth="3" />
        <text x={rx(pred)} y="132" textAnchor="middle" fontSize="20" fontWeight="800" fill={C.orange}>预测 {pred}</text>
      </svg>
      <label className="ld-row ld-text"><span>拖动预测值</span>
        <input type="range" min={0} max={999} value={pred} onChange={e => setPred(Number(e.target.value))} style={{ flex: 1, accentColor: 'var(--blue)', height: 34 }} aria-valuetext={`${pred}`} />
        <b className="ld-h ld-blue">{pred}</b></label>
      <div className="ld-row ld-wrap">
        {[[199, '199（精准）'], [200, '200（差 1 错 3 位）'], [999, '999（差 800 错 1 位）']].map(([v, lbl]) =>
          <button key={v as number} className={`ld-chip ${pred === v ? 'is-on' : ''}`} onClick={() => setPred(v as number)}>{lbl}</button>)}
      </div>
    </div>
    <div className="ld-col">
      <p className="ld-h">逐位字符比对（交叉熵视角）</p>
      <div className="ld-row" style={{ gap: 18 }}>
        {p.map((d, i) => <div key={i} className="ld-card" style={{ alignItems: 'center', flex: 1, borderColor: d === t[i] ? C.green : C.red }}>
          <span className="ld-small ld-muted">第 {i + 1} 位</span>
          <b className="ld-em" style={{ color: d === t[i] ? C.green : C.red }}>{d}</b>
          <span className="ld-small ld-muted">真值 {t[i]}</span>
        </div>)}
      </div>
      <div className="ld-card">
        <div className="ld-row" style={{ justifyContent: 'space-between' }}><span>真实空间偏差</span><b>{dist} / 999</b></div>
        <div style={{ height: 12, background: '#edf1f7', borderRadius: 999 }}><div className="ld-bar" style={{ width: `${(dist / 999) * 100}%`, height: '100%', background: dist > 200 ? C.red : C.green, borderRadius: 999 }} /></div>
        <div className="ld-row" style={{ justifyContent: 'space-between', marginTop: 6 }}><span>逐位错词惩罚</span><b>{wrong} / 3 位错</b></div>
        <div style={{ height: 12, background: '#edf1f7', borderRadius: 999 }}><div className="ld-bar" style={{ width: `${(wrong / 3) * 100}%`, height: '100%', background: wrong >= 2 ? C.red : C.orange, borderRadius: 999 }} /></div>
      </div>
      <p className={`ld-feedback ${pred === 200 || pred === 999 ? 'is-bad' : 'is-info'}`} aria-live="polite">
        {pred === 200 ? '空间上几乎贴着真值（只差 1），三位数字却全错，交叉熵狠狠重罚！' : pred === 999 ? '空间上飞出十万八千里（差 800），却只错了百位 1 个字符，交叉熵反而轻罚！' : '切换 200 和 999，直观感受数字分词为何与几何距离背道而驰。'}
      </p>
    </div>
  </div>;
}

/* ---------------- g03: interactive 2D grid lattice ---------------- */
export function G03Grid(_: WidgetProps) {
  const [cell, setCell] = useState<[number, number]>([5, 10]);
  const [r, c] = cell;
  const [cx, cy] = cellCenter(r, c);
  const nb: [number, number, string][] = [[r - 1, c, '上'], [r + 1, c, '下'], [r, c - 1, '左'], [r, c + 1, '右']];
  return <div className="ld-page ld-split">
    <Bird size={600} grid label="点击二维网格，查看对应的 grid token 与四邻域" onCell={(rr, cc) => setCell([rr, cc])}>
      <rect x={c * CELL} y={r * CELL} width={CELL} height={CELL} fill="rgba(217,119,6,.35)" stroke={C.orange} strokeWidth="5" />
      {nb.filter(([a, b]) => a >= 0 && b >= 0 && a < N && b < N).map(([a, b]) => <rect key={`${a}-${b}`} x={b * CELL} y={a * CELL} width={CELL} height={CELL} fill="rgba(39,68,110,.12)" stroke={C.blue} strokeWidth="4" strokeDasharray="8 6" />)}
      <Dot x={cx} y={cy} color={C.orange} r={12} />
    </Bird>
    <div className="ld-col">
      <p className="ld-text">点击左图任意格子，查看它在词表中对应的二维空间锚点 <Tok>&lt;grid i,j&gt;</Tok>：</p>
      <div className="ld-card is-active">
        <span className="ld-small ld-muted">当前选中锚点</span>
        <p className="ld-em ld-orange" aria-live="polite">&lt;grid{r},{c}&gt;</p>
      </div>
      <div className="ld-card">
        <b>原生二维四邻域（步长 = 1）</b>
        <div className="ld-row ld-wrap">{nb.filter(([a, b]) => a >= 0 && b >= 0 && a < N && b < N).map(([a, b, d]) => <span key={d} className="ld-small">{d} <Tok tone="muted">&lt;grid{a},{b}&gt;</Tok></span>)}</div>
      </div>
      <p className="ld-feedback is-good">相邻词元就是物理上相邻的格子，模型不再需要跨字符拼凑数字。论文默认 32 × 32（1024 个新词元），无需改动 LLM 架构。</p>
    </div>
  </div>;
}

/* ---------------- g04: unified vocabulary for 4 tasks ---------------- */
type F = 'point' | 'box' | 'line' | 'mask';
const tokOf = (x: number, y: number) => { const [r, c] = cellOf(x, y); return { r, c, s: `<grid${r},${c}>` }; };
export function G04Formats(_: WidgetProps) {
  const [f, setF] = useState<F>('mask');
  const head = tokOf(655, 360), tl = tokOf(150, 290), br = tokOf(800, 600);
  const line = [tokOf(60, 655), tokOf(500, 635), tokOf(940, 615)];
  const mask = ['body', 'head', 'tail', 'beak'].map(id => { const p = PARTS.find(x => x.id === id)!; return tokOf(p.seed[0], p.seed[1]); });
  const seq: Record<F, { text: string; count: number; desc: string }> = {
    point: { text: `小鸟头部 ${head.s}`, count: 1, desc: '指点任务只需输出 1 个 grid token。' },
    box: { text: `<box>${tl.s}${br.s}</box>`, count: 2, desc: '目标框用左上、右下 2 个 grid token 界定，比文本坐标省 6 倍以上长度。' },
    line: { text: `<pl>${line.map(t => t.s).join('')}</pl>`, count: 3, desc: '折线（如车道线）按空间顺序串出经过的格点。' },
    mask: { text: `<seg>${mask.map(t => t.s).join('')}</seg>`, count: 4, desc: '分割任务输出少量前景关键格点，再交由现成 SAM 还原精细掩码，无需训练额外 Mask Decoder。' },
  };
  const ctr = (t: { r: number; c: number }) => cellCenter(t.r, t.c);
  return <div className="ld-page ld-split">
    <Bird size={600} grid label="同一套 grid token 统一表示点、框、折线和分割掩码" highlight={f === 'mask' ? ['body', 'head', 'tail', 'beak', 'wing'] : []}>
      {f === 'point' && <Dot x={ctr(head)[0]} y={ctr(head)[1]} color={C.orange} r={20} />}
      {f === 'box' && <rect x={tl.c * CELL} y={tl.r * CELL} width={(br.c - tl.c + 1) * CELL} height={(br.r - tl.r + 1) * CELL} fill="none" stroke={C.orange} strokeWidth="8" />}
      {f === 'line' && <polyline points={line.map(t => ctr(t).join(',')).join(' ')} fill="none" stroke={C.orange} strokeWidth="10" />}
      {f === 'line' && line.map((t, i) => <Dot key={i} x={ctr(t)[0]} y={ctr(t)[1]} color={C.orange} />)}
      {f === 'mask' && mask.map((t, i) => <Dot key={i} x={ctr(t)[0]} y={ctr(t)[1]} color={C.orange} />)}
    </Bird>
    <div className="ld-col">
      <Chips label="定位格式" value={f} onChange={setF} options={[{ id: 'point', label: 'Point 点' }, { id: 'box', label: 'Box 框' }, { id: 'line', label: 'Polyline 折线' }, { id: 'mask', label: 'Mask 轮廓' }]} />
      <div className="ld-card is-active">
        <div className="ld-row" style={{ justifyContent: 'space-between' }}>
          <b>统一序列输出</b>
          <span className="ld-badge is-good">仅 {seq[f].count} 个空间词元</span>
        </div>
        <p className="ld-text" style={{ wordBreak: 'break-all' }}><Tok tone="orange">{seq[f].text}</Tok></p>
      </div>
      <p className="ld-feedback is-info" aria-live="polite">{seq[f].desc}</p>
      <p className="ld-small ld-muted">四种异构任务共享完全相同的词表与自回归解码方式，零架构魔改。</p>
    </div>
  </div>;
}
