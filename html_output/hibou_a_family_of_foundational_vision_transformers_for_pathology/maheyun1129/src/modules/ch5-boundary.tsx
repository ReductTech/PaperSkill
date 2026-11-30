import React, { useState } from 'react';
import { FieldDesk, GUIDE, WaxPin } from './field-guide-kit';

export function Ch5Boundary() {
  const [coverage, setCoverage] = useState(16.7);
  const visiblePages = Math.max(2, Math.round(coverage / 100 * 12));
  const hypothetical = coverage > 17;
  return (
    <div className="hibou-boundary-layout">
      <section className="hibou-boundary-copy">
        <div className="hibou-boundary-fact">
          <span>论文实际训练语料</span>
          <strong>≈ 1/6</strong>
          <p>Hibou-L 只使用了完整私有数据的约六分之一。</p>
        </div>
        <div className="hibou-boundary-stamps">
          <div className="is-supported">
            <strong>Hibou-B</strong>
            <span>论文明确：Apache 2.0</span>
          </div>
          <div className="is-unclear">
            <strong>Hibou-L</strong>
            <span>未作同等明确许可说明</span>
          </div>
        </div>
        <label className="hibou-control-block">
          <span>展示语料比例 <b>{coverage.toFixed(1)}%</b></span>
          <input type="range" min="16.7" max="100" step="0.1" value={coverage} onChange={event => setCoverage(Number(event.target.value))} />
          <small>超过 1/6 的部分只是作者预期，不是实验结果。</small>
        </label>
      </section>
      <section className="hibou-boundary-visual">
        <svg viewBox="0 0 860 458" role="img" aria-label={`显示语料 ${coverage.toFixed(1)}%，橙色为实际训练范围，紫色为未来假设`}>
          <FieldDesk width={860} height={458} />
          {Array.from({ length: 12 }, (_, index) => {
            const col = index % 4;
            const row = Math.floor(index / 4);
            const x = 70 + col * 190;
            const y = 105 + row * 102;
            const measured = index < 2;
            const future = !measured && index < visiblePages;
            return (
              <g key={index}>
                <rect
                  x={x}
                  y={y}
                  width="150"
                  height="76"
                  rx="7"
                  fill={measured ? '#f9dfcb' : future ? '#ebe2f8' : '#f2efe7'}
                  stroke={measured ? GUIDE.orange : future ? GUIDE.purple : '#d5cdbd'}
                  strokeWidth={measured || future ? 4 : 2}
                  strokeDasharray={future ? '9 7' : undefined}
                />
                <path d={`M${x + 20} ${y + 25} H${x + 130} M${x + 20} ${y + 43} H${x + 96}`} stroke={measured ? '#a87848' : future ? '#8c75ac' : '#cfc6b5'} strokeWidth="4" strokeLinecap="round" />
                <text x={x + 75} y={y + 67} textAnchor="middle" fontSize="28" fill={GUIDE.muted}>{measured ? '实测' : future ? '假设' : '未用'}</text>
              </g>
            );
          })}
          <WaxPin x={66} y={96} color={GUIDE.orange} />
          <text x="620" y="446" textAnchor="middle" fontSize="28" fill={GUIDE.muted}>橙色 = 已验证范围</text>
        </svg>
        <div className={`hibou-feedback ${hypothetical ? 'is-warning' : 'is-success'}`} aria-live="polite">
          {hypothetical
            ? '更多私有数据可能改善表现，但这不是已验证结果。'
            : '这是论文实际训练使用的范围；结果结论以此为准。'}
        </div>
      </section>
    </div>
  );
}
