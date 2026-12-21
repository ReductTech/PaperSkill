import React, { useState } from 'react';
import { SymbolHint } from '../components/SymbolHint';

export function DhTokens() {
  const [offset, setOffset] = useState(0);
  const field = 512;
  const left = 32;
  const crop = 448;
  const cx = left + (offset + 16) * 2;
  const cy = left + (offset + 16) * 2;
  return <div className="dh-page dh-tokens-page">
    <div className="dh-token-scene">
      <svg viewBox="0 0 576 576" role="img" aria-label={`256像素纹样中的224像素裁剪窗，当前水平与垂直偏移${offset}像素`}>
        <rect x="32" y="32" width={field} height={field} rx="16" fill="#d8c6a5" />
        {Array.from({ length: 256 }, (_, i) => {
          const r = Math.floor(i / 16), c = i % 16;
          return <rect key={i} x={32 + c * 32 + 2} y={32 + r * 32 + 2} width="28" height="28" rx="4" fill={['#cdb38e', '#e2d2b5', '#b9a98d', '#d8b7a0'][(i * 7 + r) % 4]} />;
        })}
        <rect x="0" y="0" width="576" height="576" fill="none" stroke="#21324a" strokeWidth="0" />
        <path d={`M0 0H576V576H0Z M${cx} ${cy}V${cy + crop}H${cx + crop}V${cy}Z`} fill="#21324a" fillRule="evenodd" opacity=".5" />
        <rect x={cx} y={cy} width={crop} height={crop} fill="none" stroke="#f07e47" strokeWidth="8" />
        {Array.from({ length: 15 }, (_, i) => <g key={i} stroke="#fff" strokeWidth="2" opacity=".75">
          <line x1={cx + i * 32} y1={cy} x2={cx + i * 32} y2={cy + crop} /><line x1={cx} y1={cy + i * 32} x2={cx + crop} y2={cy + i * 32} />
        </g>)}
        <text x="46" y="24" fontSize="18" fontWeight="800" fill="#27446e">256×256 输入</text>
      </svg>
      <div className="dh-crop-badge" style={{ left: `${18 + offset * 1.05}%` }}>224×224 裁剪窗</div>
    </div>
    <div className="dh-token-panel">
      <label className="dh-slider-label"><span>裁剪窗偏移（像素）</span><b>{offset > 0 ? '+' : ''}{offset}</b></label>
      <input aria-label="裁剪窗偏移" type="range" min="-16" max="16" step="1" value={offset} onChange={e => setOffset(Number(e.target.value))} />
      <div className="dh-token-equation">
        <strong><SymbolHint meaning="P：每个正方形图像块的边长，论文固定为 16 像素。">P = 16</SymbolHint></strong>
        <span>224 ÷ 16 = 14</span>
        <span>14 × 14 = 196 个图像块</span>
        <span>196 + 1 个 <SymbolHint meaning="CLS：可学习的分类令牌，被放在序列最前面，用来汇聚全局信息。">CLS</SymbolHint> = <SymbolHint meaning="N：进入 Transformer 的令牌总数，等于196个图像块令牌加1个 CLS。">N = 197</SymbolHint></span>
      </div>
      <div className="dh-dimension-row"><span>每块展平后线性投影</span><b><SymbolHint meaning="D：每个令牌的嵌入维度；ViT-Base 的隐藏宽度为 768。">D = 768</SymbolHint></b><span>+ 位置嵌入</span></div>
      <div className={`dh-feedback ${offset === 0 ? 'is-ok' : 'is-warn'}`}>
        {offset === 0 ? '中心裁剪：论文实际配方，保留中央 224×224，裁掉四周共 32 像素。' : `探索性偏移 ${offset}px：会改变看到的边缘组织；论文没有在此设置上报告性能。`}
      </div>
    </div>
  </div>;
}
