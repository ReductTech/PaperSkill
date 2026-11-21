import React, { useState } from 'react';
import type { WidgetProps } from './registry';
import { SymbolHint } from '../components/SymbolHint';
import { Bars, C, Chips } from './gk-kit';
import { DRIVE, GRID, LANE, REC, RES_RL, RES_SFT } from './gk-data';

/* ---------------- g09: two-stage RL ---------------- */
export function G09Rl(_: WidgetProps) {
  const [stage, setStage] = useState<'s1' | 's2'>('s1');
  const [mp, setMp] = useState(4);
  const dens = 1 - Math.exp(-mp / 5) - 0.02 * mp;
  const W = 600, H = 230;
  const px = (m: number) => 40 + (m / 40) * (W - 60), py = (v: number) => H - 30 - (v / 0.8) * (H - 50);
  const curve = Array.from({ length: 41 }, (_, m) => `${m ? 'L' : 'M'}${px(m)} ${py(1 - Math.exp(-m / 5) - 0.02 * m)}`).join(' ');
  return <div className="ld-page ld-split-even">
    <div className="ld-col">
      <p className="ld-text">监督训练之后，再用强化学习（GRPO）让模型自己试、按奖励改进。分两步：</p>
      <Chips label="阶段" value={stage} onChange={setStage} options={[{ id: 's1', label: '第一步：奖励选对格子' }, { id: 's2', label: '第二步：奖励改得更好' }]} />
      {stage === 's1' ? <ul className="ld-text">
        <li>格式：思考写在 &lt;think&gt; 里，答案写在 &lt;answer&gt; 里</li>
        <li>不重复：同一句话不能反复说</li>
        <li>轮廓：把点交给 SAM 画轮廓，和答案重合越多越好</li>
        <li>方框：和答案方框重合越多、角点越近越好</li>
        <li>关键点：点要落在物体上，数量不能太少也不能太多</li>
      </ul> : <ul className="ld-text">
        <li>格式：偏移词写在 &lt;offset&gt; 里</li>
        <li>逐点打分：挪进物体或正确删除 +1，挪出物体 −1</li>
        <li>方框：修正后方框重合度变高才给分</li>
        <li>轮廓：修正后重合度提高越多，分越高</li>
      </ul>}
      <p className="ld-feedback is-info">{stage === 's1' ? '二维格子里，词换成相邻的格子，位置也只挪一格，奖励变化平稳，模型试错更有效。'
        : '作者发现奖励设计不好时，模型干脆不挪任何点。所以第二步专门奖励“真的改对了”。这一步只训练 200 步，防止过拟合。'}</p>
    </div>
    <div className="ld-col">
      {stage === 's1' ? <>
        <p className="ld-h">关键点数量的奖励</p>
        <p className="ld-formula"><SymbolHint meaning="1 − e^(−m/5)：点越多分越高，但很快饱和，防止只给一两个点。">1 − e<sup>−m<sub>p</sub>/5</sup></SymbolHint> − <SymbolHint meaning="0.02·m：每多一个点扣一点分，防止点给得太多。">0.02 m<sub>p</sub></SymbolHint></p>
        <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} role="img" aria-label="点数与密度奖励的关系">
          <line x1="40" y1={H - 30} x2={W - 20} y2={H - 30} stroke={C.line} strokeWidth="2" />
          <path d={curve} fill="none" stroke={C.blue} strokeWidth="5" />
          <circle cx={px(mp)} cy={py(dens)} r="12" fill={C.orange} stroke="#fff" strokeWidth="3" />
          {[0, 10, 20, 30, 40].map(m => <text key={m} x={px(m)} y={H - 6} fontSize="22" textAnchor="middle" fill={C.muted}>{m}</text>)}
        </svg>
        <label className="ld-row ld-text"><span><SymbolHint meaning="m_p：模型给出的关键点个数。">m<sub>p</sub></SymbolHint> = {mp}</span>
          <input type="range" min={1} max={40} value={mp} onChange={e => setMp(Number(e.target.value))} style={{ flex: 1, accentColor: 'var(--blue)', height: 36 }} aria-valuetext={`${mp} 个点`} />
          <b className="ld-orange">{dens.toFixed(2)}</b></label>
        <p className="ld-text ld-muted">大约 11–12 个点时这一项最高：太少说不清形状，太多又浪费。</p>
      </> : <>
        <p className="ld-h">两轮对话</p>
        <div className="ld-card"><b>第一轮</b><span className="ld-text">“请分割……” → 模型给出 &lt;box&gt;…&lt;seg&gt;…（格子词）</span></div>
        <div className="ld-card is-new"><b className="ld-green">第二轮</b><span className="ld-text">“你上次的预测是……，请用偏移词修正。” → 模型给出 &lt;offset&gt;…&lt;/offset&gt;</span></div>
      </>}
    </div>
  </div>;
}

