import React, { useRef, useState } from 'react';
import type { WidgetProps } from './registry';
import { C, GridLines, IMG, Photo, Ticket, clamp, svgPoint } from './gap-kit';

// Token counts from Sec. 2.3 (p.2). Text lengths (40 before, 20 after) are illustrative.
const CONFIGS = [
  { id: 'l336', name: 'LLaVA-1.5 · 336×336', W: 24, note: '每块 14×14 像素，24 × 24 = 576 块' },
  { id: 'l672', name: 'LLaVA-1.5 · 672×672', W: 48, note: '分辨率翻倍，48 × 48 = 2304 块' },
  { id: 'mini', name: 'MiniGPTv2 · 448×448', W: 16, note: '相邻 4 块拼成 1 个，共 256 个' },
];
const PRE = 40, POST = 20;

export function S2Tokens(_: WidgetProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const [cfg, setCfg] = useState(0);
  const [pos, setPos] = useState({ r: 9, c: 6 });
  const [down, setDown] = useState(false);
  const { W, note } = CONFIGS[cfg];
  const Ntok = W * W;
  const r = clamp(pos.r, 0, W - 1), c = clamp(pos.c, 0, W - 1);
  const idx = r * W + c;
  const step = IMG / W;
  const pick = (e: React.PointerEvent) => {
    const p = svgPoint(svgRef.current!, e.clientX, e.clientY);
    setPos({ r: clamp(Math.floor(p.y / step), 0, W - 1), c: clamp(Math.floor(p.x / step), 0, W - 1) });
  };
  const choose = (i: number) => {
    const scale = CONFIGS[i].W / W;
    setPos({ r: Math.floor(r * scale), c: Math.floor(c * scale) });
    setCfg(i);
  };
  const key = (e: React.KeyboardEvent) => {
    const d = ({ ArrowLeft: [0, -1], ArrowRight: [0, 1], ArrowUp: [-1, 0], ArrowDown: [1, 0] } as Record<string, number[]>)[e.key];
    if (!d) return;
    e.preventDefault();
    setPos({ r: clamp(r + d[0], 0, W - 1), c: clamp(c + d[1], 0, W - 1) });
  };
  const neighbours = [-2, -1, 0, 1, 2].map(d => idx + d).filter(i => i >= 0 && i < Ntok);
  return <div className="gap-page gap-s2">
    <div className="gap-s2-left">
      <Photo size={540} label="点选任意图块，查看它在序列中的位置编号"
        overlayProps={{ ref: svgRef, tabIndex: 0, onKeyDown: key, className: 'gap-clickable', role: 'button', ...{ 'data-slide-keys': '' },
          onPointerDown: e => { setDown(true); (e.currentTarget as Element).setPointerCapture?.(e.pointerId); pick(e); },
          onPointerMove: e => down && pick(e), onPointerUp: () => setDown(false), onPointerCancel: () => setDown(false) }}>
        <rect x={0} y={0} width={IMG} height={r * step} fill="rgba(39,68,110,.28)" />
        <rect x={0} y={r * step} width={c * step} height={step} fill="rgba(39,68,110,.28)" />
        <GridLines n={W} color="rgba(255,255,255,.7)" width={W > 30 ? 0.4 : 0.7} />
        <rect x={c * step} y={r * step} width={step} height={step} fill="rgba(240,126,71,.35)" stroke={C.orange} strokeWidth={W > 30 ? 2 : 3} />
      </Photo>
    </div>
    <div className="gap-s2-right">
      <div className="gap-row gap-wrap" role="group" aria-label="输入配置">
        {CONFIGS.map((k, i) => <button key={k.id} className={`gap-chip ${cfg === i ? 'is-on' : ''}`} aria-pressed={cfg === i} onClick={() => choose(i)}>{k.name}</button>)}
      </div>
      <ol className="gap-steps">
        <li className="gap-text"><b>切块：</b>{note}。</li>
        <li className="gap-text"><b>转成 token：</b>每块转换成一串数字，这串数字叫一个 token，是模型内部处理的最小单元。</li>
        <li className="gap-text"><b>排成一行：</b>视觉 token 和文字 token 接在一起，送进语言模型。</li>
      </ol>
      <div className="gap-seq" aria-label="送进语言模型的序列">
        <span className="gap-seq-text">系统提示 ×{PRE}</span>
        <span className="gap-seq-vis">
          {neighbours[0] > 0 && <span className="gap-muted">…</span>}
          {neighbours.map(i => <Ticket key={i} tone={i === idx ? 'orange' : 'blue'}>{PRE + i}</Ticket>)}
          {neighbours[neighbours.length - 1] < Ntok - 1 && <span className="gap-muted">…</span>}
        </span>
        <span className="gap-seq-text">问题 ×{POST}</span>
      </div>
      <p className="gap-text" aria-live="polite">你点的图块在第 {r} 行第 {c} 列，共 <b>{Ntok}</b> 个视觉 token。</p>
    </div>
  </div>;
}
