import React, { useState } from 'react';
import type { WidgetProps } from './registry';
import { Bars, C, Chips, Kitchen } from './ld-kit';
import { ABL_MAIN, ABL_MORE, CAPTIONS, LMM, LVIS, TRANSFER } from './ld-data';

const METRIC = ['总指标 AP', '罕见类 APr', '常规类 APc', '高频类 APf'];
const M_COLORS = [C.blueHex, C.greenHex, C.orangeHex, C.purpleHex];

/* ---------------- p09: Interactive Slope Chart ---------------- */
export function P09Lvis(_: WidgetProps) {
  const [bb, setBb] = useState<'T' | 'B' | 'L'>('T');
  const [hi, setHi] = useState<number>(1); // highlight APr by default
  const d = LVIS[bb];
  const yOf = (v: number) => 430 - ((v - 25) / 36) * 370; // 25..61 -> 430..60
  const dAp = (d.ours[0] - d.base[0]).toFixed(1);
  const dR = (d.ours[1] - d.base[1]).toFixed(1);

  return <div className="ld-page" style={{ gridTemplateColumns: '760px minmax(0, 1fr)' }}>
    <svg viewBox="0 0 760 480" width="760" height="480" role="img" aria-label="MM-GDINO 到 LLMDet 的四项指标斜率跃升图">
      <text x="190" y="34" textAnchor="middle" fontSize="22" fontWeight="800" fill={C.muted}>基线 MM-GDINO</text>
      <text x="530" y="34" textAnchor="middle" fontSize="22" fontWeight="800" fill={C.greenHex}>LLMDet（+LLM 监督）</text>
      <line x1="190" y1="54" x2="190" y2="444" stroke={C.line} strokeWidth="3" />
      <line x1="530" y1="54" x2="530" y2="444" stroke={C.line} strokeWidth="3" />
      {METRIC.map((m, i) => {
        const y1 = yOf(d.base[i]);
        const y2 = yOf(d.ours[i]);
        const active = hi === i;
        const col = M_COLORS[i];
        const delta = (d.ours[i] - d.base[i]).toFixed(1);
        return <g key={m} className="ld-click" opacity={active ? 1 : 0.42} onClick={() => setHi(i)} onMouseEnter={() => setHi(i)}>
          <line x1="190" y1={y1} x2="530" y2={y2} stroke={col} strokeWidth={active ? 7 : 4} strokeLinecap="round" />
          <circle cx="190" cy={y1} r={active ? 10 : 7} fill="#fff" stroke={col} strokeWidth="4" />
          <circle cx="530" cy={y2} r={active ? 11 : 7} fill={col} />
          <text x="172" y={y1 + 7} textAnchor="end" fontSize="21" fontWeight={active ? 800 : 600} fill={col}>{m} {d.base[i].toFixed(1)}</text>
          <text x="548" y={y2 + 7} textAnchor="start" fontSize="21" fontWeight="800" fill={col}>{d.ours[i].toFixed(1)} (+{delta})</text>
        </g>;
      })}
    </svg>
    <div className="ld-col">
      <Chips label="骨干网络" value={bb} onChange={setBb} options={[{ id: 'T', label: 'Swin-T' }, { id: 'B', label: 'Swin-B' }, { id: 'L', label: 'Swin-L' }]} />
      <div className="ld-row ld-wrap">
        <span className="ld-badge is-good">总 AP +{dAp}</span>
        <span className="ld-badge is-good">罕见类 APr +{dR}</span>
      </div>
      <div className="ld-card is-new">
        <b>当前聚焦：{METRIC[hi]}</b>
        <p className="ld-text">Swin-{bb} 上从 <b>{d.base[hi].toFixed(1)}</b> 升至 <b className="ld-green">{d.ours[hi].toFixed(1)}</b>（+{(d.ours[hi] - d.base[hi]).toFixed(1)}）。</p>
      </div>
      <p className="ld-feedback is-info" aria-live="polite">
        {bb === 'L' ? 'Swin-L 基线偏低（作者指出因预训练缺少 V3Det），LLMDet 一举拉升 17.0 分至 45.1 APr。'
          : '点击或悬停左侧任意斜率线即可切换聚焦指标；全程零样本评测，未见过任何 LVIS 训练图，且仅用约 112 万条训练数据。'}
      </p>
    </div>
  </div>;
}

