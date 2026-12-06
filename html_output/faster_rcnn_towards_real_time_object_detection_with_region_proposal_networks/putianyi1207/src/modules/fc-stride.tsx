import React, { useRef, useState } from 'react';

const IMG_X = 40;
const IMG_Y = 70;
const IMG_W = 720;
const IMG_H = 432;
const COLS = 60;
const ROWS = 40;
const CW = IMG_W / COLS;
const CH = IMG_H / ROWS;
const RF_SCALE = IMG_W / 1000;

export function FcStride() {
  const [gi, setGi] = useState(30);
  const [gj, setGj] = useState(20);
  const [backbone, setBackbone] = useState<'vgg' | 'zf'>('vgg');
  const dragging = useRef(false);
  const svgRef = useRef<SVGSVGElement>(null);

  const rf = backbone === 'vgg' ? 228 : 171;
  const cellX = IMG_X + gi * CW;
  const cellY = IMG_Y + gj * CH;
  const cx = cellX + CW / 2;
  const cy = cellY + CH / 2;
  const rfSize = rf * RF_SCALE;
  const x0 = gi * 16;
  const y0 = gj * 16;

  const move = (clientX: number, clientY: number) => {
    const svg = svgRef.current;
    if (!svg) return;
    const r = svg.getBoundingClientRect();
    const vx = ((clientX - r.left) / r.width) * 780;
    const vy = ((clientY - r.top) / r.height) * 560;
    const nextGi = Math.max(0, Math.min(COLS - 1, Math.floor((vx - IMG_X) / CW)));
    const nextGj = Math.max(0, Math.min(ROWS - 1, Math.floor((vy - IMG_Y) / CH)));
    setGi(nextGi);
    setGj(nextGj);
  };

  const feedback = backbone === 'vgg'
    ? `第 (${gi + 1}, ${gj + 1}) 格 → 原图 x=${x0}–${x0 + 16}、y=${y0}–${y0 + 16}；该位置 9 个锚框，整图 60×40×9≈21600 个；228 像素视野把邻域也算进来。`
    : `第 (${gi + 1}, ${gj + 1}) 格仍是 16×16 像素；ZF 感受野 171 像素，比 VGG 的 228 小，锚框数量同为每位置 9 个。`;

  return (
    <div className="fc-root">
      <div className="fc-abs" style={{ left: 0, top: 0, width: 780, height: 560 }}>
        <svg ref={svgRef} viewBox="0 0 780 560" className="fc-svg" role="img"
          aria-label="在特征图上移动浮标，原图的 16 像素格子与感受野同步高亮">
          <defs>
            <clipPath id="fc-stride-clip"><rect x={IMG_X} y={IMG_Y} width={IMG_W} height={IMG_H} rx="8" /></clipPath>
          </defs>
          <text x={IMG_X} y="48" fontSize="28" fill="#68778f">原图 1000 × 600 像素</text>
          <text x={IMG_X + IMG_W} y="48" textAnchor="end" fontSize="28" fill="#68778f">特征图 60 × 40 格</text>
          <g clipPath="url(#fc-stride-clip)">
            <rect x={IMG_X} y={IMG_Y} width={IMG_W} height={IMG_H} fill="#e9f0e1" />
            <ellipse cx="380" cy="300" rx="150" ry="90" fill="#cddcc2" />
            <ellipse cx="560" cy="380" rx="110" ry="60" fill="#cddcc2" />
            {Array.from({ length: COLS + 1 }, (_, i) => (
              <line key={`c${i}`} x1={IMG_X + i * CW} y1={IMG_Y} x2={IMG_X + i * CW} y2={IMG_Y + IMG_H} className="fc-grid" />
            ))}
            {Array.from({ length: ROWS + 1 }, (_, j) => (
              <line key={`r${j}`} x1={IMG_X} y1={IMG_Y + j * CH} x2={IMG_X + IMG_W} y2={IMG_Y + j * CH} className="fc-grid" />
            ))}
            <rect x={cx - rfSize / 2} y={cy - rfSize / 2} width={rfSize} height={rfSize}
              fill="rgba(240,126,71,0.08)" stroke="#f07e47" strokeWidth="3" strokeDasharray="10 7" />
            <rect x={cellX} y={cellY} width={CW} height={CH} fill="#27446e" opacity="0.55" />
            <rect x={cellX - 5} y={cellY - 5} width={CW + 10} height={CH + 10} fill="none" stroke="#27446e" strokeWidth="3" />
            <text x={cellX + CW + 10} y={cellY + CH + 22} fontSize="24" fill="#27446e">该位置 9 个锚框</text>
          </g>
          {(() => {
            const rightX = cx + rfSize / 2 + 10;
            const leftX = cx - rfSize / 2 - 10;
            const useRight = rightX + 210 <= 760;
            const labelX = useRight ? rightX : leftX;
            const labelY = Math.max(cy - rfSize / 2 + 26, 34);
            return (
              <text x={labelX} y={labelY} textAnchor={useRight ? 'start' : 'end'} fontSize="28" fill="#f07e47">{rf} px 感受野</text>
            );
          })()}
          <g>
            <circle cx={cx} cy={cy} r="10" fill="#f07e47" stroke="#fff" strokeWidth="3" />
            <line x1={cx} y1={cy + 10} x2={cx} y2={cy + 26} stroke="#92400e" strokeWidth="3" />
          </g>
          <rect x={cellX - 2} y={cellY - 2} width={CW + 4} height={CH + 4} fill="transparent" />
          <line x1={IMG_X} y1={IMG_Y + IMG_H + 26} x2={IMG_X + CW * 4} y2={IMG_Y + IMG_H + 26} stroke="#21324a" strokeWidth="3" />
          <text x={IMG_X + CW * 4 + 10} y={IMG_Y + IMG_H + 50} fontSize="28" fill="#21324a">4 格 = 64 像素</text>
          <rect x={IMG_X} y={IMG_Y} width={IMG_W} height={IMG_H} fill="transparent"
            tabIndex={0} role="slider" aria-label="特征图位置" aria-valuenow={gi + 1} aria-valuemin={1} aria-valuemax={60}
            style={{ cursor: 'grab' }}
            onPointerDown={(e) => { dragging.current = true; e.currentTarget.setPointerCapture(e.pointerId); move(e.clientX, e.clientY); }}
            onPointerMove={(e) => { if (dragging.current) move(e.clientX, e.clientY); }}
            onPointerUp={(e) => { dragging.current = false; e.currentTarget.releasePointerCapture(e.pointerId); }}
            onKeyDown={(e) => {
              if (e.key === 'ArrowLeft') { e.preventDefault(); setGi((v) => Math.max(0, v - 1)); }
              if (e.key === 'ArrowRight') { e.preventDefault(); setGi((v) => Math.min(COLS - 1, v + 1)); }
              if (e.key === 'ArrowUp') { e.preventDefault(); setGj((v) => Math.max(0, v - 1)); }
              if (e.key === 'ArrowDown') { e.preventDefault(); setGj((v) => Math.min(ROWS - 1, v + 1)); }
            }} />
        </svg>
      </div>

      <div className="fc-abs fc-col" style={{ left: 812, top: 0, width: 660, height: 640, gap: 12 }}>
        <div className="fc-h">一个小窗口，看到多大范围</div>
        <div className="fc-legend">
          <span><i className="fc-dot" style={{ background: '#27446e' }} />当前格</span>
          <span><i className="fc-dot" style={{ background: '#f07e47' }} />有效感受野</span>
        </div>
        <div className="fc-row" style={{ gap: 12 }}>
          {(['vgg', 'zf'] as const).map((b) => (
            <button key={b} className="fc-btn" aria-pressed={backbone === b} onClick={() => setBackbone(b)}>
              {b === 'vgg' ? 'VGG-16' : 'ZF'}
            </button>
          ))}
        </div>
        <div className="fc-panel fc-col" style={{ gap: 6 }}>
          <div className="fc-row" style={{ justifyContent: 'space-between' }}>
            <span className="fc-muted">当前格坐标</span><span className="fc-num">({gi + 1}, {gj + 1})</span>
          </div>
          <div className="fc-row" style={{ justifyContent: 'space-between' }}>
            <span className="fc-muted">这一格对应的原图 x</span><span className="fc-num">x {x0}–{x0 + 16}</span>
          </div>
          <div className="fc-row" style={{ justifyContent: 'space-between' }}>
            <span className="fc-muted">一格在特征图上多大</span><span className="fc-num">16 × 16 px</span>
          </div>
          <div className="fc-row" style={{ justifyContent: 'space-between' }}>
            <span className="fc-muted">换算回原始尺度</span><span className="fc-num">≈ 10 px</span>
          </div>
          <div className="fc-row" style={{ justifyContent: 'space-between' }}>
            <span className="fc-muted">有效感受野（随骨干变）</span>
            <span className="fc-big" style={{ fontSize: 30, color: '#f07e47' }}>{rf} px</span>
          </div>
        </div>
        <div className="fc-panel fc-col" style={{ gap: 4, padding: '10px 16px' }}>
          <span className="fc-muted">拖动浮标时：变的是格坐标与它对应的原图范围；不变的是步幅 16、缩放 s=600、每位置 9 个锚框。</span>
          <span className="fc-muted">切换骨干时：只有有效感受野变（VGG 228 / ZF 171），其余量都不动。</span>
        </div>
      </div>

      <div className="fc-abs" style={{ left: 0, top: 656, width: 1472, height: 96 }}>
        <div className="fc-fb" style={{ height: '100%' }}>
          <span>{feedback}</span>
        </div>
      </div>
    </div>
  );
}
