import React, { useState } from 'react';
import type { WidgetProps } from './registry';
import { C, Chips, Kitchen, OBJ, type ObjId } from './ld-kit';
import { SOURCES } from './ld-data';

/* ---------------- p04: Treemap + Quadruple provenance ---------------- */
const QUAD_STATUS: Record<(typeof SOURCES)[number]['id'], { tg: string; b: string; tc: string; tcNew: boolean; bNew: boolean }> = {
  coco: { tg: '沿用类别短语', b: '人工真实框', tc: '复用 ShareGPT4V + ASv2 长描述', tcNew: false, bNew: false },
  v3det: { tg: '沿用 1.3 万类标签', b: '人工真实框', tc: 'Qwen2-VL-72B 全新补写', tcNew: true, bNew: false },
  goldg: { tg: '短文本归并（769k→437k）', b: '原有定位框', tc: 'Qwen2-VL-72B 全新补写', tcNew: true, bNew: false },
  lcs: { tg: '抽取名词短语', b: 'MM-GDINO (Swin-L) 伪标注', tc: '复用 LLaVA-OV / ShareGPT4V', tcNew: false, bNew: true },
};

export function P04Dataset(_: WidgetProps) {
  const [src, setSrc] = useState<(typeof SOURCES)[number]['id']>('goldg');
  const s = SOURCES.find(x => x.id === src)!;
  const q = QUAD_STATUS[src];
  const total = SOURCES.reduce((a, b) => a + b.size, 0);
  // Proportional 2-column treemap in 740 × 300 viewBox:
  // Left col (GoldG 437 + COCO 210 = 647 / 1120 = 57.8% => w=428), Right col (LCS 307 + V3Det 166 = 473 => w=302)
  const rects = [
    { id: 'goldg' as const, x: 0, y: 0, w: 428, h: 202, label: 'GoldG', sub: '437k · 39.0%' },
    { id: 'coco' as const, x: 0, y: 210, w: 428, h: 90, label: 'COCO', sub: '210k · 18.8%' },
    { id: 'lcs' as const, x: 438, y: 0, w: 302, h: 194, label: 'LCS', sub: '307k · 27.4%' },
    { id: 'v3det' as const, x: 438, y: 202, w: 302, h: 98, label: 'V3Det', sub: '166k · 14.8%' },
  ];

  return <div className="ld-page" style={{ gridTemplateColumns: '580px minmax(0, 1fr)' }}>
    <div className="ld-col">
      <div className="ld-row" style={{ justifyContent: 'space-between' }}>
        <p className="ld-h">四元组字段来源（当前：{s.name}）</p>
        <span className="ld-badge is-info">{s.size}k 条</span>
      </div>
      <div className="ld-card"><b>① 图像 I</b><span className="ld-small ld-muted">原始公开图像（{s.kind}）</span></div>
      <div className="ld-card"><b>② 短文本 T<sub>g</sub></b><span className="ld-small ld-muted">{q.tg}</span></div>
      <div className={`ld-card ${q.bNew ? 'is-active' : ''}`}>
        <div className="ld-row" style={{ justifyContent: 'space-between' }}>
          <b>③ 边界框 B</b>
          {q.bNew && <span className="ld-badge is-warn">自动伪标注</span>}
        </div>
        <span className="ld-small ld-muted">{q.b}</span>
      </div>
      <div className={`ld-card ${q.tcNew ? 'is-new' : ''}`}>
        <div className="ld-row" style={{ justifyContent: 'space-between' }}>
          <b className="ld-green">④ 长描述 T<sub>c</sub></b>
          <span className={`ld-badge ${q.tcNew ? 'is-good' : 'is-info'}`}>{q.tcNew ? '72B 模型补写' : '复用现成长描述'}</span>
        </div>
        <span className="ld-small ld-muted">{q.tc}</span>
      </div>
    </div>
    <div className="ld-col">
      <p className="ld-h">GroundingCap-1M 面积构成（合计 {total}k ≈ 112 万）</p>
      <p className="ld-small ld-muted">点击任意区块，查看该数据源的四元组是如何拼装出来的：</p>
      <svg viewBox="0 0 740 300" width="740" height="300" role="img" aria-label="GroundingCap-1M 四个数据源面积占比图">
        {rects.map(r => {
          const active = r.id === src;
          return <g key={r.id} className="ld-click" onClick={() => setSrc(r.id)}>
            <rect x={r.x} y={r.y} width={r.w} height={r.h} rx="14"
              fill={active ? C.greenHex : '#e9eef6'} stroke={active ? '#166534' : '#c6d1e3'} strokeWidth={active ? 4 : 2} />
            <text x={r.x + 20} y={r.y + 42} fontSize="28" fontWeight="800" fill={active ? '#fff' : C.ink}>{r.label}</text>
            <text x={r.x + 20} y={r.y + 74} fontSize="21" fontWeight="600" fill={active ? 'rgba(255,255,255,.92)' : C.muted}>{r.sub}</text>
          </g>;
        })}
      </svg>
      <p className="ld-feedback is-info" aria-live="polite"><b>{s.name}</b>（{s.kind}）：{s.cap}。</p>
    </div>
  </div>;
}

