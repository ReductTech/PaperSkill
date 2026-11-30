import React, { useState } from 'react';
import { SymbolHint } from '../components/SymbolHint';
import type { WidgetProps } from './registry';
import { DogShape } from './sort-cover';

type Sym = 'u' | 'v' | 's' | 'r' | 'ud' | 'vd' | 'sd';
const info: Record<Sym, { label: React.ReactNode; name: string; role: string }> = {
  u: { label: <SymbolHint meaning="u：边界框中心的横坐标，单位为像素。">u</SymbolHint>, name: '中心横坐标', role: '框中心在图像中左右的位置。拖动它，当前框整体左右移动。' },
  v: { label: <SymbolHint meaning="v：边界框中心的纵坐标，单位为像素。">v</SymbolHint>, name: '中心纵坐标', role: '框中心在图像中上下的位置。拖动它，当前框整体上下移动。' },
  s: { label: <SymbolHint meaning="s：边界框的面积（尺度），单位为平方像素。">s</SymbolHint>, name: '面积（尺度）', role: '框的大小。狗跑近时框变大、跑远时变小——s 记录的就是这个面积。' },
  r: { label: <SymbolHint meaning="r：边界框的宽高比（宽/高），论文假设它恒定。">r</SymbolHint>, name: '宽高比', role: '论文假设宽高比恒定：狗的体型比例不逐帧乱变。所以状态里只有 r 本身、没有它的速度 ṙ——这是 7 维而不是 8 维的原因。' },
  ud: { label: <SymbolHint meaning="u̇：中心横坐标的帧间速度，单位为像素/帧。">u̇</SymbolHint>, name: '横向速度', role: '下一帧的框中心 = 当前中心 + u̇。它决定预测框向左或向右探出多远。' },
  vd: { label: <SymbolHint meaning="v̇：中心纵坐标的帧间速度，单位为像素/帧。">v̇</SymbolHint>, name: '纵向速度', role: '下一帧的框中心在竖直方向移动 v̇。狗跑斜线时 u̇、v̇ 同时起作用。' },
  sd: { label: <SymbolHint meaning="ṡ：面积的帧间变化速度，表示框变大或变小的快慢。">ṡ</SymbolHint>, name: '面积速度', role: '狗迎面跑来时面积逐帧变大，ṡ 为正；跑远时为负。下一帧面积 = s + ṡ。' },
};
const order: Sym[] = ['u', 'v', 's', 'r', 'ud', 'vd', 'sd'];

