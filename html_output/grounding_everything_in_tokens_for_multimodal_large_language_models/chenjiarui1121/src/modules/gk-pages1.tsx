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
      <p className={phase === 0 ? 'is-on' : ''}>① 任务：“请分割叼着虫子的小鸟”</p>
      <p className={phase === 1 ? 'is-on' : ''}>② {isNew ? '先说出几个格子：<grid i,j>' : '用文字写出一串坐标数字'}</p>
      <p className={`ld-cover-result ${phase >= 2 ? (isNew ? 'is-good' : 'is-bad') : ''}`}>
        {phase >= 2 ? (isNew ? '再用偏移词挪准、删掉落错的点' : '数字写错一位，点就飞到别处') : '③ 位置说得准吗？'}
      </p>
    </div>
  </div>;
}

/* ---------------- g01: four ways to write a location ---------------- */
const WAYS = [
  { id: 'text', name: '用文字写坐标', eg: '(12, 23), (23, 34)', len: 13, who: 'Qwen2.5-VL 等', con: '一个框要写十几个词元，数字是一位一位写的。' },
  { id: 'patch', name: '用图块编号', eg: '指向第几块图像块', len: 9, who: 'ClawMachine 等', con: '格子大小被视觉编码器定死，位置和纹理混在一起，长得像的东西容易认错位置。' },
  { id: 'bin', name: '一维分格词', eg: '<12><23><23><34>', len: 4, who: 'Pix2Seq 等', con: '每个数单独一个词，变短了；但这些词只按一条线排列，不知道上下左右。' },
  { id: 'grid', name: '二维网格词（GETok）', eg: '<grid0,1><grid1,2>', len: 2, who: '本文', con: '每个词就是图上的一个格子，自带行和列，一个框两个词。' },
] as const;
export function G01Ways(_: WidgetProps) {
  const [w, setW] = useState<(typeof WAYS)[number]['id']>('text');
  const way = WAYS.find(x => x.id === w)!;
  return <div className="ld-page ld-split-even">
    <div className="ld-col">
      <p className="ld-text">多模态大模型只会一个词一个词地往外写。要让它说出“鸟在哪”，就得先决定位置用什么词来写。同一个方框，四种写法：</p>
      <Chips label="写法" value={w} onChange={setW} options={WAYS.map(x => ({ id: x.id, label: x.name }))} />
      <div className={`ld-card ${w === 'grid' ? 'is-new' : 'is-old'}`}>
        <b>{way.name}<span className="ld-muted">（{way.who}）</span></b>
        <p className="ld-text">写出来是：<Tok tone={w === 'grid' ? 'green' : 'blue'}>{way.eg}</Tok></p>
        <p className="ld-text" aria-live="polite">{way.con}</p>
      </div>
    </div>
    <div className="ld-col">
      <p className="ld-h">写一个方框要用几个词元</p>
      <svg viewBox="0 0 700 300" width="640" height="274" role="img" aria-label="四种写法的词元数">
        {WAYS.map((x, i) => <g key={x.id}>
          <text x="270" y={i * 70 + 42} textAnchor="end" fontSize="24" fill={C.ink} fontWeight={x.id === w ? 800 : 400}>{x.name}</text>
          <rect className="ld-bar" x="286" y={i * 70 + 14} width={x.len * 26} height="40" rx="6" fill={x.id === w ? (x.id === 'grid' ? C.green : C.orange) : '#b7c1d1'} />
          <text x={286 + x.len * 26 + 12} y={i * 70 + 42} fontSize="24" fontWeight="800" fill={C.ink}>{x.id === 'text' || x.id === 'patch' ? '约 ' : ''}{x.len}</text>
        </g>)}
      </svg>
      <p className="ld-text ld-muted">数字取自论文图 2 的同一个例子。</p>
    </div>
  </div>;
}

/* ---------------- g02: digit-wise coordinates ---------------- */
export function G02Digits(_: WidgetProps) {
  const truth = 199;
  const [pred, setPred] = useState(200);
  const t = String(truth).padStart(3, '0').split(''), p = String(pred).padStart(3, '0').split('');
  const wrong = p.filter((d, i) => d !== t[i]).length;
  const dist = Math.abs(pred - truth);
  return <div className="ld-page ld-split-even">
    <div className="ld-col">
      <p className="ld-text">正确答案是横坐标 <b>199</b>。模型写坐标时，按数字一位一位地写，训练只检查每一位写没写对。拖动滑块，换一个预测值：</p>
      <label className="ld-row ld-text"><span>预测值</span>
        <input type="range" min={0} max={999} value={pred} onChange={e => setPred(Number(e.target.value))} style={{ flex: 1, accentColor: 'var(--blue)', height: 36 }} aria-valuetext={`${pred}`} />
        <b className="ld-em ld-blue">{pred}</b></label>
      <div className="ld-row ld-wrap">
        {[180, 199, 200, 999].map(v => <button key={v} className={`ld-chip ${pred === v ? 'is-on' : ''}`} onClick={() => setPred(v)}>{v}</button>)}
      </div>
    </div>
    <div className="ld-col">
      <div className="ld-row" style={{ gap: 20 }}>
        {p.map((d, i) => <div key={i} className="ld-card" style={{ alignItems: 'center', minWidth: 90, borderColor: d === t[i] ? C.green : C.red }}>
          <span className="ld-muted">第 {i + 1} 位</span><b className="ld-em" style={{ color: d === t[i] ? C.green : C.red }}>{d}</b><span className="ld-muted">答案 {t[i]}</span>
        </div>)}
      </div>
      <p className="ld-text">在图上差了 <b>{dist}</b>，按位比较错了 <b>{wrong}</b> 位。</p>
      <p className={`ld-feedback ${pred === 200 || pred === 999 ? 'is-bad' : 'is-info'}`} aria-live="polite">
        {pred === 200 ? '只差 1，三位却全错，训练会狠狠惩罚它。' : pred === 999 ? '差了 800，却只错了一位，训练反而罚得轻。' : '写文字坐标时，“写错几位”和“在图上差多远”对不上。'}
      </p>
    </div>
  </div>;
}