/* ---------------- p05: 3-gate cleaning pipeline ---------------- */
const SAMPLES = [
  { id: 'a', label: '样本 A（含主观推测）', text: ['桌上放着一口锅和几只碗', '，这表明他们可能刚吃完晚饭', '。橱柜是浅色木头做的。'], spec: 1, words: 118, junk: false },
  { id: 'b', label: '样本 B（复读循环）', text: ['图中有一个男人一个男人一个男人一个男人……'], spec: -1, words: 120, junk: true },
  { id: 'c', label: '样本 C（过短漏细节）', text: ['两个人在厨房里。'], spec: -1, words: 6, junk: false },
] as const;

export function P05Clean(_: WidgetProps) {
  const [rules, setRules] = useState([false, false, false]);
  const flip = (i: number) => setRules(r => r.map((x, j) => j === i ? !x : x));
  const toggleAll = () => {
    const allOn = rules.every(Boolean);
    setRules([!allOn, !allOn, !allOn]);
  };
  const RULES = [
    { name: '闸门 1 · 去主观推测', desc: '删掉含 indicating / suggesting / possibly 等猜测分句' },
    { name: '闸门 2 · 筛重复与拒答', desc: '规则过滤复读循环、拒答等无效文本' },
    { name: '闸门 3 · 过短重写', desc: '少于 100 token 的样本交 Qwen2-VL-72B 重新生成' },
  ];
  const state = (s: typeof SAMPLES[number]) =>
    s.junk ? (rules[1] ? '已丢弃' : '残留噪声') : s.words < 100 ? (rules[2] ? '已重写为长描述' : '过短待重写') : (s.spec >= 0 && !rules[0] ? '含主观推测' : '质检通过');
  const cleanCount = SAMPLES.filter(s => ['质检通过', '已丢弃', '已重写为长描述'].includes(state(s))).length;

  return <div className="ld-page ld-split-even">
    <div className="ld-col">
      <div className="ld-row" style={{ justifyContent: 'space-between' }}>
        <p className="ld-h">三道数据质检闸门</p>
        <button className="ld-chip" onClick={toggleAll}>{rules.every(Boolean) ? '全部重置' : '一键全开'}</button>
      </div>
      {RULES.map((r, i) => <div key={r.name} className={`ld-card ld-click ${rules[i] ? 'is-new' : ''}`} onClick={() => flip(i)}>
        <label className="ld-check" onClick={e => e.stopPropagation()}>
          <input type="checkbox" checked={rules[i]} onChange={() => flip(i)} />
          <b>{r.name}</b>
        </label>
        <span className="ld-small ld-muted" style={{ paddingLeft: 38 }}>{r.desc}</span>
      </div>)}
      <p className={`ld-feedback ${cleanCount === 3 ? 'is-good' : 'is-bad'}`} aria-live="polite">
        当前已处理 <b>{cleanCount}/3</b> 类典型噪声。{cleanCount === 3 ? '清洗后的长描述均长稳定在约 115 个英文词。' : '仍有未拦截噪声，直接入库会拉低模型精度。'}
      </p>
    </div>
    <div className="ld-col">
      <p className="ld-h">实时样本分诊结果</p>
      {SAMPLES.map(s => {
        const st = state(s);
        const good = st === '质检通过' || st === '已重写为长描述';
        return <div key={s.id} className={`ld-card ${st === '已丢弃' ? '' : good ? 'is-new' : 'is-old'}`} style={{ opacity: st === '已丢弃' ? 0.5 : 1 }}>
          <div className="ld-row" style={{ justifyContent: 'space-between' }}>
            <b>{s.label}</b>
            <span className={`ld-badge ${good ? 'is-good' : st === '已丢弃' ? 'is-info' : 'is-bad'}`}>{st}</span>
          </div>
          <p className="ld-small">
            {st === '已重写为长描述' ? '左边的男子穿红蓝格子衬衫，站在砖墙旁；右边的母亲穿深蓝 T 恤，在黑色台面的水槽边洗玻璃碗……（115 词）'
              : s.text.map((t, i) => i === s.spec ? (rules[0] ? <s key={i}>{t}</s> : <mark key={i} style={{ color: C.redHex, background: 'rgba(196,63,82,.12)', padding: '0 4px', borderRadius: 4 }}>{t}</mark>) : <span key={i}>{t}</span>)}
          </p>
        </div>;
      })}
    </div>
  </div>;
}

