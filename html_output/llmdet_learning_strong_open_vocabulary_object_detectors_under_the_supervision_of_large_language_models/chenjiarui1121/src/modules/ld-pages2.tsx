import React, { useState } from 'react';
import type { WidgetProps } from './registry';
import { SymbolHint } from '../components/SymbolHint';
import { Bars, C, Chips, Kitchen, OBJ, type ObjId } from './ld-kit';
import { SOURCES } from './ld-data';

/* ---------------- p04: GroundingCap-1M ---------------- */
export function P04Dataset(_: WidgetProps) {
  const [src, setSrc] = useState<(typeof SOURCES)[number]['id']>('goldg');
  const s = SOURCES.find(x => x.id === src)!;
  const total = SOURCES.reduce((a, b) => a + b.size, 0);
  return <div className="ld-page" style={{ gridTemplateColumns: '600px minmax(0, 1fr)' }}>
    <div className="ld-col">
      <p className="ld-h">每条数据由四样东西组成</p>
      <div className="ld-card"><b>① 图片</b><span className="ld-muted">厨房照片</span></div>
      <div className="ld-card"><b>② 短文本</b><span className="ld-muted">“一个年轻男子和母亲在厨房里洗碗、擦碗。”</span></div>
      <div className="ld-card"><b>③ 方框</b><span className="ld-muted">每个框对应短文本里的一个短语：男子、母亲、碗</span></div>
      <div className="ld-card is-new"><b className="ld-green">④ 长描述（新增）</b><span className="ld-muted">一段约 115 词、只写看得见的事实的整图描述</span></div>
    </div>
    <div className="ld-col">
      <p className="ld-text">点一个来源，看它的长描述是怎么来的：</p>
      <Chips label="数据来源" value={src} onChange={setSrc} options={SOURCES.map(x => ({ id: x.id, label: x.name }))} />
      <Bars label="四个来源的样本数（千条）" max={460} width={760} labelW={140} rowH={52} unit=" 千"
        rows={SOURCES.map(x => ({ label: x.name, v: x.size, color: x.id === src ? C.greenHex : '#b7c1d1', strong: x.id === src }))} />
      <p className="ld-feedback is-info" aria-live="polite"><b>{s.name}</b>（{s.kind}）：{s.cap}。</p>
      <p className="ld-text">四部分合计 <b>{total} 千</b>，约 112 万条，所以叫 GroundingCap-1M。</p>
    </div>
  </div>;
}

