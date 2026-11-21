import React, { useState } from 'react';
import type { WidgetProps } from './registry';
import { useCoverPlayback } from '../components/CoverPlayback';
import { Bars, C, Chips, Kitchen, OBJ, OBJS, type BoxMark, type ObjId } from './ld-kit';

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
      <p className={phase === 0 ? 'is-on' : ''}>① 训练文本：{isNew ? '短文本 + 一段约 115 词的长描述' : `“${SHORT}”`}</p>
      <p className={phase === 1 ? 'is-on' : ''}>② 学会：{isNew ? '框出人和碗，还要说出颜色、部件、位置' : '把男子、母亲、碗框出来'}</p>
      <p className={`ld-cover-result ${phase >= 2 ? (isNew ? 'is-good' : 'is-bad') : ''}`}>
        {phase >= 2 ? (isNew ? 'LVIS 少见类别 AP 34.2 → 37.3' : '少见类别 AP 只有 34.2') : '③ 遇到少见的东西，认得准吗？'}
      </p>
    </div>
  </div>;
}

/* ---------------- p01: open-vocabulary detection ---------------- */
// COCO's fixed 80 classes include person, bowl, sink, bottle; the other kitchen objects are not COCO classes.
const COCO_NAME: Partial<Record<ObjId, string>> = { man: 'person', mother: 'person', dishes: 'bowl', sink: 'sink', soap: 'bottle' };
const ASK: ObjId[] = ['man', 'mother', 'dishes', 'faucet', 'soap', 'pot', 'shelf'];
export function P01Ovd(_: WidgetProps) {
  const [picked, setPicked] = useState<ObjId[]>(['mother', 'faucet']);
  const [open, setOpen] = useState(true);
  const toggle = (id: ObjId) => setPicked(p => p.includes(id) ? p.filter(x => x !== id) : [...p, id]);
  const found = picked.filter(id => open || COCO_NAME[id]);
  const missed = picked.filter(id => !found.includes(id));
  return <div className="ld-page ld-split">
    <Kitchen width={640} label="厨房照片，按输入的词画出方框" boxes={found.map(id => ({ id, color: open ? C.greenHex : C.blueHex, label: OBJ[id].zh }))} />
    <div className="ld-col">
      <p className="ld-text">勾选你想找的东西，它们会被拼成一句输入文本交给检测器：</p>
      <div className="ld-row ld-wrap" role="group" aria-label="要找的东西">
        {ASK.map(id => <button key={id} className={`ld-chip ${picked.includes(id) ? 'is-on' : ''}`} aria-pressed={picked.includes(id)} onClick={() => toggle(id)}>{OBJ[id].zh}</button>)}
      </div>
      <p className="ld-text">输入文本：<span className="ld-code">{picked.map(id => OBJ[id].en).join('. ') || '（空）'}{picked.length ? '.' : ''}</span></p>
      <Chips label="检测器类型" value={open ? 'open' : 'closed'} onChange={v => setOpen(v === 'open')}
        options={[{ id: 'closed', label: '传统检测器（只认 COCO 的 80 类）' }, { id: 'open', label: '开放词汇检测器' }]} />
      <p className={`ld-feedback ${missed.length ? 'is-bad' : 'is-good'}`} aria-live="polite">
        {open ? `开放词汇检测器读懂输入的词，${found.length} 样东西都画出了框。它的难点在于：没怎么见过的东西，框得准不准。`
          : missed.length ? `传统检测器只认训练时定好的类别：${missed.map(id => OBJ[id].zh).join('、')} 不在 COCO 的 80 类里，找不到。`
            : '这些都在 COCO 的 80 类里，传统检测器也能找到。再勾一个“水龙头”或“锅”试试。'}
      </p>
    </div>
  </div>;
}