/* ---------------- p10: Full 7-benchmark Interactive Dumbbell Plot ---------------- */
export function P10Transfer(_: WidgetProps) {
  const [id, setId] = useState('cocoo');
  const t = TRANSFER.find(x => x.id === id)!;
  const diff = +(t.ours - t.base).toFixed(1);
  const xOf = (v: number) => 210 + ((v - 30) / 50) * 510; // 30..80

  return <div className="ld-page" style={{ gridTemplateColumns: '790px minmax(0, 1fr)' }}>
    <svg viewBox="0 0 790 460" width="790" height="460" role="img" aria-label="七项跨域与指代定位基准哑铃对比图">
      {[30, 40, 50, 60, 70, 80].map(tick => <g key={tick}>
        <line x1={xOf(tick)} y1="36" x2={xOf(tick)} y2="420" stroke="#edf1f7" strokeWidth="2" />
        <text x={xOf(tick)} y="446" textAnchor="middle" fontSize="18" fill={C.muted}>{tick}</text>
      </g>)}
      <circle cx="230" cy="18" r="7" fill="#9aa5b8" /><text x="246" y="24" fontSize="18" fill={C.muted}>MM-GDINO</text>
      <circle cx="390" cy="18" r="7" fill={C.greenHex} /><text x="406" y="24" fontSize="18" fill={C.greenHex} fontWeight="700">LLMDet（点击任意行查看解读）</text>
      {TRANSFER.map((row, idx) => {
        const y = 72 + idx * 54;
        const active = row.id === id;
        const d = +(row.ours - row.base).toFixed(1);
        const col = d > 0 ? C.greenHex : d < 0 ? C.redHex : C.muted;
        return <g key={row.id} className="ld-click" onClick={() => setId(row.id)}>
          <rect x="6" y={y - 22} width="778" height="44" rx="10" fill={active ? '#eef3fb' : 'transparent'} />
          <text x="196" y={y + 7} textAnchor="end" fontSize="20" fontWeight={active ? 800 : 600} fill={active ? C.blueHex : C.ink}>{row.name}</text>
          <line x1={xOf(row.base)} y1={y} x2={xOf(row.ours)} y2={y} stroke={col} strokeWidth={active ? 7 : 4} strokeLinecap="round" />
          <circle cx={xOf(row.base)} cy={y} r="7" fill="#9aa5b8" />
          <circle cx={xOf(row.ours)} cy={y} r={active ? 10 : 8} fill={col} />
          <text x={Math.max(xOf(row.base), xOf(row.ours)) + 14} y={y + 6} fontSize="18" fontWeight="700" fill={col}>
            {d > 0 ? `+${d}` : d === 0 ? '±0' : `${d}`}
          </text>
        </g>;
      })}
    </svg>
    <div className="ld-col">
      <div className="ld-card is-active">
        <div className="ld-row" style={{ justifyContent: 'space-between' }}>
          <b>{t.name}</b>
          <span className="ld-badge is-info">{t.group}</span>
        </div>
        <p className="ld-text">指标（{t.metric}）：{t.base.toFixed(1)} → <b className={diff >= 0 ? 'ld-green' : 'ld-red'}>{t.ours.toFixed(1)}</b></p>
      </div>
      <p className={`ld-feedback ${diff > 0 ? 'is-good' : 'is-info'}`} aria-live="polite">
        {diff > 0 ? `较基线提升 +${diff}。` : diff === 0 ? '与基线持平。' : `略低 ${-diff}。`}
        {t.id.startsWith('rcg') ? ' RefCOCOg 的指代句更长、关系更复杂，单纯加强视觉特征未能进一步拉开差距。'
          : t.id === 'cocoo' ? ' 换成素描、卡通、油画等跨域画风依然稳步涨点，说明特征学到了超越表层纹理的语义。'
            : ' 训练集已严格剔除 RefCOCO 系列验证与测试图，属于纯零样本迁移增益。'}
      </p>
      <p className="ld-small ld-muted">一张图看全 7 个基准：6 个涨点或持平，唯一微降在 RefCOCOg val（-0.5）。</p>
    </div>
  </div>;
}