/* ---------------- g03: grid tokens ---------------- */
export function G03Grid(_: WidgetProps) {
  const [cell, setCell] = useState<[number, number]>([5, 10]);
  const [r, c] = cell;
  const [cx, cy] = cellCenter(r, c);
  const nb: [number, number, string][] = [[r - 1, c, '上'], [r + 1, c, '下'], [r, c - 1, '左'], [r, c + 1, '右']];
  return <div className="ld-page ld-split">
    <Bird size={600} grid label="把图切成方格，点一个格子" onCell={(rr, cc) => setCell([rr, cc])}>
      <rect x={c * CELL} y={r * CELL} width={CELL} height={CELL} fill="rgba(217,119,6,.35)" stroke={C.orange} strokeWidth="5" />
      {nb.filter(([a, b]) => a >= 0 && b >= 0 && a < N && b < N).map(([a, b]) => <rect key={`${a}-${b}`} x={b * CELL} y={a * CELL} width={CELL} height={CELL} fill="none" stroke={C.blue} strokeWidth="4" strokeDasharray="8 6" />)}
      <Dot x={cx} y={cy} color={C.orange} r={12} />
    </Bird>
    <div className="ld-col">
      <p className="ld-text">GETok 把整张图切成 n × n 个格子，每个格子在词表里配一个专用的词，写作 <Tok>&lt;grid 行,列&gt;</Tok>。点图上任意一个格子：</p>
      <p className="ld-em ld-orange" aria-live="polite">&lt;grid{r},{c}&gt;</p>
      <p className="ld-text">它的四个邻居：{nb.filter(([a, b]) => a >= 0 && b >= 0 && a < N && b < N).map(([a, b, d]) => <span key={d}>{d} <Tok tone="muted">&lt;grid{a},{b}&gt;</Tok> </span>)}</p>
      <p className="ld-feedback is-good">词本身就带着行号和列号：相邻的词就是相邻的格子，模型不用再从一串数字里猜位置。</p>
      <p className="ld-text ld-muted">为了看得清，这里画的是 16 × 16；论文用 32 × 32，共 1024 个格子词，不改模型结构，只扩充词表。</p>
    </div>
  </div>;
}

/* ---------------- g04: one vocabulary for point, box, polyline, mask ---------------- */
type F = 'point' | 'box' | 'line' | 'mask';
const tokOf = (x: number, y: number) => { const [r, c] = cellOf(x, y); return { r, c, s: `<grid${r},${c}>` }; };
export function G04Formats(_: WidgetProps) {
  const [f, setF] = useState<F>('mask');
  const head = tokOf(655, 360), tl = tokOf(150, 290), br = tokOf(800, 600);
  const line = [tokOf(60, 655), tokOf(500, 635), tokOf(940, 615)];
  const mask = ['body', 'head', 'tail', 'beak'].map(id => { const p = PARTS.find(x => x.id === id)!; return tokOf(p.seed[0], p.seed[1]); });
  const seq: Record<F, string> = {
    point: `小鸟的头 ${head.s}`,
    box: `<box>${tl.s}${br.s}</box>`,
    line: `<pl>${line.map(t => t.s).join('')}</pl>`,
    mask: `<seg>${mask.map(t => t.s).join('')}</seg>`,
  };
  const ctr = (t: { r: number; c: number }) => cellCenter(t.r, t.c);
  return <div className="ld-page ld-split">
    <Bird size={600} grid label="用格子词表示点、框、折线和轮廓" highlight={f === 'mask' ? ['body', 'head', 'tail', 'beak', 'wing'] : []}>
      {f === 'point' && <Dot x={ctr(head)[0]} y={ctr(head)[1]} color={C.orange} r={20} />}
      {f === 'box' && <rect x={tl.c * CELL} y={tl.r * CELL} width={(br.c - tl.c + 1) * CELL} height={(br.r - tl.r + 1) * CELL} fill="none" stroke={C.orange} strokeWidth="8" />}
      {f === 'line' && <polyline points={line.map(t => ctr(t).join(',')).join(' ')} fill="none" stroke={C.orange} strokeWidth="10" />}
      {f === 'line' && line.map((t, i) => <Dot key={i} x={ctr(t)[0]} y={ctr(t)[1]} color={C.orange} />)}
      {f === 'mask' && mask.map((t, i) => <Dot key={i} x={ctr(t)[0]} y={ctr(t)[1]} color={C.orange} />)}
    </Bird>
    <div className="ld-col">
      <Chips label="格式" value={f} onChange={setF} options={[{ id: 'point', label: '点' }, { id: 'box', label: '方框' }, { id: 'line', label: '折线' }, { id: 'mask', label: '轮廓（分割）' }]} />
      <p className="ld-text">模型输出：</p>
      <p className="ld-text" style={{ wordBreak: 'break-all' }}><Tok tone="orange">{seq[f]}</Tok></p>
      <p className="ld-feedback is-info" aria-live="polite">{{
        point: '一个点就是一个格子词。',
        box: '方框用左上角和右下角两个格子词，夹在 <box> 和 </box> 之间。',
        line: '折线（比如车道线）按顺序列出经过的格子。',
        mask: '轮廓写成几个落在物体上的关键格子，再交给 SAM 分割模型画出完整轮廓。',
      }[f]}</p>
      <p className="ld-text ld-muted">四种格式共用同一套词，模型结构不用为每种任务单独改。</p>
    </div>
  </div>;
}
