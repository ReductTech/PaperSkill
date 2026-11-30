import React, { useMemo, useState } from 'react';
import { FieldDesk, GUIDE, SpecimenCard } from './field-guide-kit';

type Mode = 'local' | 'global';
const cards = Array.from({ length: 24 }, (_, i) => ({
  id: i,
  col: i % 6,
  row: Math.floor(i / 6),
  variant: i % 3,
  x: 82 + (i % 6) * 166,
  y: 88 + Math.floor(i / 6) * 120,
}));

export function Ch3Attention() {
  const [focusId, setFocusId] = useState(11);
  const [mode, setMode] = useState<Mode>('local');
  const focus = cards[focusId];
  const linked = useMemo(() => cards.filter(card => {
    if (card.id === focusId) return false;
    if (mode === 'local') return Math.abs(card.col - focus.col) <= 1 && Math.abs(card.row - focus.row) <= 1;
    return card.variant === focus.variant && Math.abs(card.id - focusId) >= 6;
  }), [focus, focusId, mode]);
  const feedback = mode === 'local'
    ? '只看邻近块，会漏掉同一张 WSI 远端的相似组织。'
    : '自注意力让远端相似 patch 进入同一个上下文。';
  return (
    <div className="hibou-attention-layout">
      <div className="hibou-scene-frame">
        <svg viewBox="0 0 1472 622" role="img" aria-label={`${mode === 'local' ? '邻近关联' : '全局自注意力'}下选中第 ${focusId + 1} 个图像块`}>
          <FieldDesk />
          <rect x="28" y="28" width="1110" height="566" rx="14" fill="#f3f0e6" stroke="#d5cdbd" />
          <text x="66" y="66" fontSize="28" fontWeight="760" fill={GUIDE.ink}>整张 WSI 的 patch 观察页</text>
          {linked.map(card => (
            <line
              key={`link-${card.id}`}
              x1={focus.x + 66}
              y1={focus.y + 54}
              x2={card.x + 66}
              y2={card.y + 54}
              stroke={mode === 'global' ? GUIDE.blue : '#6d8792'}
              strokeWidth={mode === 'global' ? 5 : 4}
              strokeDasharray={mode === 'global' ? '10 7' : '5 8'}
              opacity=".66"
            />
          ))}
          {cards.map(card => {
            const active = card.id === focusId;
            const linkedCard = linked.some(item => item.id === card.id);
            return (
              <g
                key={card.id}
                role="button"
                tabIndex={0}
                aria-label={`选择第 ${card.id + 1} 个图像块`}
                onClick={() => setFocusId(card.id)}
                onKeyDown={event => {
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    setFocusId(card.id);
                  }
                }}
                className="hibou-svg-button"
              >
                <SpecimenCard
                  x={card.x}
                  y={card.y}
                  w={132}
                  h={108}
                  variant={card.variant}
                  selected={active}
                  faded={mode === 'global' && !active && !linkedCard}
                />
                {linkedCard ? <circle cx={card.x + 116} cy={card.y + 17} r="9" fill={GUIDE.blue} /> : null}
              </g>
            );
          })}
          <g transform="translate(1040 92)">
            <rect width="64" height="440" rx="16" fill="#eee8f4" stroke="#bcaed2" />
            <text x="32" y="36" textAnchor="middle" fontSize="28" fill={GUIDE.purple}>R</text>
            {[0, 1, 2, 3].map(i => (
              <g key={i}>
                <rect x="12" y={64 + i * 86} width="40" height="48" rx="9" fill={mode === 'global' ? GUIDE.purple : '#ded5e9'} opacity={mode === 'global' ? .72 : .55} />
                <circle cx="32" cy={88 + i * 86} r={mode === 'global' ? 9 : 5} fill="#fff" />
              </g>
            ))}
          </g>
          <text x="1072" y="576" textAnchor="middle" fontSize="28" fill={GUIDE.purple}>4 个寄存器</text>
        </svg>
      </div>
      <aside className="hibou-attention-console">
        <div className="hibou-mode-switch" role="group" aria-label="选择注意力范围">
          <button className={mode === 'local' ? 'is-selected' : ''} aria-pressed={mode === 'local'} onClick={() => setMode('local')}>只看邻近</button>
          <button className={mode === 'global' ? 'is-selected' : ''} aria-pressed={mode === 'global'} onClick={() => setMode('global')}>自注意力</button>
        </div>
        <div className="hibou-attention-count">
          <span>可见关联 patch</span>
          <strong>{linked.length}</strong>
        </div>
        <div className={`hibou-feedback ${mode === 'global' ? 'is-success' : 'is-current'}`} aria-live="polite">{feedback}</div>
        <p>教学示意：<b>registers</b> 暂存全局信息，不是疾病标签。</p>
      </aside>
    </div>
  );
}