/* ---------------- p11: Interactive 2x2 Synergy Matrix ---------------- */
export function P11Ablation(_: WidgetProps) {
  const [r, setR] = useState(true);
  const [i, setI] = useState(true);
  const row = ABL_MAIN.find(x => x.g && x.r === r && x.i === i) || ABL_MAIN[1];
  const baseApr = ABL_MAIN[1].v[1]; // 33.4 (only grounding on new data)
  const delta = +(row.v[1] - baseApr).toFixed(1);
  const cells = [
    { r: false, i: false, title: '仅检测微调', ap: 43.8, apr: 33.4, note: '总 AP 涨，罕见类反降' },
    { r: false, i: true, title: '+ 整图长描述', ap: 44.0, apr: 33.4, note: '有细节但缺框级对齐' },
    { r: true, i: false, title: '+ 区域短语', ap: 43.7, apr: 34.2, note: '只说标签，缺新细节' },
    { r: true, i: true, title: '整图 + 区域合体', ap: 44.7, apr: 37.3, note: '互补协同，APr +3.9！' },
  ];

  return <div className="ld-page" style={{ gridTemplateColumns: '760px minmax(0, 1fr)' }}>
    <div className="ld-col">
      <p className="ld-h">2×2 协同矩阵（点击任意格子切换组合）</p>
      <div className="ld-matrix">
        <div className="ld-mhead">基于 GroundingCap-1M</div>
        <div className="ld-mhead">不加整图描述</div>
        <div className="ld-mhead">加整图长描述</div>

        <div className="ld-mhead">不加区域短语</div>
        {cells.slice(0, 2).map(c => {
          const on = c.r === r && c.i === i;
          return <button key={c.title} className={`ld-mcell ${on ? 'is-on' : ''}`} onClick={() => { setR(c.r); setI(c.i); }}>
            <b>{c.title}</b>
            <span className="ld-h ld-orange">APr {c.apr.toFixed(1)}</span>
            <span className="ld-small ld-muted">总 AP {c.ap.toFixed(1)} · {c.note}</span>
          </button>;
        })}

        <div className="ld-mhead">加区域短语</div>
        {cells.slice(2, 4).map(c => {
          const on = c.r === r && c.i === i;
          const best = c.r && c.i;
          return <button key={c.title} className={`ld-mcell ${best ? 'is-best' : ''} ${on ? 'is-on' : ''}`} onClick={() => { setR(c.r); setI(c.i); }}>
            <b>{c.title}</b>
            <span className={`ld-h ${best ? 'ld-green' : 'ld-orange'}`}>APr {c.apr.toFixed(1)}</span>
            <span className="ld-small ld-muted">总 AP {c.ap.toFixed(1)} · {c.note}</span>
          </button>;
        })}
      </div>
    </div>
    <div className="ld-col">
      <p className="ld-h">当前组合解读</p>
      <div className="ld-card">
        <label className="ld-check"><input type="checkbox" checked={r} onChange={() => setR(!r)} />开启区域短语分支</label>
        <label className="ld-check"><input type="checkbox" checked={i} onChange={() => setI(!i)} />开启整图长描述分支</label>
      </div>
      <div className="ld-row ld-wrap">
        <span className="ld-badge is-info">总 AP：{row.v[0].toFixed(1)}</span>
        <span className={`ld-badge ${delta > 1 ? 'is-good' : 'is-warn'}`}>APr：{row.v[1].toFixed(1)}（较仅检测 {delta >= 0 ? `+${delta}` : delta}）</span>
      </div>
      <p className={`ld-feedback ${r && i ? 'is-good' : 'is-info'}`} aria-live="polite">
        {r && i ? '整图长描述提供细粒度属性，区域短语把词锚定到框——二者合用才把罕见类 APr 从 33.4 推上 37.3（+3.9）。'
          : !r && !i ? '仅用新数据做常规检测微调：总 AP 涨到 43.8，但罕见类反而略降到 33.4。'
            : r ? '单加区域短语：只重复短标签，没有引入新视觉细节，APr 仅 34.2。'
              : '单加整图描述：细节虽多，但模型分不清词对应哪块区域，APr 停在 33.4。'}
      </p>
    </div>
  </div>;
}

