import React, { useState } from 'react';
import type { WidgetProps } from './registry';
import { useCoverPlayback } from '../components/CoverPlayback';
import { C, Chips, Kitchen, OBJ, OBJS, type BoxMark, type ObjId } from './ld-kit';

/* ---------------- cover ---------------- */
const SHORT = '一个年轻男子和母亲在厨房里洗碗、擦碗。';
export function CoverCompare({ moduleId }: WidgetProps) {
  const { progress } = useCoverPlayback();
  const isNew = moduleId === 'newMethod';
  const phase = progress < 0.3 ? 0 : progress < 0.65 ? 1 : 2;
  const boxes: BoxMark[] = phase >= 1 ? [{ id: 'man', color: C.blueHex }, { id: 'mother', color: C.blueHex }, { id: 'dishes', color: C.blueHex }] : [];
  return <div className="ld-cover">
    <Kitchen width={330} boxes={boxes} label="厨房照片：年轻男子和母亲在洗碗" />
    <div className="ld-cover-side">
      <p className={phase === 0 ? 'is-on' : ''}>① 监督文本：{isNew ? '原短文本 + 约 115 词整图长描述' : `“${SHORT}”`}</p>
      <p className={phase === 1 ? 'is-on' : ''}>② 训练目标：{isNew ? '定位目标，并准确描述颜色、部件与位置' : '仅框出男子、母亲、碗'}</p>
      <p className={`ld-cover-result ${phase >= 2 ? (isNew ? 'is-good' : 'is-bad') : ''}`}>
        {phase >= 2 ? (isNew ? 'LVIS 罕见类 APr：34.2 → 37.3' : 'LVIS 罕见类 APr 仅 34.2') : '③ 面对长尾罕见类别，表现如何？'}
      </p>
    </div>
  </div>;
}

/* ---------------- p01: open-vocabulary detection (canvas click + custom prompt) ---------------- */
const COCO_NAME: Partial<Record<ObjId, string>> = { man: 'person', mother: 'person', dishes: 'bowl', sink: 'sink', soap: 'bottle' };
const ASK: ObjId[] = ['man', 'mother', 'dishes', 'faucet', 'soap', 'pot', 'shelf'];
const ALIAS: Record<string, ObjId> = {
  man: 'man', 'young man': 'man', person: 'man', '男子': 'man',
  mother: 'mother', woman: 'mother', '母亲': 'mother',
  dishes: 'dishes', bowl: 'dishes', 'glass bowl': 'dishes', '碗': 'dishes',
  sink: 'sink', '水槽': 'sink',
  shelf: 'shelf', 'wooden shelf': 'shelf', '搁架': 'shelf',
  pot: 'pot', '锅': 'pot',
  jars: 'jars', jar: 'jars', '罐子': 'jars',
  faucet: 'faucet', tap: 'faucet', '水龙头': 'faucet',
  soap: 'soap', bottle: 'soap', 'dish soap': 'soap', '洗洁精': 'soap',
  cabinet: 'cabinet', '橱柜': 'cabinet',
};

