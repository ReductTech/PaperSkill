import React, { useState } from 'react';
import type { WidgetProps } from './registry';
import { SymbolHint } from '../components/SymbolHint';
import { Bars, C, Chips } from './gk-kit';
import { DRIVE, GRID, LANE, REC, RES_RL, RES_SFT } from './gk-data';

/* ---------------- g09: two-stage GRPO ---------------- */
export function G09Rl(_: WidgetProps) {
  const [stage, setStage] = useState<'s1' | 's2'>('s1');
  const [mp, setMp] = useState(11);
  const dens = 1 - Math.exp(-mp / 5) - 0.02 * mp;
  const W = 600, H = 220;
  const px = (m: number) => 40 + (m / 40) * (W - 60), py = (v: number) => H - 30 - (v / 0.8) * (H - 50);
  const curve = Array.from({ length: 41 }, (_, m) => `${m ? 'L' : 'M'}${px(m)} ${py(1 - Math.exp(-m / 5) - 0.02 * m)}`).join(' ');
  return <div className="ld-page ld-split-even">
    <div className="ld-col">
      <Chips label="GRPO 阶段" value={stage} onChange={setStage} options={[{ id: 's1', label: '阶段一：落点探索' }, { id: 's2', label: '阶段二：精修增益（200 步）' }]} />
      {stage === 's1' ? <ul className="ld-text">
        <li><b>格式与不重复</b>：规范输出 &lt;think&gt; / &lt;answer&gt;，惩罚复读</li>
        <li><b>掩码与框奖励</b>：SAM 掩码分段 IoU + 边界框 IoU 与角点 L1</li>
        <li><b>关键点密度</b>：既要落在目标上，又要避免点太少或堆太多</li>
      </ul> : <ul className="ld-text">
        <li><b>逐点奖惩</b>：挪进目标或删掉错点 +1，挪出目标 −1</li>
        <li><b>框与掩码净增益</b>：只有修正后 IoU 真的变高才给正向奖励</li>
        <li><b>防躺平机制</b>：防止模型偷懒全输出 &lt;OFF0,0&gt; 不挪动</li>
      </ul>}
      <p className="ld-feedback is-info">{stage === 's1' ? '二维网格拓扑平滑：探索相邻词元时位置只挪一格，GRPO 奖励信号不会剧烈抖动。'
        : '第二阶段仅训练 200 步，专门激励“有效纠错”，同时避免过度拟合。'}</p>
    </div>
    <div className="ld-col">
      {stage === 's1' ? <>
        <p className="ld-h">关键点数量密度奖励曲线</p>
        <p className="ld-formula"><SymbolHint meaning="1 − e^(−m/5)：鼓励多给有效点，但迅速饱和。">1 − e<sup>−m<sub>p</sub>/5</sup></SymbolHint> − <SymbolHint meaning="0.02·m：线性惩罚冗余点数。">0.02 m<sub>p</sub></SymbolHint></p>
        <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} role="img" aria-label="关键点数与密度奖励关系曲线">
          <line x1="40" y1={H - 30} x2={W - 20} y2={H - 30} stroke={C.line} strokeWidth="2" />
          <path d={curve} fill="none" stroke={C.blue} strokeWidth="5" />
          <circle cx={px(mp)} cy={py(dens)} r="12" fill={C.orange} stroke="#fff" strokeWidth="3" />
          {[0, 10, 20, 30, 40].map(m => <text key={m} x={px(m)} y={H - 6} fontSize="20" textAnchor="middle" fill={C.muted}>{m}</text>)}
        </svg>
        <label className="ld-row ld-text"><span>m<sub>p</sub> = {mp}</span>
          <input type="range" min={1} max={40} value={mp} onChange={e => setMp(Number(e.target.value))} style={{ flex: 1, accentColor: 'var(--blue)', height: 34 }} aria-valuetext={`${mp} 个点`} />
          <b className="ld-orange">{dens.toFixed(2)}</b></label>
        <p className="ld-small ld-muted">在 11–12 个点附近达到峰值：太少撑不起轮廓，太多增加推理冗余。</p>
      </> : <>
        <p className="ld-h">多轮自修正对话流</p>
        <div className="ld-card"><b>Turn 1 · 粗提议</b><span className="ld-small">用户：“分割目标” → 模型输出 &lt;box&gt;…&lt;seg&gt;…（grid token）</span></div>
        <div className="ld-card is-new"><b className="ld-green">Turn 2 · 自我纠错</b><span className="ld-small">系统回传上轮预测 → 模型输出 &lt;offset&gt;…&lt;/offset&gt; 修正偏点并剔除错点</span></div>
      </>}
    </div>
  </div>;
}