/* ---------------- p06: animated forward / backward gradient / inference-drop architecture ---------------- */
type Path = 'ground' | 'image' | 'region';
type Mode = 'fwd' | 'bwd' | 'inf';

export function P06Arch(_: WidgetProps) {
  const [p, setP] = useState<Path>('image');
  const [mode, setMode] = useState<Mode>('bwd');
  const isInf = mode === 'inf';
  const activeTask: Path = isInf ? 'ground' : p;
  const on = (paths: Path[]) => paths.includes(activeTask);
  const flowColor = mode === 'bwd' ? C.redHex : mode === 'inf' ? C.greenHex : C.orangeHex;

  const Box = ({ x, y, w, h, t, sub, paths, tone = 'blue', dropInInf = false }:
    { x: number; y: number; w: number; h: number; t: string; sub?: string; paths: Path[]; tone?: 'blue' | 'green' | 'orange'; dropInInf?: boolean }) => {
    const col = tone === 'green' ? C.greenHex : tone === 'orange' ? C.orangeHex : C.blueHex;
    const faded = (isInf && dropInInf) || !on(paths);
    return <g opacity={faded ? 0.22 : 1}>
      <rect x={x} y={y} width={w} height={h} rx="12" fill="#fff" stroke={col} strokeWidth="4" strokeDasharray={isInf && dropInInf ? '10 6' : undefined} />
      <text x={x + w / 2} y={y + (sub ? h / 2 - 4 : h / 2 + 9)} textAnchor="middle" fontSize="25" fontWeight="800" fill={C.ink}>{t}</text>
      {sub && <text x={x + w / 2} y={y + h / 2 + 25} textAnchor="middle" fontSize="19" fill={C.muted}>{sub}</text>}
    </g>;
  };

  const Flow = ({ d, paths, back = false }: { d: string; paths: Path[]; back?: boolean }) => {
    const active = on(paths);
    const anim = active ? (mode === 'bwd' && back ? 'ld-anim-bwd' : 'ld-anim-fwd') : '';
    return <path d={d} fill="none" stroke={active ? flowColor : '#d0d7e3'} strokeWidth={active ? 6 : 4}
      className={anim} markerEnd={active && !(mode === 'bwd' && back) ? 'url(#ld-ah-f)' : undefined}
      markerStart={active && mode === 'bwd' && back ? 'url(#ld-ah-b)' : undefined} />;
  };

  const MODE_TEXT: Record<Mode, string> = {
    fwd: activeTask === 'ground'
      ? '前向传播（常规检测）：解码器输出 object query 预测检测框，与短文本短语对齐。'
      : activeTask === 'image'
        ? '前向传播（整图描述）：编码器 p4/p5 特征图缩放到 27×27 与 20×20（1129 token），经投影层送入 LLM 生成长描述。'
        : '前向传播（区域描述）：匹配到真实框的 object query 经投影层送入 LLM，输出该区域的短语。',
    bwd: activeTask === 'ground'
      ? '反向传播（定位损失）：框回归与对齐梯度传回解码器与编码器（骨干网络保持冻结）。'
      : '关键机制 · 梯度回传（红色逆流）：LLM 写错颜色或部件时，语言建模损失的梯度逆向流经投影层，直接雕刻检测器编码器/解码器的视觉特征！',
    inf: '推理部署：拆掉投影层与大语言模型（右侧虚线淡出），只保留左侧检测器——特征已变强，推理速度却与原基线完全一致！',
  };

  return <div className="ld-page" style={{ gridTemplateColumns: '940px minmax(0, 1fr)' }}>
    <svg viewBox="0 0 940 550" width="940" height="550" role="img" aria-label="LLMDet 动态数据流与梯度回传架构图">
      <defs>
        <marker id="ld-ah-f" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0 L10 5 L0 10 z" fill={flowColor} /></marker>
        <marker id="ld-ah-b" viewBox="0 0 10 10" refX="2" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M10 0 L0 5 L10 10 z" fill={flowColor} /></marker>
      </defs>
      <rect x="8" y="8" width="548" height="534" rx="18" fill="#f6f8fc" stroke="#d7deea" strokeWidth="2" />
      <text x="28" y="42" fontSize="22" fontWeight="700" fill={C.muted}>检测器本体（MM-GDINO · 推理保留）</text>
      <rect x="576" y="8" width="356" height="534" rx="18" fill={isInf ? '#f8f9fb' : '#fffaf2'} stroke={isInf ? '#d7deea' : '#f3d2a2'} strokeWidth="2" strokeDasharray={isInf ? '10 8' : undefined} />
      <text x="596" y="42" fontSize="22" fontWeight="700" fill={isInf ? C.muted : C.orangeHex}>{isInf ? '推理期直接移除（零耗时）' : '训练期外挂监督（LLM）'}</text>

      <Box x={36} y={66} w={196} h={76} t="输入图像" paths={['ground', 'image', 'region']} />
      <Box x={36} y={182} w={196} h={76} t="骨干网络" sub="训练时冻结" paths={['ground', 'image', 'region']} />
      <Box x={36} y={298} w={196} h={78} t="编码器" sub="多尺度特征图" paths={['ground', 'image', 'region']} />
      <Box x={310} y={298} w={218} h={78} t="解码器" sub="Object Query" paths={['ground', 'region']} />
      <Box x={310} y={432} w={218} h={78} t="检测框输出" sub={isInf ? '零额外延迟' : '定位损失'} paths={['ground']} tone="green" />

      <Box x={604} y={182} w={150} h={76} t="投影层" paths={['image', 'region']} dropInInf />
      <Box x={604} y={298} w={304} h={84} t="大语言模型" sub="LLaVA-OneVision-0.5B" paths={['image', 'region']} tone="orange" dropInInf />
      <Box x={604} y={432} w={304} h={78} t={activeTask === 'region' ? '区域短语“年轻男子”' : '整图 115 词长描述'} paths={['image', 'region']} tone="green" dropInInf />

      <Flow d="M134 142 V178" paths={['ground', 'image', 'region']} />
      <Flow d="M134 258 V294" paths={['ground', 'image', 'region']} />
      <Flow d="M232 337 H306" paths={['ground', 'region']} back />
      <Flow d="M419 376 V428" paths={['ground']} back />
      <Flow d="M232 316 C 400 220, 500 220, 600 220" paths={['image']} back />
      <Flow d="M528 318 C 566 286, 578 242, 600 228" paths={['region']} back />
      <Flow d="M679 258 V294" paths={['image', 'region']} back />
      <Flow d="M756 382 V428" paths={['image', 'region']} back />
    </svg>
    <div className="ld-col">
      <p className="ld-small ld-muted">1. 选择观察视角（看动态流向）</p>
      <Chips label="流向模式" value={mode} onChange={setMode}
        options={[{ id: 'fwd', label: '前向传播' }, { id: 'bwd', label: '梯度回传' }, { id: 'inf', label: '推理卸载' }]} />
      {!isInf && <>
        <p className="ld-small ld-muted">2. 切换训练分支</p>
        <Chips label="训练任务" value={p} onChange={setP}
          options={[{ id: 'ground', label: '① 检测' }, { id: 'image', label: '② 整图描述' }, { id: 'region', label: '③ 区域描述' }]} />
      </>}
      <p className={`ld-feedback ${mode === 'bwd' ? 'is-bad' : mode === 'inf' ? 'is-good' : 'is-info'}`} aria-live="polite">{MODE_TEXT[mode]}</p>
    </div>
  </div>;
}