export function P01Ovd(_: WidgetProps) {
  const [picked, setPicked] = useState<ObjId[]>(['mother', 'faucet', 'pot']);
  const [open, setOpen] = useState(true);
  const [draft, setDraft] = useState('');
  const [hint, setHint] = useState('');

  const toggle = (id: ObjId) => {
    setHint('');
    setPicked(p => p.includes(id) ? p.filter(x => x !== id) : [...p, id]);
  };
  const addCustom = (e: React.FormEvent) => {
    e.preventDefault();
    const key = draft.trim().toLowerCase();
    if (!key) return;
    const hit = ALIAS[key];
    if (!hit) { setHint(`图里没有“${draft.trim()}”，试试 faucet、pot、jars、cabinet 或直接点左图物体。`); return; }
    if (!picked.includes(hit)) setPicked(p => [...p, hit]);
    setDraft('');
    setHint(`已将 ${OBJ[hit].en}（${OBJ[hit].zh}）加入查询词表。`);
  };

  const found = picked.filter(id => open || COCO_NAME[id]);
  const missed = picked.filter(id => !found.includes(id));
  const rate = picked.length ? Math.round((found.length / picked.length) * 100) : 0;

  return <div className="ld-page ld-split">
    <div className="ld-col">
      <Kitchen width={640} label="厨房照片：直接点击任意物体切换查询目标" onPick={toggle}
        boxes={[
          ...found.map(id => ({ id, color: open ? C.greenHex : C.blueHex, label: OBJ[id].zh })),
          ...missed.map(id => ({ id, color: C.redHex, dashed: true, label: `${OBJ[id].zh}（漏检）` })),
        ]} />
      <p className="ld-small ld-muted">提示：可以直接<b>点击左图里的物体</b>（水龙头、锅、罐子、橱柜等）实时增减检测目标。</p>
    </div>
    <div className="ld-col">
      <Chips label="检测器类型" value={open ? 'open' : 'closed'} onChange={v => setOpen(v === 'open')}
        options={[{ id: 'closed', label: '传统闭集（仅 COCO 80 类）' }, { id: 'open', label: '开放词汇检测器' }]} />
      <div className="ld-row ld-wrap" role="group" aria-label="快捷词表">
        {ASK.map(id => <button key={id} className={`ld-chip ${picked.includes(id) ? 'is-on' : ''}`} aria-pressed={picked.includes(id)} onClick={() => toggle(id)}>{OBJ[id].zh}</button>)}
      </div>
      <form className="ld-row" onSubmit={addCustom}>
        <input className="ld-input" value={draft} onChange={e => setDraft(e.target.value)} placeholder="输入英文/中文词，如 jars、cabinet…" aria-label="自定义查询词" />
        <button type="submit" className="ld-btn ld-btn-main">加入词表</button>
      </form>
      <div className="ld-card">
        <div className="ld-row" style={{ justifyContent: 'space-between' }}>
          <span className="ld-small ld-muted">当前输入 Prompt</span>
          <span className={`ld-badge ${missed.length ? 'is-bad' : 'is-good'}`}>检出 {found.length}/{picked.length}（{rate}%）</span>
        </div>
        <span className="ld-code ld-small">{picked.map(id => OBJ[id].en).join('. ') || '（空）'}{picked.length ? '.' : ''}</span>
      </div>
      <p className={`ld-feedback ${missed.length ? 'is-bad' : 'is-good'}`} aria-live="polite">
        {hint || (open ? `开放词汇检测器直接读懂文本词表，全部 ${found.length} 个目标都给出检测框。但真正棘手的是：训练时很少见过的长尾物体，能不能框准？`
          : missed.length ? `闭集检测器词表写死在 COCO 80 类里：${missed.map(id => OBJ[id].zh).join('、')} 全部漏检（红虚线）。`
            : '当前目标都在 COCO 80 类内。点一下左图里的“水龙头”或“锅”，就能看到闭集检测器的盲区。')}
      </p>
    </div>
  </div>;
}

/* ---------------- p02: long-tail distribution curve + interactive probe ---------------- */
const GROUPS = [
  { id: 'r', name: '罕见类 Rare', range: '1–10 张训练图', lo: 1, hi: 10, ap: 34.2, color: C.redHex },
  { id: 'c', name: '常规类 Common', range: '11–100 张训练图', lo: 11, hi: 100, ap: 37.4, color: C.orangeHex },
  { id: 'f', name: '高频类 Frequent', range: '>100 张训练图', lo: 101, hi: 10000, ap: 46.2, color: C.blueHex },
] as const;