/* ---------------- p12: 2D Scatter Bubble Chart + Negative-Delta Waterfall ---------------- */
export function P12Quality(_: WidgetProps) {
  const [cap, setCap] = useState<(typeof CAPTIONS)[number]['id']>('ours');
  const [abl, setAbl] = useState<(typeof ABL_MORE)[number]['id']>('nolcs');
  const c = CAPTIONS.find(x => x.id === cap)!;
  const a = ABL_MORE.find(x => x.id === abl)!;
  const fullApr = ABL_MORE[0].apr; // 38.6
  // Scatter map: x = hallucination (0.8..1.45), y = detail (2.8..5.0)
  const sx = (hal: number) => 70 + ((hal - 0.8) / 0.65) * 460;
  const sy = (det: number) => 270 - ((det - 2.8) / 2.2) * 220;

  return <div className="ld-page ld-split-even">
    <div className="ld-col">
      <p className="ld-h">表 8：描述质量二维气泡图（点击气泡查看详情）</p>
      <svg viewBox="0 0 600 320" width="600" height="320" role="img" aria-label="幻觉度与详细度二维气泡散点图">
        <rect x="70" y="34" width="460" height="236" fill="#f9fbff" stroke={C.line} strokeWidth="2" rx="10" />
        {/* ideal corner label */}
        <text x="84" y="58" fontSize="17" fontWeight="700" fill={C.greenHex}>↖ 理想区：高详细 + 低幻觉</text>
        <text x="300" y="304" textAnchor="middle" fontSize="18" fill={C.muted}>幻觉度（0–5，越低越好）→</text>
        <text x="24" y="152" textAnchor="middle" fontSize="18" fill={C.muted} transform="rotate(-90 24 152)">详细度（0–5，越高越好）→</text>
        {CAPTIONS.map(item => {
          const x = sx(item.hal);
          const y = sy(item.det);
          const active = item.id === cap;
          const col = item.id === 'ours' ? C.greenHex : item.id === 'llava' ? C.redHex : C.blueHex;
          const r = 16 + (item.apr - 32) * 2.4;
          return <g key={item.id} className="ld-click" onClick={() => setCap(item.id)}>
            <circle cx={x} cy={y} r={r} fill={col} opacity={active ? 0.9 : 0.45} stroke={active ? C.ink : '#fff'} strokeWidth={active ? 4 : 2} />
            <text x={x} y={y + 6} textAnchor="middle" fontSize="18" fontWeight="800" fill="#fff">{item.apr}</text>
            <text x={x} y={y - r - 8} textAnchor="middle" fontSize="17" fontWeight="700" fill={col}>
              {item.id === 'ours' ? '72B 本文' : item.id === 'llava' ? '7B 小模型' : '原短描述'}
            </text>
          </g>;
        })}
      </svg>
      <p className={`ld-feedback ${cap === 'ours' ? 'is-good' : cap === 'llava' ? 'is-bad' : 'is-info'}`} aria-live="polite">
        <b>{c.name}</b>：均长 {c.len} 词，详细度 {c.det}，幻觉 {c.hal} → <b>APr {c.apr}</b>。
        {cap === 'llava' ? ' 幻觉偏高导致 APr 暴跌 5.1，甚至不如短描述。' : ''}
      </p>
    </div>
    <div className="ld-col">
      <p className="ld-h">表 9：移除各环节的 APr 跌幅瀑布（满配 38.6）</p>
      <div className="ld-col" style={{ gap: 10 }}>
        {ABL_MORE.filter(x => x.id !== 'full').map(x => {
          const drop = +(fullApr - x.apr).toFixed(1);
          const active = x.id === abl;
          return <button key={x.id} className={`ld-card ld-click ${active ? 'is-active' : ''}`} style={{ padding: '10px 14px', textAlign: 'left' }} onClick={() => setAbl(x.id)}>
            <div className="ld-row" style={{ justifyContent: 'space-between' }}>
              <span className="ld-small" style={{ fontWeight: active ? 800 : 600 }}>{x.name}</span>
              <span className="ld-badge is-bad">-{drop.toFixed(1)}（APr {x.apr}）</span>
            </div>
            <div style={{ height: 10, background: '#edf1f7', borderRadius: 999, overflow: 'hidden' }}>
              <div className="ld-bar" style={{ width: `${(drop / 5.5) * 100}%`, height: '100%', background: C.redHex, borderRadius: 999 }} />
            </div>
          </button>;
        })}
      </div>
      <p className="ld-small ld-muted">当前选中「{a.name}」：APr 从 38.6 降至 {a.apr}（跌幅 -{(fullApr - a.apr).toFixed(1)}），说明每个环节都在贡献真增益。</p>
    </div>
  </div>;
}