/* ---------------- p07: region-level captions + visual cross-attention rays ---------------- */
const PHRASE: Partial<Record<ObjId, string>> = { man: 'Young man.', mother: 'Mother.', dishes: 'Dishes.' };
const ATTN_PTS: [number, number][] = [[140, 180], [280, 260], [420, 160], [580, 220], [720, 200], [840, 260], [620, 440], [820, 460], [310, 440]];

export function P07Region(_: WidgetProps) {
  const [sel, setSel] = useState<ObjId>('dishes');
  const [ca, setCa] = useState(true);
  const phrase = PHRASE[sel];
  const o = OBJ[sel];
  const cx = (o.box[0] + o.box[2]) / 2;
  const cy = (o.box[1] + o.box[3]) / 2;

  return <div className="ld-page ld-split">
    <div className="ld-col">
      <Kitchen width={640} label="点击物体并开关 cross-attention，观察视觉回看连线" onPick={setSel}
        boxes={[{ id: sel, color: phrase ? C.greenHex : C.redHex, label: OBJ[sel].zh, width: 7 }]}>
        {ca && phrase && <g pointerEvents="none">
          {ATTN_PTS.map(([tx, ty], i) => <g key={i}>
            <line x1={cx} y1={cy} x2={tx} y2={ty} stroke={C.orangeHex} strokeWidth="4" opacity="0.65" className="ld-anim-fwd" />
            <circle cx={tx} cy={ty} r="9" fill={C.orangeHex} opacity="0.85" />
          </g>)}
          <circle cx={cx} cy={cy} r="14" fill={C.greenHex} stroke="#fff" strokeWidth="4" />
        </g>}
      </Kitchen>
      <p className="ld-small ld-muted">橙色连线示意新增的 cross-attention：让选中框的 object query 回看整张特征图补足上下文。</p>
    </div>
    <div className="ld-col">
      <p className="ld-text">点击左图物体（推荐点「玻璃碗」「年轻男子」「母亲」），查看区域短语分支如何工作：</p>
      <div className="ld-card">
        <span className="ld-small ld-muted">Prompt：Describe the region in a phrase.</span>
        <b className={phrase ? 'ld-green ld-h' : 'ld-red'} aria-live="polite">{phrase ? `LLM 目标输出：${phrase}` : '该目标在短文本中无对应短语，不参与区域描述训练。'}</b>
      </div>
      <div className={`ld-card ld-click ${ca ? 'is-new' : 'is-old'}`} onClick={() => setCa(!ca)}>
        <label className="ld-check" onClick={e => e.stopPropagation()}>
          <input type="checkbox" checked={ca} onChange={() => setCa(!ca)} />
          <b>启用区域 cross-attention 回看特征图</b>
        </label>
        <div className="ld-row" style={{ paddingLeft: 38 }}>
          <span className={`ld-badge ${ca ? 'is-good' : 'is-bad'}`}>LVIS AP：{ca ? '44.5' : '44.0'}</span>
          <span className={`ld-badge ${ca ? 'is-good' : 'is-bad'}`}>罕见类 APr：{ca ? '38.6' : '35.1 (-3.5)'}</span>
        </div>
      </div>
      <p className={`ld-feedback ${ca ? 'is-good' : 'is-bad'}`} aria-live="polite">
        {ca ? '单个 query 向量信息很窄；回看特征图后，LLM 能结合周围语境准确说出短语，罕见类 APr 提升 3.5 分。'
          : '关闭回看后，query 只能“盲人摸象”式硬猜短语，罕见类 APr 直接从 38.6 跌到 35.1。'}
      </p>
    </div>
  </div>;
}