/* ---------------- g10: RES results with clickable per-split breakdown ---------------- */
export function G10Res(_: WidgetProps) {
  const [mode, setMode] = useState<'sft' | 'rl'>('rl');
  const rows = mode === 'sft' ? RES_SFT : RES_RL;
  const [sel, setSel] = useState<string>('GETok-R1');
  const activeRow = rows.find(r => r.name === sel) || rows[rows.length - 1];

  return <div className="ld-page" style={{ gridTemplateColumns: '740px minmax(0, 1fr)' }}>
    <div className="ld-col">
      <p className="ld-small ld-muted">点击任意模型行，在右侧查看 ReasonSeg 与 RefCOCO 子集拆分得分：</p>
      {rows.map(r => {
        const isOurs = r.name.startsWith('GETok');
        const active = r.name === activeRow.name;
        const pct = ((r.avg - 58) / 17) * 100;
        return <button key={r.name} className={`ld-card ld-click ${active ? 'is-active' : ''}`} style={{ padding: '10px 14px', textAlign: 'left' }} onClick={() => setSel(r.name)}>
          <div className="ld-row" style={{ justifyContent: 'space-between' }}>
            <b style={{ color: isOurs ? C.green : C.ink }}>{r.name}</b>
            <b style={{ color: isOurs ? C.green : C.ink }}>{r.avg.toFixed(1)}</b>
          </div>
          <div style={{ height: 11, background: '#edf1f7', borderRadius: 999, overflow: 'hidden' }}>
            <div className="ld-bar" style={{ width: `${Math.max(6, pct)}%`, height: '100%', background: isOurs ? (r.name.includes('仅网格') ? '#7fb99a' : C.green) : '#9aa5b8', borderRadius: 999 }} />
          </div>
        </button>;
      })}
    </div>
    <div className="ld-col">
      <Chips label="训练方式" value={mode} onChange={m => { setMode(m); setSel(m === 'rl' ? 'GETok-R1' : 'GETok-SFT'); }}
        options={[{ id: 'sft', label: 'SFT 监督微调' }, { id: 'rl', label: 'RL 强化学习' }]} />
      <div className="ld-card is-new">
        <b>{activeRow.name} · 子集拆分（表 1）</b>
        <table className="ld-table"><tbody>
          <tr><td>ReasonSeg val / test</td><td className="num">{activeRow.rs[0]} / {activeRow.rs[1]}</td></tr>
          <tr><td>RefCOCO val</td><td className="num">{activeRow.rc}</td></tr>
          <tr><td>RefCOCO+ val</td><td className="num">{activeRow.rcp}</td></tr>
          <tr><td>RefCOCOg val</td><td className="num">{activeRow.rcg}</td></tr>
          <tr className="is-on"><td>组内均值</td><td className="num">{activeRow.avg}</td></tr>
        </tbody></table>
      </div>
      <p className="ld-feedback is-good" aria-live="polite">{mode === 'sft'
        ? 'GETok-SFT 均分 68.2（较 Qwen2.5-VL-7B +2.5），偏移词元贡献 +1.0，且无需额外 Mask Decoder。'
        : 'GETok-R1 均分 72.7 登顶同类 RL 方法，偏移精修再贡献 +1.5。'}</p>
    </div>
  </div>;
}