export function SortState() {
  const [sel, setSel] = useState<Sym>('ud');
  const [u, setU] = useState(350);
  const [v, setV] = useState(250);
  const [scale, setScale] = useState(1); // multiplies base w/h (area proxy for s)
  const [ud, setUd] = useState(38);
  const [vd, setVd] = useState(6);
  const [sd, setSd] = useState(6); // percent area change per frame
  const bw = 170 * scale, bh = 113 * scale; // r = 1.5 constant
  const nextScale = scale * (1 + sd / 100);
  const nbw = 170 * nextScale, nbh = 113 * nextScale;
  const nx = u + ud, ny = v + vd;

  const slider = () => {
    switch (sel) {
      case 'u': return <input type="range" min="170" max="540" step="5" value={u} onChange={e => setU(Number(e.target.value))} aria-label="调整 u" />;
      case 'v': return <input type="range" min="110" max="400" step="5" value={v} onChange={e => setV(Number(e.target.value))} aria-label="调整 v" />;
      case 's': return <input type="range" min="0.6" max="1.5" step="0.05" value={scale} onChange={e => setScale(Number(e.target.value))} aria-label="调整 s" />;
      case 'r': return <input type="range" min="0" max="100" value="50" disabled aria-label="r 被论文假设为恒定，不可调" />;
      case 'ud': return <input type="range" min="-40" max="70" step="2" value={ud} onChange={e => setUd(Number(e.target.value))} aria-label="调整 u̇" />;
      case 'vd': return <input type="range" min="-30" max="30" step="2" value={vd} onChange={e => setVd(Number(e.target.value))} aria-label="调整 v̇" />;
      case 'sd': return <input type="range" min="-25" max="25" step="1" value={sd} onChange={e => setSd(Number(e.target.value))} aria-label="调整 ṡ" />;
    }
  };
  const valueText = () => {
    switch (sel) {
      case 'u': return `${u} 像素`;
      case 'v': return `${v} 像素`;
      case 's': return `${Math.round(170 * 113 * scale * scale)} 像素²`;
      case 'r': return '1.5（恒定）';
      case 'ud': return `${ud} 像素/帧`;
      case 'vd': return `${vd} 像素/帧`;
      case 'sd': return `${sd > 0 ? '+' : ''}${sd}% /帧`;
    }
  };

  return (
    <div className="sx-wrap">
      <div className="sx-main">
        <div className="sx-formula">
          <strong>
            x = [ <SymbolHint meaning="u：边界框中心横坐标（像素）。">u</SymbolHint>,{' '}
            <SymbolHint meaning="v：边界框中心纵坐标（像素）。">v</SymbolHint>,{' '}
            <SymbolHint meaning="s：边界框面积（平方像素）。">s</SymbolHint>,{' '}
            <SymbolHint meaning="r：宽高比，假设恒定。">r</SymbolHint>,{' '}
            <SymbolHint meaning="u̇：横向速度（像素/帧）。">u̇</SymbolHint>,{' '}
            <SymbolHint meaning="v̇：纵向速度（像素/帧）。">v̇</SymbolHint>,{' '}
            <SymbolHint meaning="ṡ：面积变化速度。">ṡ</SymbolHint> ]<sup>ᵀ</sup>
          </strong>
        </div>
        <div className="sx-symlist">
          {order.map(k => (
            <button key={k} type="button" className={`sx-sym ${sel === k ? 'is-on' : ''}`} onClick={() => setSel(k)}>
              <span className="sx-sym-name">{info[k].label} · {info[k].name}</span>
              {k === 'r' && <span className="sx-sym-lock">恒定 · 无 ṙ</span>}
            </button>
          ))}
        </div>
        <div className="sx-slider sx-slider-wide">
          <span>{info[sel].name} <b>{valueText()}</b></span>
          {slider()}
        </div>
        <p className={`sx-feedback ${sel === 'r' ? 'is-bad' : 'is-blue'}`} aria-live="polite">{info[sel].role}</p>
      </div>
      <aside className="sx-side">
        <svg viewBox="0 0 700 520" className="sx-scene" role="img" aria-label="小狗与它的当前框（绿色）和下一帧预测框（蓝色虚线）">
          <rect x="0" y="0" width="700" height="520" fill="#f5f8f0" />
          <rect x="0" y="360" width="700" height="160" fill="#b8c9a7" />
          <path d="M0 408 Q350 388 700 424" stroke="#92400e" strokeWidth="5" opacity=".3" fill="none" />
          <rect x={nx - nbw / 2} y={ny - nbh / 2} width={nbw} height={nbh} fill="none" stroke="#27446e" strokeWidth="3.5" strokeDasharray="10 8" />
          <text x={nx - nbw / 2} y={ny - nbh / 2 - 12} fontSize="23" fontWeight="700" fill="#27446e">下一帧</text>
          <rect x={u - bw / 2} y={v - bh / 2} width={bw} height={bh} fill="none" stroke="#228d5c" strokeWidth="4" />
          <text x={u - bw / 2} y={v - bh / 2 - 12} fontSize="23" fontWeight="700" fill="#228d5c">当前帧</text>
          <g transform={`translate(${u} ${v}) scale(${0.95 * scale})`}><DogShape /></g>
        </svg>
        <p className="sx-text">前四项描述「框现在长什么样」，后三项描述「框正在往哪变」。预测一步，就是把后三项加到前四项上（r 除外）。</p>
      </aside>
    </div>
  );
}

export default SortState;