/* ---------------- g10: RES results ---------------- */
export function G10Res(_: WidgetProps) {
  const [mode, setMode] = useState<'sft' | 'rl'>('rl');
  const rows = mode === 'sft' ? RES_SFT : RES_RL;
  return <div className="ld-page" style={{ gridTemplateColumns: '780px minmax(0, 1fr)' }}>
    <Bars label="分割任务平均分" max={76} min={55} width={780} labelW={330} rowH={60}
      rows={rows.map(r => ({ label: r.name, v: r.avg, color: r.name.startsWith('GETok') ? (r.name.includes('只用') ? '#7fb99a' : C.green) : '#9aa5b8', strong: r.name === 'GETok-SFT' || r.name === 'GETok-R1' }))} />
    <div className="ld-col">
      <Chips label="训练方式" value={mode} onChange={setMode} options={[{ id: 'sft', label: '监督训练' }, { id: 'rl', label: '强化学习' }]} />
      <p className="ld-text">任务是“按一句话分割出物体”，包括需要推理的 ReasonSeg 和 RefCOCO 系列，分数是几个测试集的平均。</p>
      <p className="ld-feedback is-good" aria-live="polite">{mode === 'sft'
        ? '监督训练版 68.2，比底座 Qwen2.5-VL-7B 高 2.5；加上偏移词比只用格子词高 1.0。不需要额外训练分割解码器。'
        : '强化学习版 72.7，是同类方法里最高的；加上偏移词比只用格子词高 1.5。'}</p>
      <p className="ld-text ld-muted">两组的平均分用的测试集不完全相同，组内比较更公平。</p>
    </div>
  </div>;
}

/* ---------------- g11: REC results ---------------- */
export function G11Rec(_: WidgetProps) {
  const [m, setM] = useState<'a05' | 'a08'>('a08');
  return <div className="ld-page" style={{ gridTemplateColumns: '780px minmax(0, 1fr)' }}>
    <Bars label="指代定位平均准确率" max={m === 'a05' ? 90 : 74} min={m === 'a05' ? 80 : 68} width={780} labelW={330} rowH={60}
      rows={REC[m].map(r => ({ label: r.name, v: r.v, color: r.name.startsWith('GETok') ? (r.name.includes('只用') ? '#7fb99a' : C.green) : '#9aa5b8', strong: r.name === 'GETok-SFT' }))} />
    <div className="ld-col">
      <Chips label="判对标准" value={m} onChange={setM} options={[{ id: 'a05', label: '宽松：重合 ≥ 0.5' }, { id: 'a08', label: '严格：重合 ≥ 0.8' }]} />
      <p className="ld-text">任务是“按一句话框出那一个东西”（RefCOCO、RefCOCO+、RefCOCOg 共 8 个测试集平均）。</p>
      <p className="ld-feedback is-good" aria-live="polite">{m === 'a05'
        ? '宽松标准下比底座高 1.6。大家分数都很高，差距不明显。'
        : '严格标准更能看出框得准不准：比底座高 1.9，其中偏移词贡献了 1.0。'}</p>
      <p className="ld-text ld-muted">RefCOCO 的句子比较简单，强化学习带来的额外提升比在推理分割上小。</p>
    </div>
  </div>;
}

/* ---------------- g12: grid resolution ---------------- */
export function G12Resolution(_: WidgetProps) {
  const [g, setG] = useState<(typeof GRID)[number]['id']>('32o');
  const cur = GRID.find(x => x.id === g)!;
  return <div className="ld-page ld-split-even">
    <div className="ld-col">
      <p className="ld-text">格子切多细？细了准，但词表变大、每个轮廓要写的词也变多。选一种设置：</p>
      <Chips label="格子设置" value={g} onChange={setG} options={GRID.map(x => ({ id: x.id, label: x.name }))} />
      <table className="ld-table"><tbody>
        <tr><td>新加的词</td><td className="num">{cur.vocab}</td></tr>
        <tr><td>每个轮廓平均写几个词</td><td className="num">{cur.len}</td></tr>
        <tr className="is-on"><td>指代定位（严格标准）</td><td className="num">{cur.rec}</td></tr>
        <tr className="is-on"><td>指代分割（gIoU）</td><td className="num">{cur.res}</td></tr>
      </tbody></table>
    </div>
    <div className="ld-col">
      <Bars label="四种设置的指代定位准确率" max={73} min={66} width={640} labelW={240} rowH={60}
        rows={GRID.map(x => ({ label: x.name, v: x.rec, color: x.id === g ? (x.id === '32o' ? C.green : C.orange) : '#b7c1d1', strong: x.id === g }))} />
      <p className="ld-feedback is-good">32 × 32 加 10 个偏移词，比 64 × 64 还准，词表只有它的四分之一，每个轮廓写的词也更少。</p>
    </div>
  </div>;
}