/* ---------------- g11: REC results (Acc@0.5 vs Acc@0.8) ---------------- */
export function G11Rec(_: WidgetProps) {
  const [m, setM] = useState<'a08' | 'a05'>('a08');
  return <div className="ld-page" style={{ gridTemplateColumns: '760px minmax(0, 1fr)' }}>
    <Bars label="指代定位平均准确率" max={m === 'a05' ? 90 : 74} min={m === 'a05' ? 80 : 68} width={760} labelW={280} rowH={62}
      rows={REC[m].map(r => ({ label: r.name, v: r.v, color: r.name.startsWith('GETok') ? (r.name.includes('仅网格') ? '#7fb99a' : C.green) : '#9aa5b8', strong: r.name === 'GETok-SFT' }))} />
    <div className="ld-col">
      <Chips label="判对阈值" value={m} onChange={setM} options={[{ id: 'a05', label: '宽松 Acc@0.5' }, { id: 'a08', label: '严格 Acc@0.8' }]} />
      <div className="ld-row ld-wrap">
        <span className="ld-badge is-good">较底座 {m === 'a08' ? '+1.9' : '+1.6'}</span>
        <span className="ld-badge is-info">偏移词贡献 {m === 'a08' ? '+1.0' : '+0.4'}</span>
      </div>
      <p className="ld-feedback is-good" aria-live="polite">{m === 'a05'
        ? '在宽松 IoU≥0.5 下各强基线分数接近（86–88），GETok 仍领先底座 1.6 分。'
        : '切到严格 IoU≥0.8 时，粗网格的定位误差立刻显形——加入 10 个偏移词元直接拉高 1.0 分，总计领先底座 1.9 分！'}</p>
      <p className="ld-small ld-muted">统计口径为 RefCOCO / RefCOCO+ / RefCOCOg 共 8 个划分的平均准确率（表 2）。</p>
    </div>
  </div>;
}

/* ---------------- g12: Pareto Frontier Scatter Plot ---------------- */
export function G12Resolution(_: WidgetProps) {
  const [g, setG] = useState<(typeof GRID)[number]['id']>('32o');
  const cur = GRID.find(x => x.id === g)!;
  // X = avg tokens per mask (4..16), Y = REC Acc@0.8 (68..73.5)
  const sx = (len: number) => 76 + ((len - 4) / 12) * 510;
  const sy = (rec: number) => 270 - ((rec - 68) / 5.5) * 216;

  return <div className="ld-page" style={{ gridTemplateColumns: '660px minmax(0, 1fr)' }}>
    <div className="ld-col">
      <p className="ld-h">帕累托前沿：序列开销 vs 严格定位精度（点击气泡）</p>
      <svg viewBox="0 0 640 330" width="640" height="330" role="img" aria-label="四种网格配置的帕累托散点图">
        <rect x="76" y="34" width="510" height="236" fill="#f9fbff" stroke={C.line} strokeWidth="2" rx="10" />
        <text x="92" y="58" fontSize="18" fontWeight="700" fill={C.green}>↖ 帕累托最优区：更短序列 + 更高精度</text>
        <text x="330" y="310" textAnchor="middle" fontSize="18" fill={C.muted}>每个掩码平均输出 token 数（越少越快）→</text>
        <text x="24" y="152" textAnchor="middle" fontSize="18" fill={C.muted} transform="rotate(-90 24 152)">REC Acc@0.8（越高越准）→</text>
        {GRID.map(item => {
          const x = sx(item.len);
          const y = sy(item.rec);
          const active = item.id === g;
          const isBest = item.id === '32o';
          const col = isBest ? C.green : item.id === '64' ? C.red : C.blue;
          const r = item.vocab >= 4000 ? 34 : item.vocab >= 1000 ? 22 : 15;
          return <g key={item.id} className="ld-click" onClick={() => setG(item.id)}>
            <circle cx={x} cy={y} r={r} fill={col} opacity={active ? 0.9 : 0.45} stroke={active ? C.ink : '#fff'} strokeWidth={active ? 4 : 2} />
            <text x={x} y={y + 6} textAnchor="middle" fontSize="17" fontWeight="800" fill="#fff">{item.rec}</text>
            <text x={x} y={y - r - 8} textAnchor="middle" fontSize="17" fontWeight="700" fill={col}>{item.name}</text>
          </g>;
        })}
      </svg>
      <p className="ld-small ld-muted">气泡面积反映新增词表规模（256 → 1024 → 4096）。</p>
    </div>
    <div className="ld-col">
      <div className={`ld-card ${g === '32o' ? 'is-new' : 'is-active'}`}>
        <div className="ld-row" style={{ justifyContent: 'space-between' }}>
          <b className="ld-h">{cur.name}</b>
          <span className={`ld-badge ${g === '32o' ? 'is-good' : 'is-info'}`}>+{cur.vocab} 词表</span>
        </div>
        <table className="ld-table"><tbody>
          <tr><td>每掩码平均 token 数</td><td className="num">{cur.len}</td></tr>
          <tr className="is-on"><td>REC 严格定位（Acc@0.8）</td><td className="num">{cur.rec}</td></tr>
          <tr className="is-on"><td>RES 指代分割（gIoU）</td><td className="num">{cur.res}</td></tr>
        </tbody></table>
      </div>
      <p className="ld-feedback is-good">32×32 + 10 个偏移词在精度（72.6 vs 71.2）、词表规模（1/4）和序列长度（9.2 vs 14.6）三个维度上全面碾压 64×64。</p>
    </div>
  </div>;
}