/* ---------------- p05: cleaning ---------------- */
const SAMPLES = [
  { id: 'a', text: ['桌上放着一口锅和几只碗', '，这表明他们可能刚吃完晚饭', '。橱柜是浅色木头做的。'], spec: 1, words: 118, junk: false },
  { id: 'b', text: ['图中有一个男人一个男人一个男人一个男人……'], spec: -1, words: 120, junk: true },
  { id: 'c', text: ['两个人在厨房里。'], spec: -1, words: 6, junk: false },
] as const;
export function P05Clean(_: WidgetProps) {
  const [rules, setRules] = useState([false, false, false]);
  const flip = (i: number) => setRules(r => r.map((x, j) => j === i ? !x : x));
  const RULES = ['删掉带“表明、暗示、可能”的猜测分句', '过滤重复、拒答这类没意义的描述', '少于 100 个词元的，用 Qwen2-VL-72B 重写'];
  const state = (s: typeof SAMPLES[number]) =>
    s.junk ? (rules[1] ? '已丢弃' : '混在数据里') : s.words < 100 ? (rules[2] ? '已重写成一段长描述' : '太短，信息不够') : (s.spec >= 0 && !rules[0] ? '含有猜测' : '合格');
  const ok = SAMPLES.every(s => ['合格', '已丢弃', '已重写成一段长描述'].includes(state(s)));
  return <div className="ld-page ld-split-even">
    <div className="ld-col">
      <p className="ld-text">提示词里已经要求“只写看得见的东西”，大模型还是会编。打开三条规则，看三段示例描述怎样被处理：</p>
      {RULES.map((r, i) => <label key={r} className="ld-check ld-text"><input type="checkbox" checked={rules[i]} onChange={() => flip(i)} />规则 {i + 1}：{r}</label>)}
      <p className={`ld-feedback ${ok ? 'is-good' : 'is-bad'}`} aria-live="polite">
        {ok ? '三段都处理好了。清理后，每段描述平均约 115 个词。' : '还有描述没处理好。猜测和废话会让模型学到错的东西。'}
      </p>
    </div>
    <div className="ld-col">
      {SAMPLES.map(s => {
        const st = state(s);
        const good = st === '合格' || st === '已重写成一段长描述';
        return <div key={s.id} className={`ld-card ${st === '已丢弃' ? '' : good ? 'is-new' : 'is-old'}`} style={{ opacity: st === '已丢弃' ? 0.45 : 1 }}>
          <div className="ld-row"><b>示例 {s.id.toUpperCase()}</b><span className={good ? 'ld-green' : st === '已丢弃' ? 'ld-muted' : 'ld-red'}>· {st}</span></div>
          <p className="ld-text">
            {st === '已重写成一段长描述' ? '左边的男子穿红蓝格子衬衫，站在砖墙旁；右边的母亲穿深蓝 T 恤，在黑色台面的水槽边洗玻璃碗……'
              : s.text.map((t, i) => i === s.spec ? (rules[0] ? <s key={i}>{t}</s> : <mark key={i} style={{ color: C.redHex, background: 'none' }}>{t}</mark>) : <span key={i}>{t}</span>)}
          </p>
        </div>;
      })}
    </div>
  </div>;
}