/* ---------------- g13: driving case study ---------------- */
export function G13Drive(_: WidgetProps) {
  const [t, setT] = useState<(typeof DRIVE)[number]['id']>('color');
  const d = DRIVE.find(x => x.id === t)!;
  return <div className="ld-page ld-split-even">
    <div className="ld-col">
      <p className="ld-text">换到自动驾驶场景：用格子词指出“哪一块”（路牌、障碍物、车道），再问它的状态。对照组用画在图上的框和线（视觉提示）。</p>
      <div className="ld-row ld-wrap" role="group" aria-label="任务">
        {DRIVE.map(x => <button key={x.id} className={`ld-chip ${t === x.id ? 'is-on' : ''}`} aria-pressed={t === x.id} onClick={() => setT(x.id)}>{x.name}</button>)}
      </div>
      <Bars label={`${d.name} 准确率`} max={100} min={50} width={640} labelW={200} rowH={60} digits={2}
        rows={[{ label: '画框提示', v: d.base, color: '#9aa5b8' }, { label: 'GETok', v: d.ours, color: C.green, strong: true }]} />
    </div>
    <div className="ld-col">
      <p className="ld-h">车道线检测（折线）</p>
      <table className="ld-table"><thead><tr><th>方法</th><th className="num">精确率</th><th className="num">召回率</th><th className="num">F1</th></tr></thead>
        <tbody><tr><td>用坐标写</td>{LANE.coords.map((v, i) => <td key={i} className="num">{v.toFixed(2)}</td>)}</tr>
          <tr className="is-on"><td>GETok</td>{LANE.getok.map((v, i) => <td key={i} className="num">{v.toFixed(2)}</td>)}</tr></tbody></table>
      <p className="ld-feedback is-good" aria-live="polite">{d.name}：提高 {(d.ours - d.base).toFixed(2)}。车道线召回率从 0.47 升到 0.65，弯道尤其明显。</p>
      <p className="ld-text ld-muted">驾驶数据是作者的内部数据，外人无法复现。</p>
    </div>
  </div>;
}

/* ---------------- g14: summary ---------------- */
const CHAIN = [
  { k: '问题', t: '大模型一个词一个词往外写，用文字或一维编号写位置，词多、还丢了上下左右的关系。' },
  { k: '网格词', t: '把图切成 32 × 32 个格子，每个格子一个专用词；点、框、折线、轮廓都用它写。' },
  { k: '偏移词', t: '再加 9 个偏移词和 1 个删除词，先粗定位、再挪准或删掉，达到 64 × 64 的精度。' },
  { k: '训练', t: '监督训练之后用两步强化学习：先奖励选对格子，再奖励改得更好。' },
  { k: '效果', t: '分割平均 72.7、严格定位比底座高 1.9；32 × 32 加偏移词胜过 64 × 64。' },
];
export function G14Summary(_: WidgetProps) {
  const [k, setK] = useState(0);
  return <div className="ld-page" style={{ gridTemplateColumns: '320px minmax(0, 1fr)' }}>
    <div className="ld-col" role="group" aria-label="论证的五步">
      {CHAIN.map((c, i) => <button key={c.k} className={`ld-btn ${i === k ? 'ld-btn-main' : ''}`} aria-pressed={i === k} onClick={() => setK(i)}>{i + 1}. {c.k}</button>)}
    </div>
    <div className="ld-col">
      <p className="ld-h" aria-live="polite">{CHAIN[k].t}</p>
      <p className="ld-feedback is-good">一句话：给大模型一张“棋盘”，先落子（网格词），再挪半格或拿掉（偏移词），它就能用普通的说话方式准确指出图中位置。</p>
      <div className="ld-card"><b>使用时要注意</b>
        <p className="ld-text">轮廓最后由现成的 SAM 画出，边缘质量取决于 SAM；强化学习只在定位、分割和推理分割三类任务上验证过；驾驶实验用的是内部数据。</p></div>
    </div>
  </div>;
}