/* ---------------- g13: 7-task Driving Dumbbell Plot + Lane table ---------------- */
export function G13Drive(_: WidgetProps) {
  const [t, setT] = useState<(typeof DRIVE)[number]['id']>('color');
  const d = DRIVE.find(x => x.id === t)!;
  const xOf = (v: number) => 220 + ((v - 55) / 45) * 480; // 55..100

  return <div className="ld-page" style={{ gridTemplateColumns: '760px minmax(0, 1fr)' }}>
    <svg viewBox="0 0 760 440" width="760" height="440" role="img" aria-label="自动驾驶七项视觉理解任务哑铃对比图">
      {[60, 70, 80, 90, 100].map(tk => <g key={tk}>
        <line x1={xOf(tk)} y1="32" x2={xOf(tk)} y2="404" stroke="#edf1f7" strokeWidth="2" />
        <text x={xOf(tk)} y="430" textAnchor="middle" fontSize="17" fill={C.muted}>{tk}%</text>
      </g>)}
      <circle cx="230" cy="16" r="7" fill="#9aa5b8" /><text x="246" y="22" fontSize="18" fill={C.muted}>画框视觉提示</text>
      <circle cx="400" cy="16" r="7" fill={C.green} /><text x="416" y="22" fontSize="18" fill={C.green} fontWeight="700">GETok 空间词元</text>
      {DRIVE.map((row, idx) => {
        const y = 66 + idx * 52;
        const active = row.id === t;
        const diff = (row.ours - row.base).toFixed(2);
        return <g key={row.id} className="ld-click" onClick={() => setT(row.id)}>
          <rect x="6" y={y - 20} width="748" height="42" rx="10" fill={active ? '#eef3fb' : 'transparent'} />
          <text x="206" y={y + 7} textAnchor="end" fontSize="19" fontWeight={active ? 800 : 600} fill={active ? C.blue : C.ink}>{row.name}</text>
          <line x1={xOf(row.base)} y1={y} x2={xOf(row.ours)} y2={y} stroke={C.green} strokeWidth={active ? 7 : 4} strokeLinecap="round" />
          <circle cx={xOf(row.base)} cy={y} r="7" fill="#9aa5b8" />
          <circle cx={xOf(row.ours)} cy={y} r={active ? 10 : 8} fill={C.green} />
          <text x={xOf(row.ours) + 12} y={y + 6} fontSize="17" fontWeight="700" fill={C.green}>+{diff}</text>
        </g>;
      })}
    </svg>
    <div className="ld-col">
      <div className="ld-card is-active">
        <b>{d.name}</b>
        <p className="ld-text">画框提示 {d.base.toFixed(2)}% → GETok <b className="ld-green">{d.ours.toFixed(2)}%</b>（+{(d.ours - d.base).toFixed(2)}）</p>
      </div>
      <div className="ld-card">
        <b>车道线折线检测（表 5）</b>
        <table className="ld-table"><thead><tr><th>方法</th><th className="num">P</th><th className="num">R</th><th className="num">F1</th></tr></thead>
          <tbody><tr><td>坐标法</td>{LANE.coords.map((v, i) => <td key={i} className="num">{v.toFixed(2)}</td>)}</tr>
            <tr className="is-on"><td>GETok</td>{LANE.getok.map((v, i) => <td key={i} className="num">{v.toFixed(2)}</td>)}</tr></tbody></table>
      </div>
      <p className="ld-feedback is-good" aria-live="polite">7 项理解任务全线涨点，车道线召回率从 0.47 跃至 0.65（+0.18）。注：驾驶集为作者内部数据。</p>
    </div>
  </div>;
}