/* ---------------- p06: architecture ---------------- */
type Path = 'ground' | 'image' | 'region';
export function P06Arch(_: WidgetProps) {
  const [p, setP] = useState<Path>('image');
  const on = (paths: Path[]) => paths.includes(p);
  const Box = ({ x, y, w, h, t, sub, paths, tone = 'blue' }: { x: number; y: number; w: number; h: number; t: string; sub?: string; paths: Path[]; tone?: 'blue' | 'green' | 'orange' }) => {
    const col = tone === 'green' ? C.greenHex : tone === 'orange' ? C.orangeHex : C.blueHex;
    return <g opacity={on(paths) ? 1 : 0.25}>
      <rect x={x} y={y} width={w} height={h} rx="12" fill="#fff" stroke={col} strokeWidth="4" />
      <text x={x + w / 2} y={y + (sub ? h / 2 - 4 : h / 2 + 9)} textAnchor="middle" fontSize="26" fontWeight="800" fill={C.ink}>{t}</text>
      {sub && <text x={x + w / 2} y={y + h / 2 + 26} textAnchor="middle" fontSize="20" fill={C.muted}>{sub}</text>}
    </g>;
  };
  const Arrow = ({ d, paths }: { d: string; paths: Path[] }) =>
    <path d={d} fill="none" stroke={on(paths) ? C.orangeHex : '#c9d1de'} strokeWidth="5" markerEnd="url(#ld-ah)" />;
  const TEXT: Record<Path, string> = {
    ground: '原来的检测任务照常做：解码器的每个物体查询给出一个框，再和短文本里的短语配对，用定位损失训练。',
    image: '整图描述：编码器的两层特征图（缩放到 27×27 和 20×20，共 1129 个视觉词元）经连接层送进大语言模型，让它写出整段长描述。',
    region: '区域描述：每个和真实框配上对的物体查询，单独送进大语言模型，让它说出这个区域的短语，比如“年轻男子”。',
  };
  return <div className="ld-page" style={{ gridTemplateColumns: '960px minmax(0, 1fr)' }}>
    <svg viewBox="0 0 960 560" width="960" height="560" role="img" aria-label="LLMDet 的结构：检测器加大语言模型">
      <defs><marker id="ld-ah" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0 L10 5 L0 10 z" fill={C.orangeHex} /></marker></defs>
      <rect x="10" y="10" width="560" height="540" rx="18" fill="#f6f8fc" stroke="#d7deea" strokeWidth="2" />
      <text x="30" y="46" fontSize="24" fill={C.muted}>检测器（MM-GDINO）</text>
      <Box x={40} y={70} w={200} h={80} t="图片" paths={['ground', 'image', 'region']} />
      <Box x={40} y={190} w={200} h={80} t="骨干网络" sub="训练时冻结" paths={['ground', 'image', 'region']} />
      <Box x={40} y={310} w={200} h={80} t="编码器" sub="输出特征图" paths={['ground', 'image', 'region']} />
      <Box x={320} y={310} w={220} h={80} t="解码器" sub="物体查询" paths={['ground', 'region']} />
      <Box x={320} y={440} w={220} h={80} t="框 + 定位损失" paths={['ground']} tone="green" />
      <Box x={620} y={190} w={140} h={80} t="连接层" paths={['image', 'region']} />
      <Box x={620} y={310} w={320} h={90} t="大语言模型" sub="LLaVA-OneVision-0.5B" paths={['image', 'region']} tone="orange" />
      <Box x={620} y={440} w={320} h={80} t={p === 'region' ? '说出短语“年轻男子”' : '写出整段长描述'} paths={['image', 'region']} tone="green" />
      <Arrow d="M140 150 V186" paths={['ground', 'image', 'region']} />
      <Arrow d="M140 270 V306" paths={['ground', 'image', 'region']} />
      <Arrow d="M240 350 H316" paths={['ground', 'region']} />
      <Arrow d="M430 390 V436" paths={['ground']} />
      <Arrow d="M240 330 C 420 230, 520 230, 616 230" paths={['image']} />
      <Arrow d="M540 330 C 580 300, 590 250, 616 240" paths={['region']} />
      <Arrow d="M690 270 V306" paths={['image', 'region']} />
      <Arrow d="M780 400 V436" paths={['image', 'region']} />
    </svg>
    <div className="ld-col">
      <Chips label="训练任务" value={p} onChange={setP} options={[{ id: 'ground', label: '① 检测' }, { id: 'image', label: '② 整图描述' }, { id: 'region', label: '③ 区域描述' }]} />
      <p className="ld-feedback is-info" aria-live="polite">{TEXT[p]}</p>
      <p className="ld-text ld-muted">三个任务一起训练。大语言模型只在训练时当“老师”，用完就拿掉，检测时不需要它。</p>
    </div>
  </div>;
}

/* ---------------- p07: region-level captions ---------------- */
const PHRASE: Partial<Record<ObjId, string>> = { man: 'Young man.', mother: 'Mother.', dishes: 'Dishes.' };
export function P07Region(_: WidgetProps) {
  const [sel, setSel] = useState<ObjId>('dishes');
  const [ca, setCa] = useState(true);
  const phrase = PHRASE[sel];
  return <div className="ld-page ld-split">
    <Kitchen width={640} label="点一个物体，看大语言模型为它说的短语" onPick={setSel}
      boxes={[{ id: sel, color: phrase ? C.greenHex : C.redHex, label: OBJ[sel].zh }]} />
    <div className="ld-col">
      <p className="ld-text">只看整段长描述，模型很难知道“碗”指的是图上哪一小块。所以作者再加一个任务：<b>点名一个框，让模型说出它是什么</b>。点左图里的东西试试：</p>
      <div className="ld-card">
        <span className="ld-muted">提问：Describe the region in a phrase.</span>
        <b className={phrase ? 'ld-green ld-h' : 'ld-red'} aria-live="polite">{phrase ? `回答：${phrase}` : '这个框在短文本里没有对应的短语，不参加这个任务。'}</b>
      </div>
      <label className="ld-check ld-text"><input type="checkbox" checked={ca} onChange={() => setCa(!ca)} />让物体查询先“回头看”特征图（交叉注意力）</label>
      <p className={`ld-feedback ${ca ? 'is-good' : 'is-bad'}`} aria-live="polite">
        {ca ? '一个物体查询只是一个向量，信息很少；先回头看整张特征图，再说短语。完整模型：LVIS AP 44.5，少见类别 38.6。'
          : '去掉这一步，查询只靠自己那点信息说话：AP 降到 44.0，少见类别降到 35.1。'}
      </p>
      <p className="ld-text ld-muted">每张图最多选 16 个配上对的框来说短语。</p>
    </div>
  </div>;
}