/* ---------------- p13: Dual-encoder diagram + LMM benchmarks ---------------- */
export function P13Lmm(_: WidgetProps) {
  const [m, setM] = useState<'gqa' | 'pope' | 'mme'>('mme');
  const val = (x: typeof LMM[number]) => m === 'gqa' ? x.gqa : m === 'pope' ? x.pope[0] : x.mme[0];
  const max = m === 'mme' ? 1400 : 100;

  return <div className="ld-page ld-split-even">
    <div className="ld-col">
      <p className="ld-h">双视觉编码器并联示意（附录 A）</p>
      <svg viewBox="0 0 640 220" width="640" height="220" role="img" aria-label="SigLIP 与 LLMDet 特征并联接入 LLaVA-OneVision">
        <rect x="10" y="24" width="170" height="68" rx="12" fill="#fff" stroke={C.blueHex} strokeWidth="3" />
        <text x="95" y="65" textAnchor="middle" fontSize="22" fontWeight="800" fill={C.ink}>SigLIP</text>
        <rect x="10" y="124" width="170" height="68" rx="12" fill="rgba(34,141,92,.08)" stroke={C.greenHex} strokeWidth="3" />
        <text x="95" y="165" textAnchor="middle" fontSize="22" fontWeight="800" fill={C.greenHex}>LLMDet</text>
        <path d="M180 58 C 230 58, 230 108, 276 108" fill="none" stroke={C.blueHex} strokeWidth="4" />
        <path d="M180 158 C 230 158, 230 108, 276 108" fill="none" stroke={C.greenHex} strokeWidth="4" className="ld-anim-fwd" />
        <rect x="280" y="72" width="130" height="72" rx="12" fill="#eef3fb" stroke={C.blueHex} strokeWidth="3" />
        <text x="345" y="104" textAnchor="middle" fontSize="19" fontWeight="800" fill={C.blueHex}>通道拼接</text>
        <text x="345" y="128" textAnchor="middle" fontSize="17" fill={C.muted}>Projector</text>
        <line x1="410" y1="108" x2="452" y2="108" stroke={C.orangeHex} strokeWidth="4" />
        <rect x="456" y="64" width="174" height="88" rx="12" fill="#fffaf2" stroke={C.orangeHex} strokeWidth="3" />
        <text x="543" y="104" textAnchor="middle" fontSize="20" fontWeight="800" fill={C.ink}>LLaVA-OV</text>
        <text x="543" y="130" textAnchor="middle" fontSize="18" fill={C.muted}>0.5B 模型</text>
      </svg>
      <Chips label="评测" value={m} onChange={setM} options={[{ id: 'mme', label: 'MME 感知' }, { id: 'pope', label: 'POPE 幻觉' }, { id: 'gqa', label: 'GQA 问答' }]} />
      <p className="ld-feedback is-good" aria-live="polite">{m === 'mme' ? '并联 LLMDet 后 MME 感知冲到 1297，比仅 SigLIP 高 +59，比并联普通检测器高 +90。'
        : m === 'pope' ? '引入检测器后物体幻觉明显下降，两款检测器在这一项上表现接近。' : '引入检测器后 GQA 均从 56.9 提到 61.2，细粒度定位特征同样助力问答。'}</p>
    </div>
    <div className="ld-col">
      <p className="ld-h">三种视觉编码器组合对比</p>
      <Bars label="三种视觉编码器组合的得分" max={max} min={0} width={640} labelW={180} rowH={74}
        rows={LMM.map(x => ({ label: x.name, v: val(x), color: x.id === 'ours' ? C.greenHex : '#9aa5b8', strong: x.id === 'ours' }))} />
      <p className="ld-small ld-muted">形成了有趣的“双向闭环”：LLM 先帮检测器学细特征，学成的检测器又能反过来增强多模态大模型。</p>
    </div>
  </div>;
}