/* ---------------- g14: summary + 2-question intuition check ---------------- */
const CHAIN = [
  { k: '痛点', t: '文本坐标与一维编号序列长、破坏二维拓扑，导致分词失真与 RL 奖励震荡。' },
  { k: '网格词表', t: '扩展 32×32 个可学习 grid token，零架构改动统一 Point/Box/Polyline/Mask。' },
  { k: '偏移精修', t: '仅加 9 个半格偏移词与 1 个 <DELETE>，解锁两轮自修正并等效 64×64 分辨率。' },
  { k: '两阶段 GRPO', t: '先奖励落点与密度，再专门奖励修正净增益，防止模型偷懒不挪点。' },
  { k: '验证', t: 'RES 达 72.7、REC Acc@0.8 领先 1.9，且在精度与序列成本上全面胜过 64×64。' },
];
const QUIZ = [
  {
    q: 'Q1：为什么 GETok 不直接把网格从 32×32 加密到 64×64？',
    opts: ['64×64 无法被 SAM 识别', '64×64 会让词表暴涨 4 倍（4096）且每掩码序列拉长到 14.6 token，反而不如 32×32 + 10 偏移词准', '64×64 只能用于目标框'],
    ans: 1,
    exp: '正确！表 3 显示 32×32 + 10 偏移词仅用 1034 词表和 9.2 token 就反超了 64×64 的精度。',
  },
  {
    q: 'Q2：两阶段 GRPO 的第二阶段为什么要专门奖励“修正后的 IoU 净增益”？',
    opts: ['为了加快前向推理速度', '防止模型偷懒对所有点输出 <OFF0,0> 躺平不动', '因为第二阶段不使用 SAM'],
    ans: 1,
    exp: '正确！若奖励设计不当，模型会倾向保持原位不挪动；专门激励净增益才能练出有效的自我纠错。',
  },
];

export function G14Summary(_: WidgetProps) {
  const [tab, setTab] = useState<'chain' | 'quiz'>('chain');
  const [k, setK] = useState(0);
  const [qi, setQi] = useState(0);
  const [pick, setPick] = useState<number | null>(null);
  const curQ = QUIZ[qi];

  return <div className="ld-page" style={{ gridTemplateColumns: '340px minmax(0, 1fr)' }}>
    <div className="ld-col">
      <Chips label="复盘模式" value={tab} onChange={v => { setTab(v); setPick(null); }}
        options={[{ id: 'chain', label: '五步闭环' }, { id: 'quiz', label: '随堂自测' }]} />
      {tab === 'chain' ? <div className="ld-col" style={{ gap: 10 }}>
        {CHAIN.map((c, i) => <button key={c.k} className={`ld-btn ${i === k ? 'ld-btn-main' : ''}`} onClick={() => setK(i)}>{i + 1}. {c.k}</button>)}
      </div> : <div className="ld-col" style={{ gap: 10 }}>
        {QUIZ.map((q, i) => <button key={q.q} className={`ld-btn ${qi === i ? 'ld-btn-main' : ''}`} onClick={() => { setQi(i); setPick(null); }}>第 {i + 1} 题</button>)}
      </div>}
    </div>
    <div className="ld-col">
      {tab === 'chain' ? <>
        <p className="ld-h" aria-live="polite">{CHAIN[k].t}</p>
        <p className="ld-feedback is-good">一句话总结：把二维空间直接写进词表（32×32 grid token），再用 10 个 offset / &lt;DELETE&gt; 词元实现“先粗落点、再自纠错”，不改模型架构就拿下精度与效率双赢。</p>
        <div className="ld-card"><b>应用边界</b><p className="ld-small ld-muted">精细掩码仍依赖现成 SAM；RL 仅在 REC / RES / 推理分割上验证；驾驶集为内部数据。</p></div>
      </> : <>
        <p className="ld-h">{curQ.q}</p>
        <div className="ld-col" style={{ gap: 10 }}>
          {curQ.opts.map((opt, idx) => {
            const cls = pick === null ? '' : idx === curQ.ans ? 'is-right' : idx === pick ? 'is-wrong' : '';
            return <button key={opt} className={`ld-quiz-opt ${cls}`} onClick={() => setPick(idx)}>{String.fromCharCode(65 + idx)}. {opt}</button>;
          })}
        </div>
        {pick !== null && <p className={`ld-feedback ${pick === curQ.ans ? 'is-good' : 'is-bad'}`} aria-live="polite">{pick === curQ.ans ? curQ.exp : `再想想：${curQ.exp}`}</p>}
      </>}
    </div>
  </div>;
}