/* ---------------- p08: two-step training ---------------- */
export function P08Train(_: WidgetProps) {
  const [step, setStep] = useState<'s1' | 's2' | 'inf'>('s1');
  const rows: { name: string; s1: string; s2: string; inf: string }[] = [
    { name: '检测器', s1: '冻结', s2: '训练（骨干网络仍冻结）', inf: '使用' },
    { name: '连接层', s1: '训练', s2: '训练', inf: '去掉' },
    { name: '大语言模型', s1: '冻结', s2: '训练（LoRA）', inf: '去掉' },
  ];
  const info = {
    s1: { data: 'LCS 55.8 万条重写过的描述', loss: '只有语言建模损失', goal: '先让大语言模型“读懂”检测器的特征，又不破坏检测器原来学到的东西。' },
    s2: { data: 'GroundingCap-1M', loss: '定位损失 + 语言建模损失', goal: '三个任务一起训练，约 15 万步，8 张 L20 显卡约两天。' },
    inf: { data: '任意图片 + 任意类别名', loss: '—', goal: '检测时把大语言模型拿掉，速度和原来的检测器一样。' },
  }[step];
  const tone = (v: string) => v.startsWith('训练') ? 'ld-orange' : v === '去掉' ? 'ld-muted' : 'ld-blue';
  return <div className="ld-page ld-split-even">
    <div className="ld-col">
      <Chips label="阶段" value={step} onChange={setStep} options={[{ id: 's1', label: '第一步：对齐' }, { id: 's2', label: '第二步：一起训练' }, { id: 'inf', label: '使用时' }]} />
      <table className="ld-table"><thead><tr><th>模块</th><th>这一阶段</th></tr></thead>
        <tbody>{rows.map(r => <tr key={r.name}><td>{r.name}</td><td className={tone(r[step])}><b>{r[step]}</b></td></tr>)}</tbody></table>
      <p className="ld-text">数据：{info.data}　损失：{info.loss}</p>
      <p className="ld-feedback is-info" aria-live="polite">{info.goal}</p>
    </div>
    <div className="ld-col">
      <p className="ld-h">第二步的总损失</p>
      <p className="ld-formula">
        <SymbolHint meaning="L：总损失，训练时让它越小越好。">L</SymbolHint> = <SymbolHint meaning="L_align：词和区域的对齐损失，检测器原有的定位损失之一。">L<sub>align</sub></SymbolHint> + <SymbolHint meaning="L_box：方框回归损失，让框的位置更准。">L<sub>box</sub></SymbolHint> + <SymbolHint meaning="L_lm^image：整图描述的语言建模损失，大语言模型写长描述写得越准，它越小。">L<sub>lm</sub><sup>image</sup></SymbolHint> + <SymbolHint meaning="L_lm^region：区域描述的语言建模损失，模型为每个框说对短语时它小。">L<sub>lm</sub><sup>region</sup></SymbolHint>
      </p>
      <p className="ld-text">前两项是检测器本来的定位损失，后两项是新加的“写描述”损失。写描述的误差会沿着网络传回检测器，逼它把颜色、部件这些细节也编码进特征里。</p>
    </div>
  </div>;
}