export function P02Rare(_: WidgetProps) {
  const [n, setN] = useState(3);
  const imgs = Math.round(Math.pow(10, n / 4)); // 0..12 → 1..1000
  const g = GROUPS.find(x => imgs >= x.lo && imgs <= x.hi) || GROUPS[2];
  // Map log10(imgs) in [0, 3] to x on curve (high freq on left, rare tail on right)
  const logV = Math.log10(Math.max(1, imgs)); // 0..3
  const t = 1 - logV / 3; // 0 = 1000 imgs (left), 1 = 1 img (right)
  const px = 60 + t * 560;
  const curveY = (u: number) => 270 - 210 * Math.pow(1 - u, 2.3);
  const py = curveY(t);
  const pts = Array.from({ length: 41 }, (_, i) => {
    const u = i / 40;
    return `${(60 + u * 560).toFixed(1)},${curveY(u).toFixed(1)}`;
  }).join(' ');
  // Zone boundaries: 100 imgs => log=2 => t=1/3; 10 imgs => log=1 => t=2/3
  const xFreqEnd = 60 + (1 / 3) * 560;
  const xCommEnd = 60 + (2 / 3) * 560;

  return <div className="ld-page ld-split-even">
    <div className="ld-col">
      <p className="ld-h">LVIS 1203 类长尾分布（点击或拖动下方探针）</p>
      <svg viewBox="0 0 660 330" width="660" height="330" role="img" aria-label="LVIS 长尾分布与三档区间">
        {/* 3 zone backgrounds */}
        <rect x="60" y="36" width={xFreqEnd - 60} height="234" fill="rgba(39,68,110,.08)" rx="6" className="ld-click" onClick={() => setN(11)} />
        <rect x={xFreqEnd} y="36" width={xCommEnd - xFreqEnd} height="234" fill="rgba(217,119,6,.08)" rx="6" className="ld-click" onClick={() => setN(6)} />
        <rect x={xCommEnd} y="36" width={620 - xCommEnd} height="234" fill="rgba(196,63,82,.10)" rx="6" className="ld-click" onClick={() => setN(2)} />
        <text x={(60 + xFreqEnd) / 2} y="62" textAnchor="middle" fontSize="20" fontWeight="700" fill={C.blueHex}>Frequent</text>
        <text x={(xFreqEnd + xCommEnd) / 2} y="62" textAnchor="middle" fontSize="20" fontWeight="700" fill={C.orangeHex}>Common</text>
        <text x={(xCommEnd + 620) / 2} y="62" textAnchor="middle" fontSize="20" fontWeight="700" fill={C.redHex}>Rare（长尾）</text>
        {/* curve */}
        <polyline points={pts} fill="none" stroke={C.ink} strokeWidth="5" strokeLinecap="round" />
        {/* axes */}
        <line x1="60" y1="270" x2="625" y2="270" stroke={C.line} strokeWidth="3" />
        <text x="60" y="302" fontSize="18" fill={C.muted}>1000 张</text>
        <text x={xFreqEnd} y="302" textAnchor="middle" fontSize="18" fill={C.muted}>100 张</text>
        <text x={xCommEnd} y="302" textAnchor="middle" fontSize="18" fill={C.muted}>10 张</text>
        <text x="620" y="302" textAnchor="end" fontSize="18" fill={C.muted}>1 张</text>
        {/* live probe */}
        <line x1={px} y1="74" x2={px} y2="270" stroke={g.color} strokeWidth="3" strokeDasharray="7 5" />
        <circle cx={px} cy={py} r="11" fill={g.color} stroke="#fff" strokeWidth="4" />
        <rect x={Math.min(480, Math.max(66, px - 64))} y={Math.max(76, py - 46)} width="128" height="32" rx="8" fill={g.color} />
        <text x={Math.min(480, Math.max(66, px - 64)) + 64} y={Math.max(76, py - 46) + 22} textAnchor="middle" fontSize="19" fontWeight="800" fill="#fff">{imgs} 张图</text>
      </svg>
      <label className="ld-slider">
        <span className="ld-small ld-muted">移动探针（训练样本数）</span>
        <input type="range" min={0} max={12} step={1} value={n} onChange={e => setN(Number(e.target.value))} aria-valuetext={`${imgs} 张`} />
        <b className="ld-h" style={{ color: g.color, minWidth: 88, textAlign: 'right' }}>{imgs} 张</b>
      </label>
    </div>
    <div className="ld-col">
      <p className="ld-h">基线 MM-GDINO（Swin-T）各档精度</p>
      {GROUPS.map(x => {
        const active = x.id === g.id;
        return <div key={x.id} className={`ld-card ld-click ${active ? 'is-active' : ''}`} onClick={() => setN(x.id === 'r' ? 2 : x.id === 'c' ? 6 : 11)}>
          <div className="ld-row" style={{ justifyContent: 'space-between' }}>
            <div><b>{x.name}</b> <span className="ld-small ld-muted">（{x.range}）</span></div>
            <b className="ld-h" style={{ color: x.color }}>{x.ap.toFixed(1)} AP</b>
          </div>
          <div style={{ height: 14, background: '#edf1f7', borderRadius: 999, overflow: 'hidden' }}>
            <div className="ld-bar" style={{ width: `${(x.ap / 52) * 100}%`, height: '100%', background: x.color, borderRadius: 999 }} />
          </div>
        </div>;
      })}
      <p className={`ld-feedback ${g.id === 'r' ? 'is-bad' : 'is-info'}`} aria-live="polite">
        当前落在 <b>{g.name}</b>（{imgs} 张训练图），基线 AP 为 <b>{g.ap}</b>。高频类与罕见类相差整整 <b>12.0 分</b>，长尾识别正是开放词汇检测的核心瓶颈。
      </p>
    </div>
  </div>;
}