/* ---------------- p14: Interactive diagnosis cards ---------------- */
export function P14Limits(_: WidgetProps) {
  const [lim, setLim] = useState<0 | 1 | 2>(0);
  const CARDS = [
    { id: 0 as const, title: '一、整图生成容易偏短', desc: '联合训练后 LLM 倾向输出偏短的整图描述，推测因区域短语样本远多于整图样本。', symptom: '期望 115 词详细描述 → 联合训练后实际常缩短为 2–3 句简短概括。' },
    { id: 1 as const, title: '二、区域短语信息单薄', desc: '区域分支只监督“男子”“碗”这类短标签，缺少颜色与部件刻画。', symptom: '当前区域监督：“Dishes.” → 若升级为“a transparent glass bowl held over the sink”仍有涨点空间。' },
    { id: 2 as const, title: '三、高度依赖上游数据质量', desc: '长描述由 Qwen2-VL-72B 生成，一旦换成 7B 小模型，罕见类 APr 骤降 5.1。', symptom: 'Qwen2-VL-72B（APr 38.6）vs LLaVA-OV-7B（APr 33.5）：上游幻觉会直接传导给检测器。' },
  ];

  return <div className="ld-page" style={{ gridTemplateColumns: '520px minmax(0, 1fr)' }}>
    <div className="ld-col">
      <Kitchen width={520} dim={lim !== 1} label="厨房照片：对应当前选中局限的症状示意"
        boxes={lim === 1
          ? [{ id: 'man', color: C.redHex, label: '仅标注: 男子' }, { id: 'dishes', color: C.redHex, label: '仅标注: 碗' }]
          : [{ id: 'mother', color: C.orangeHex, dashed: true, label: lim === 0 ? '整图输出变短' : '7B 易生幻觉' }]} />
      <p className="ld-feedback is-bad" aria-live="polite"><b>症状对照：</b>{CARDS[lim].symptom}</p>
    </div>
    <div className="ld-col">
      <p className="ld-small ld-muted">点击三条局限诊断卡，对照左侧症状：</p>
      {CARDS.map(c => <button key={c.id} className={`ld-card ld-click ${lim === c.id ? 'is-active' : 'is-old'}`} style={{ textAlign: 'left' }} onClick={() => setLim(c.id)}>
        <b className="ld-red">{c.title}</b>
        <span className="ld-text">{c.desc}</span>
      </button>)}
    </div>
  </div>;
}

