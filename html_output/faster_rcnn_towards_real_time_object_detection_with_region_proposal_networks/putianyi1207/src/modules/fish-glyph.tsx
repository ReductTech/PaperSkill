import React from 'react';

/**
 * 卡通鱼：两个模块共用的目标图形。
 * 组成：鱼身（渐变）、背鳍、腹鳍、双叉尾、鳃线、眼睛（含高光）。
 */
export function Fish({ cx, cy, w, h, flip = false, opacity = 1 }: {
  cx: number; cy: number; w: number; h: number; flip?: boolean; opacity?: number;
}) {
  const rx = w / 2;
  const ry = h / 2;
  const dir = flip ? -1 : 1;
  const tailX = cx + dir * rx * 0.86;
  const tailSpread = ry * 0.9;

  return (
    <g opacity={opacity} transform={`translate(${cx} ${cy}) scale(${dir} 1)`}>
      {/* 背鳍 */}
      <path d={`M${-rx * 0.25} ${-ry * 0.72} Q${0} ${-ry * 1.28} ${rx * 0.42} ${-ry * 0.66} Z`} fill="#5f7a58" opacity="0.9" />
      {/* 腹鳍 */}
      <path d={`M${-rx * 0.1} ${ry * 0.6} Q${rx * 0.05} ${ry * 1.12} ${rx * 0.38} ${ry * 0.58} Z`} fill="#5f7a58" opacity="0.85" />
      {/* 尾鳍（双叉） */}
      <path d={`M${rx * 0.72} ${-ry * 0.12} L${rx * 1.18} ${-tailSpread} L${rx * 0.98} 0 L${rx * 1.18} ${tailSpread} L${rx * 0.72} ${ry * 0.12} Z`}
        fill="#6b8762" />
      {/* 鱼身 */}
      <ellipse cx="0" cy="0" rx={rx * 0.95} ry={ry * 0.82} fill="#76906a" />
      <ellipse cx="0" cy={-ry * 0.22} rx={rx * 0.7} ry={ry * 0.32} fill="#8aa47c" opacity="0.7" />
      {/* 鳃线 */}
      <path d={`M${-rx * 0.32} ${-ry * 0.42} Q${-rx * 0.12} 0 ${-rx * 0.3} ${ry * 0.38}`}
        fill="none" stroke="#5c7355" strokeWidth={Math.max(1.5, ry * 0.06)} opacity="0.7" />
      {/* 胸鳍 */}
      <path d={`M${-rx * 0.06} ${ry * 0.06} Q${rx * 0.28} ${ry * 0.42} ${rx * 0.36} ${ry * 0.02} Z`}
        fill="#6b8762" opacity="0.9" />
      {/* 眼睛 */}
      <circle cx={-rx * 0.55} cy={-ry * 0.16} r={Math.max(2.4, ry * 0.14)} fill="#2f3f31" />
      <circle cx={-rx * 0.59} cy={-ry * 0.24} r={Math.max(0.9, ry * 0.05)} fill="#fff" opacity="0.9" />
    </g>
  );
}