/* ---------------- p03: bidirectional text <-> image highlight ---------------- */
type K = 'obj' | 'attr' | 'part' | 'act' | 'pos';
const KINDS: { id: K; label: string; color: string }[] = [
  { id: 'obj', label: '物体类别', color: C.blueHex },
  { id: 'attr', label: '颜色与材质', color: C.orangeHex },
  { id: 'part', label: '局部部件', color: C.purpleHex },
  { id: 'act', label: '动作状态', color: C.greenHex },
  { id: 'pos', label: '空间位置', color: C.redHex },
];
const CAP: [string, K?, ObjId?][] = [
  ['图中有两个人在厨房里。'],
  ['左边的人', 'pos', 'man'], ['穿着'], ['红、蓝、白相间的格子衬衫', 'attr', 'man'], ['，'], ['短短的浅色头发', 'part', 'man'],
  ['，站在'], ['一面砖墙', 'obj', 'wall'], ['旁，墙上装着'], ['一个木搁架', 'obj', 'shelf'], ['，架子上放着'], ['一口锅', 'obj', 'pot'], ['和'], ['几个罐子', 'obj', 'jars'], ['。'],
  ['右边的人', 'pos', 'mother'], ['穿着'], ['深蓝色 T 恤', 'attr', 'mother'], ['，'], ['正在水槽边洗碗', 'act', 'sink'],
  ['，一只手'], ['拿着透明的玻璃碗', 'act', 'dishes'], ['，另一只手拿着海绵。水槽装着'], ['现代式水龙头', 'obj', 'faucet'],
  ['，台面是'], ['黑色', 'attr', 'sink'], ['的。'], ['水槽附近', 'pos', 'soap'], ['能看到'], ['一瓶洗洁精', 'obj', 'soap'],
  ['。橱柜是'], ['浅色木头', 'attr', 'cabinet'], ['做的，其中一扇有'], ['金属把手', 'part', 'cabinet'], ['。水槽后面的墙贴着'], ['花纹瓷砖', 'attr', 'sink'], ['。'],
];

export function P03Caption(_: WidgetProps) {
  const [on, setOn] = useState<K>('attr');
  const [focusObj, setFocusObj] = useState<ObjId | null>(null);
  const count = (k: K) => CAP.filter(s => s[1] === k).length;
  const col = KINDS.find(k => k.id === on)!.color;
  const activeBoxes: BoxMark[] = focusObj
    ? [{ id: focusObj, color: C.orangeHex, label: OBJ[focusObj].zh, width: 7 }]
    : Array.from(new Set(CAP.filter(s => s[1] === on && s[2] && s[2] !== 'wall').map(s => s[2]!)))
        .map(id => ({ id, color: col, dashed: true, width: 5 }));

  return <div className="ld-page" style={{ gridTemplateColumns: '460px minmax(0, 1fr)' }}>
    <div className="ld-col">
      <Kitchen width={460} label="厨房照片：悬停长描述或点击物体双向高亮" onPick={id => setFocusObj(cur => cur === id ? null : id)} boxes={activeBoxes} />
      <div className="ld-card is-old">
        <div className="ld-row" style={{ justifyContent: 'space-between' }}>
          <b className="ld-red">原始短文本（约 10 词）</b>
          <span className="ld-badge is-bad">仅 2 维信息</span>
        </div>
        <p className="ld-small">“{SHORT}”</p>
      </div>
    </div>
    <div className="ld-col">
      <div className="ld-row ld-wrap" style={{ justifyContent: 'space-between' }}>
        <Chips label="信息维度" value={on} onChange={k => { setFocusObj(null); setOn(k); }} options={KINDS.map(k => ({ id: k.id, label: `${k.label} ×${count(k.id)}` }))} />
      </div>
      <div className="ld-note ld-text" aria-live="polite" onMouseLeave={() => setFocusObj(null)}>
        {CAP.map(([t, k, oid], i) => {
          if (!k) return <span key={i}>{t}</span>;
          const isObjHit = focusObj && oid === focusObj;
          const isKindHit = !focusObj && k === on;
          const hi = isObjHit || isKindHit;
          return <mark key={i} className="ld-phrase-hit"
            onMouseEnter={() => oid && setFocusObj(oid)}
            onClick={() => oid && setFocusObj(cur => cur === oid ? null : oid)}
            style={{ color: hi ? (isObjHit ? C.orangeHex : col) : C.ink, background: hi ? 'rgba(217,119,6,.16)' : 'none' }}>{t}</mark>;
        })}
      </div>
      <p className="ld-feedback is-good">
        {focusObj ? `已联动定位左图中的「${OBJ[focusObj].zh}」——长描述把它的属性、部件或空间关系直接写进了文本监督里。`
          : '把鼠标移到长描述里的任意片段，或直接点击左图物体试试双向高亮。GroundingCap-1M 均长约 115 词，覆盖全部 5 维视觉线索。'}
      </p>
    </div>
  </div>;
}