/* ---------------- p02: rare classes ---------------- */
// LVIS groups its 1203 classes by how many training images contain them (LVIS paper):
// rare 1–10, common 11–100, frequent > 100.
const GROUPS = [
  { id: 'r', name: '少见类别（rare）', lo: 1, hi: 10, ap: 34.2 },
  { id: 'c', name: '一般类别（common）', lo: 11, hi: 100, ap: 37.4 },
  { id: 'f', name: '常见类别（frequent）', lo: 101, hi: 10000, ap: 46.2 },
];
export function P02Rare(_: WidgetProps) {
  const [n, setN] = useState(5);
  const imgs = Math.round(Math.pow(10, n / 4)); // slider 0..12 → 1..1000
  const g = GROUPS.find(x => imgs >= x.lo && imgs <= x.hi) || GROUPS[2];
  return <div className="ld-page ld-split-even">
    <div className="ld-col">
      <p className="ld-text">LVIS 数据集有 1203 个类别，按“训练集里有几张图出现过它”分成三档。拖动滑块，看一个类别落在哪一档：</p>
      <label className="ld-slider">
        <span className="ld-text">训练图片数</span>
        <input type="range" min={0} max={12} step={1} value={n} onChange={e => setN(Number(e.target.value))} aria-valuetext={`${imgs} 张`} />
        <b className="ld-em ld-blue">{imgs} 张</b>
      </label>
      <p className="ld-feedback is-info" aria-live="polite">只在 {imgs} 张训练图里出现过 → 属于 <b>{g.name}</b>。基线检测器 MM-GDINO 在这一档的平均精度是 <b>{g.ap}</b>。</p>
      <p className="ld-text">见得越少，越难认。下一页要找的，就是怎样让检测器在<b className="ld-red">见得少的东西</b>上也认得准。</p>
    </div>
    <div className="ld-col">
      <p className="ld-h">MM-GDINO（Swin-T）在 LVIS minival 上的 AP</p>
      <Bars label="三档类别的平均精度" max={50} width={660} labelW={260} rowH={64}
        rows={GROUPS.map(x => ({ label: x.name, v: x.ap, color: x.id === g.id ? C.orangeHex : '#8e9ab0', strong: x.id === g.id }))} />
      <p className="ld-text ld-muted">AP（平均精度）越高越好，满分 100。常见类别比少见类别高出 12 分。</p>
    </div>
  </div>;
}

/* ---------------- p03: short text vs long caption ---------------- */
type K = 'obj' | 'attr' | 'part' | 'act' | 'pos';
const KINDS: { id: K; label: string; color: string }[] = [
  { id: 'obj', label: '物体种类', color: C.blueHex },
  { id: 'attr', label: '颜色和纹理', color: C.orangeHex },
  { id: 'part', label: '物体的部件', color: C.purpleHex },
  { id: 'act', label: '动作', color: C.greenHex },
  { id: 'pos', label: '位置', color: C.redHex },
];
const CAP: [string, K?][] = [
  ['图中有两个人在厨房里。'], ['左边的人', 'pos'], ['穿着'], ['红、蓝、白相间的格子衬衫', 'attr'], ['，'], ['短短的浅色头发', 'part'], ['，站在'], ['一面砖墙', 'obj'], ['旁，墙上装着'],
  ['一个木搁架', 'obj'], ['，架子上放着'], ['一口锅和几个罐子', 'obj'], ['。'], ['右边的人', 'pos'], ['穿着'], ['深蓝色 T 恤', 'attr'], ['，'], ['正在水槽边洗碗', 'act'],
  ['，一只手'], ['拿着透明的玻璃碗', 'act'], ['，另一只手'], ['拿着海绵', 'act'], ['。水槽装着'], ['现代式水龙头', 'obj'], ['，台面是'], ['黑色', 'attr'], ['的。'], ['水槽附近', 'pos'],
  ['能看到'], ['一瓶洗洁精', 'obj'], ['。橱柜是'], ['浅色木头', 'attr'], ['做的，其中一扇有'], ['金属把手', 'part'], ['。水槽后面', 'pos'], ['的墙贴着'], ['花纹瓷砖', 'attr'], ['。'],
];
export function P03Caption(_: WidgetProps) {
  const [on, setOn] = useState<K>('attr');
  const count = (k: K) => CAP.filter(s => s[1] === k).length;
  const col = KINDS.find(k => k.id === on)!.color;
  return <div className="ld-page" style={{ gridTemplateColumns: '440px minmax(0, 1fr)' }}>
    <div className="ld-col">
      <Kitchen width={440} label="论文图 2 的厨房照片（重绘）" />
      <div className="ld-card is-old">
        <b className="ld-red">原来的短文本</b>
        <p className="ld-text">“{SHORT}”</p>
        <p className="ld-text ld-muted">只说了有谁、在干什么。</p>
      </div>
    </div>
    <div className="ld-col">
      <Chips label="信息类别" value={on} onChange={setOn} options={KINDS.map(k => ({ id: k.id, label: `${k.label} ×${count(k.id)}` }))} />
      <div className="ld-note ld-text" aria-live="polite">
        {CAP.map(([t, k], i) => k ? <mark key={i} style={{ color: k === on ? col : C.ink, background: k === on ? 'rgba(217,119,6,.12)' : 'none' }}>{t}</mark> : <span key={i}>{t}</span>)}
      </div>
      <p className="ld-feedback is-good">长描述（GroundingCap-1M 里平均约 115 个英文词）把颜色、部件、动作和位置都写出来了。检测器如果要“读懂”这段话，就得在图上看清这些细节。</p>
    </div>
  </div>;
}