/* ---------------- p08: timeline stepper + interactive formula linkage ---------------- */
type LossKey = 'align' | 'box' | 'img' | 'reg';
const LOSS_INFO: Record<LossKey, { title: string; mod: string; desc: string; tone: 'is-info' | 'is-good' }> = {
  align: { title: 'L_align（词-区域对齐损失）', mod: '检测器解码器', desc: '沿用 MM-GDINO 原有损失，负责把短文本里的类别词与目标框对齐。', tone: 'is-info' },
  box: { title: 'L_box（边界框回归损失）', mod: '检测器解码器', desc: '沿用原有 L1 / GIoU 回归损失，负责把检测框的四条边拉准。', tone: 'is-info' },
  img: { title: 'L_lm^image（整图长描述损失）', mod: '编码器 → 投影层 → LLM', desc: '核心新增项：逼着检测器编码器在多尺度特征里保留颜色、材质、部件和背景细节。', tone: 'is-good' },
  reg: { title: 'L_lm^region（区域短语损失）', mod: '解码器 Query → CA → LLM', desc: '核心新增项：让单个 object query 与具体语义词精准绑定，补齐整图描述缺少的框级对齐。', tone: 'is-good' },
};

export function P08Train(_: WidgetProps) {
  const [step, setStep] = useState<'s1' | 's2' | 'inf'>('s2');
  const [loss, setLoss] = useState<LossKey>('img');
  const rows: { name: string; s1: string; s2: string; inf: string }[] = [
    { name: '检测器', s1: '冻结', s2: '微调（骨干冻结）', inf: '保留推理' },
    { name: '投影层', s1: '训练', s2: '训练', inf: '移除' },
    { name: '大语言模型', s1: '冻结', s2: 'LoRA 微调', inf: '移除' },
  ];
  const info = {
    s1: { data: 'LCS 55.8 万条长描述', cost: '仅对齐投影层', goal: '先让投影层把检测器特征翻译成 LLM 能读懂的向量，防止冷启动梯度冲毁检测器权重。' },
    s2: { data: 'GroundingCap-1M（112 万）', cost: '15 万步 · 8×L20 约 2 天', goal: '四项损失联合微调，让语言监督反向塑造检测器特征，同时不丢失原有定位能力。' },
    inf: { data: '任意图像 + 自定义词表', cost: '零额外显存与延迟', goal: '部署时直接拆掉投影层和 LLM，速度与参数量与原基线完全一致。' },
  }[step];
  const tone = (v: string) => v.includes('训练') || v.includes('微调') ? 'ld-orange' : v === '移除' ? 'ld-muted' : 'ld-blue';

  return <div className="ld-page ld-split-even">
    <div className="ld-col">
      <div className="ld-step-bar" role="group" aria-label="训练时间轴">
        {([['s1', '阶段一', '投影层对齐'], ['s2', '阶段二', '联合微调'], ['inf', '部署期', '拆掉 LLM']] as const).map(([id, k, sub]) =>
          <button key={id} className={`ld-step-node ${step === id ? 'is-on' : ''}`} onClick={() => setStep(id)}>
            <span className="ld-small ld-muted">{k}</span>
            <b>{sub}</b>
          </button>)}
      </div>
      <table className="ld-table"><thead><tr><th>模块</th><th>当前状态</th></tr></thead>
        <tbody>{rows.map(r => <tr key={r.name}><td>{r.name}</td><td className={tone(r[step])}><b>{r[step]}</b></td></tr>)}</tbody></table>
      <div className="ld-row ld-wrap">
        <span className="ld-badge is-info">数据：{info.data}</span>
        <span className="ld-badge is-warn">{info.cost}</span>
      </div>
      <p className="ld-feedback is-info" aria-live="polite">{info.goal}</p>
    </div>
    <div className="ld-col">
      <p className="ld-h">点击公式中的任意一项，查看它监督哪个模块</p>
      <div className="ld-formula" role="group" aria-label="阶段二总损失公式">
        <span>L =</span>
        <button className={`ld-term ${loss === 'align' ? 'is-on' : ''}`} onClick={() => setLoss('align')}>L<sub>align</sub></button>
        <span>+</span>
        <button className={`ld-term ${loss === 'box' ? 'is-on' : ''}`} onClick={() => setLoss('box')}>L<sub>box</sub></button>
        <span>+</span>
        <button className={`ld-term ${loss === 'img' ? 'is-on' : ''}`} onClick={() => setLoss('img')}>L<sub>lm</sub><sup>image</sup></button>
        <span>+</span>
        <button className={`ld-term ${loss === 'reg' ? 'is-on' : ''}`} onClick={() => setLoss('reg')}>L<sub>lm</sub><sup>region</sup></button>
      </div>
      <div className={`ld-card ${LOSS_INFO[loss].tone === 'is-good' ? 'is-new' : 'is-active'}`}>
        <div className="ld-row" style={{ justifyContent: 'space-between' }}>
          <b>{LOSS_INFO[loss].title}</b>
          <span className="ld-badge is-info">{LOSS_INFO[loss].mod}</span>
        </div>
        <p className="ld-text">{LOSS_INFO[loss].desc}</p>
      </div>
      <p className="ld-small ld-muted">前两项保住“框得准”，后两项逼出“看得细”；阶段一仅启用语言建模损失，阶段二四项齐开。</p>
    </div>
  </div>;
}