/* ---------------- p15: 5-step causal loop + 2-question quick intuition check ---------------- */
const CHAIN = [
  { k: '痛点', t: '开放词汇检测器在长尾罕见类上表现偏弱，基线 LVIS APr 仅 34.2。' },
  { k: '成因', t: '现有训练文本过于简短，缺乏颜色、材质、部件和空间关系等细粒度语义。' },
  { k: '数据', t: '构建 GroundingCap-1M：约 112 万张图，经三道闸门清洗，每张配约 115 词事实长描述。' },
  { k: '方法', t: '训练期外挂轻量 LLM，协同监督整图长描述与区域短语；推理期拆掉 LLM，零额外耗时。' },
  { k: '验证', t: 'Swin-T 上 LVIS AP 41.4 → 44.7、APr 34.2 → 37.3，并能反哺多模态大模型的视觉感知。' },
];
const QUIZ = [
  {
    q: 'Q1：LLMDet 推理部署时，为什么检测速度没有变慢？',
    opts: ['因为把 LLM 量化到了 4-bit', '因为推理时直接拆掉了投影层和 LLM，只保留检测器本体', '因为只对罕见类才调用 LLM'],
    ans: 1,
    exp: '正确！LLM 只在训练期充当梯度监督来源，推理时完全移除，零额外参数与耗时。',
  },
  {
    q: 'Q2：消融实验中，为什么单加“整图长描述”罕见类 APr 几乎不涨？',
    opts: ['整图描述太长导致显存溢出', '缺少区域短语把文字精准锚定回具体目标框，必须两路协同', '整图描述里不包含常见物体'],
    ans: 1,
    exp: '正确！整图提供细粒度语义、区域提供框级对齐，两者合用才让 APr 从 33.4 跃升到 37.3。',
  },
];

export function P15Summary(_: WidgetProps) {
  const [tab, setTab] = useState<'chain' | 'quiz'>('chain');
  const [k, setK] = useState(0);
  const [qi, setQi] = useState(0);
  const [pick, setPick] = useState<number | null>(null);
  const curQ = QUIZ[qi];

  return <div className="ld-page" style={{ gridTemplateColumns: '360px minmax(0, 1fr)' }}>
    <div className="ld-col">
      <Chips label="复盘模式" value={tab} onChange={v => { setTab(v); setPick(null); }}
        options={[{ id: 'chain', label: '五步闭环' }, { id: 'quiz', label: '随堂自测' }]} />
      {tab === 'chain' ? <div className="ld-col" style={{ gap: 10 }} role="group" aria-label="核心链路五步">
        {CHAIN.map((c, i) => <button key={c.k} className={`ld-btn ${i === k ? 'ld-btn-main' : ''}`} aria-pressed={i === k} onClick={() => setK(i)}>{i + 1}. {c.k}</button>)}
      </div> : <div className="ld-col" style={{ gap: 10 }}>
        {QUIZ.map((q, i) => <button key={q.q} className={`ld-btn ${qi === i ? 'ld-btn-main' : ''}`} onClick={() => { setQi(i); setPick(null); }}>第 {i + 1} 题</button>)}
      </div>}
    </div>
    <div className="ld-col">
      {tab === 'chain' ? <>
        <p className="ld-em" aria-live="polite">{CHAIN[k].t}</p>
        <p className="ld-feedback is-good">一句话总结：用高信息密度的长描述 + LLM 协同监督，在训练期倒逼检测器学出更细的视觉表征；推理期卸载 LLM，既拉升长尾精度，又不拖慢速度。</p>
        <div className="ld-row">
          <button className="ld-btn" disabled={k === 0} onClick={() => setK(k - 1)}>上一步</button>
          <button className="ld-btn ld-btn-main" disabled={k === CHAIN.length - 1} onClick={() => setK(k + 1)}>下一步</button>
        </div>
      </> : <>
        <p className="ld-h">{curQ.q}</p>
        <div className="ld-col" style={{ gap: 10 }}>
          {curQ.opts.map((opt, idx) => {
            const cls = pick === null ? '' : idx === curQ.ans ? 'is-right' : idx === pick ? 'is-wrong' : '';
            return <button key={opt} className={`ld-quiz-opt ${cls}`} onClick={() => setPick(idx)}>{String.fromCharCode(65 + idx)}. {opt}</button>;
          })}
        </div>
        {pick !== null && <p className={`ld-feedback ${pick === curQ.ans ? 'is-good' : 'is-bad'}`} aria-live="polite">
          {pick === curQ.ans ? curQ.exp : `再想想：${curQ.exp}`}
        </p>}
      </>}
    </div>
  </div>;
}
