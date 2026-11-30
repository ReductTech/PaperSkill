import React, { useMemo, useState } from 'react';
import { BrassLens, FieldDesk, GUIDE, SpecimenSwatch } from './field-guide-kit';

const tiles = Array.from({ length: 35 }, (_, i) => ({
  id: i,
  tissue: i < 22,
  score: i < 22 ? .50 + ((i * 13) % 35) / 100 : .18 + ((i * 7) % 24) / 100,
  variant: i % 3,
}));

export function Ch2Tiles() {
  const [offset, setOffset] = useState(0);
  const threshold = .46 + offset;
  const retained = useMemo(() => tiles.filter(tile => tile.score >= threshold), [threshold]);
  const lostTissue = tiles.filter(tile => tile.tissue && tile.score < threshold).length;
  const keptBackground = tiles.filter(tile => !tile.tissue && tile.score >= threshold).length;
  const feedback = offset > .1
    ? `阈值过高：${lostTissue} 个真正组织块被误删。`
    : offset < -.1
      ? `阈值过低：${keptBackground} 个空白背景也进入训练。`
      : '阈值附近：保留组织，去掉大部分背景。';
  const state = offset > .1 ? 'is-error' : offset < -.1 ? 'is-warning' : 'is-success';
  return (
    <div className="hibou-tiles-layout">
      <div className="hibou-scene-frame">
        <svg viewBox="0 0 1472 622" role="img" aria-label={`组织背景阈值演示，保留 ${retained.length} 个图像块`}>
          <FieldDesk />
          <rect x="26" y="26" width="970" height="570" rx="14" fill="#f0ede3" stroke="#d6cfbf" />
          <text x="62" y="68" fontSize="28" fontWeight="750" fill={GUIDE.ink}>WSI 切片台</text>
          <text x="912" y="68" textAnchor="end" fontSize="28" fill={GUIDE.muted}>不重叠 patch</text>
          {tiles.map((tile, index) => {
            const col = index % 7;
            const row = Math.floor(index / 7);
            const x = 94 + col * 126;
            const y = 102 + row * 96;
            const isRetained = tile.score >= threshold;
            const wrongDelete = tile.tissue && !isRetained;
            const wrongKeep = !tile.tissue && isRetained;
            return (
              <g key={tile.id}>
                <rect
                  x={x}
                  y={y}
                  width="108"
                  height="78"
                  rx="6"
                  fill={wrongDelete ? '#f8e1e4' : wrongKeep ? '#fff0df' : isRetained ? '#e5efe9' : '#f8f6ee'}
                  stroke={wrongDelete ? GUIDE.red : wrongKeep ? GUIDE.orange : isRetained ? GUIDE.green : '#d3ccbc'}
                  strokeWidth={wrongDelete || wrongKeep ? 3 : 1.5}
                />
                {tile.tissue ? (
                  <SpecimenSwatch x={x + 54} y={y + 39} size={.31} variant={tile.variant} faded={!isRetained} />
                ) : (
                  <path d={`M${x + 22} ${y + 39} H${x + 86}`} stroke="#d9d4c8" strokeDasharray="6 7" />
                )}
              </g>
            );
          })}
          <line x1="54" y1={92 + (0.46 - threshold) * 800} x2="1038" y2={92 + (0.46 - threshold) * 800} stroke={state === 'is-success' ? GUIDE.green : state === 'is-error' ? GUIDE.red : GUIDE.orange} strokeWidth="5" strokeDasharray="12 8" />
          <BrassLens x={1038} y={96} scale={.55} />
        </svg>
      </div>
      <aside className="hibou-tiles-control">
        <div>
          <span className="hibou-scientific-label">保留图像块</span>
          <strong className="hibou-big-number">{retained.length}</strong>
        </div>
        <label className="hibou-control-block">
          <span>组织 / 背景阈值 <b>{threshold.toFixed(2)}</b></span>
          <input
            type="range"
            min="-0.22"
            max="0.22"
            step="0.01"
            value={offset}
            onChange={event => setOffset(Number(event.target.value))}
          />
          <small>Otsu 基准 + 教学偏移</small>
        </label>
        <div className="hibou-stat-pair">
          <div><b>{13 - keptBackground}</b><span>背景已去除</span></div>
          <div className={lostTissue ? 'has-error' : ''}><b>{lostTissue}</b><span>组织被误删</span></div>
        </div>
        <div className={`hibou-feedback ${state}`} aria-live="polite">{feedback}</div>
      </aside>
    </div>
  );
}
