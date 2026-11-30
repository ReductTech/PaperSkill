import React, { useMemo, useRef, useState } from 'react';
import { BrassLens, FieldDesk, GUIDE, SpecimenCard } from './field-guide-kit';

const cards = Array.from({ length: 18 }, (_, i) => ({
  id: i,
  x: 92 + (i % 6) * 128,
  y: 74 + Math.floor(i / 6) * 148,
  variant: i % 3,
}));

export function Ch1Bottleneck() {
  const [lampX, setLampX] = useState(210);
  const svgRef = useRef<SVGSVGElement>(null);
  const dragging = useRef(false);
  const inspected = useMemo(() => cards.filter(card => card.x + 120 < lampX + 125).length, [lampX]);
  const feedback = lampX < 360
    ? '你能看见切片，但大多数还没有标签。'
    : lampX < 720
      ? '越往深处整理，需要专家确认的病例越多。'
      : '可观察样本在增长，可信标签仍跟不上。';
  const move = (clientX: number) => {
    const rect = svgRef.current?.getBoundingClientRect();
    if (!rect) return;
    setLampX(Math.max(110, Math.min(900, ((clientX - rect.left) / rect.width) * 1472)));
  };
  return (
    <div className="hibou-stage hibou-bottleneck-layout">
      <div className="hibou-scene-frame">
        <svg
          ref={svgRef}
          viewBox="0 0 1472 622"
          role="slider"
          tabIndex={0}
          aria-label="移动观察灯检查标本"
          aria-valuemin={110}
          aria-valuemax={900}
          aria-valuenow={Math.round(lampX)}
          onPointerDown={event => {
            dragging.current = true;
            event.currentTarget.setPointerCapture(event.pointerId);
            move(event.clientX);
          }}
          onPointerMove={event => {
            if (dragging.current) move(event.clientX);
          }}
          onPointerUp={() => { dragging.current = false; }}
          onKeyDown={event => {
            if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
              event.preventDefault();
              setLampX(value => Math.max(110, Math.min(900, value + (event.key === 'ArrowRight' ? 40 : -40))));
            }
          }}
        >
          <FieldDesk />
          <rect x="36" y="34" width="850" height="530" rx="14" fill="#e6eadf" stroke="#c6cdbf" />
          <text x="74" y="67" fontSize="28" fontWeight="750" fill={GUIDE.ink}>病理观察柜</text>
          {[0, 1, 2].map(row => (
            <path key={row} d={`M73 ${194 + row * 148} H845`} stroke="#aeb7a8" strokeWidth="10" strokeLinecap="round" />
          ))}
          {cards.map(card => (
            <SpecimenCard
              key={card.id}
              x={card.x}
              y={card.y}
              w={106}
              h={108}
              variant={card.variant}
              faded={card.x + 120 > lampX + 125}
            />
          ))}
          <g transform={`translate(${lampX} 560)`} aria-hidden="true">
            <path d="M0 0 V-48" stroke="#7e5d36" strokeWidth="10" strokeLinecap="round" />
            <ellipse cx="0" cy="-53" rx="58" ry="16" fill="#f5c867" stroke="#95692f" strokeWidth="6" />
            <path d={`M-92 -38 L${lampX < 500 ? -20 : 20} 170 H${lampX < 500 ? 120 : 150} L108 -38Z`} fill="#f7df9b" opacity=".20" />
          </g>
          <BrassLens x={lampX + 10} y={492} scale={.7} />
          <rect x="930" y="34" width="500" height="530" rx="14" fill="#faf7ec" stroke="#d5cebe" />
          <text x="1180" y="80" textAnchor="middle" fontSize="34" fontWeight="800" fill={GUIDE.ink}>标注工作台</text>
          <text x="1180" y="134" textAnchor="middle" fontSize="44" fontWeight="820" fill={GUIDE.orange}>{inspected} 张已检查</text>
          <text x="1180" y="176" textAnchor="middle" fontSize="28" fill={GUIDE.muted}>可信类别标签：3 张</text>
          {[0, 1, 2].map(i => (
            <g key={i} transform={`translate(${1020 + i * 50} 220) rotate(${i * 5 - 5})`}>
              <rect width="112" height="54" rx="6" fill="#fffdf6" stroke={GUIDE.green} strokeWidth="3" />
              <path d="M15 22 H88 M15 35 H62" stroke={GUIDE.ink} strokeWidth="3" strokeLinecap="round" opacity=".58" />
            </g>
          ))}
          <path d="M992 318 H1368" stroke="#d6cdbd" />
          <text x="1180" y="366" textAnchor="middle" fontSize="34" fontWeight="780" fill={GUIDE.ink}>还缺什么？</text>
          <text x="1180" y="414" textAnchor="middle" fontSize="28" fill={GUIDE.ink}>不是像素，而是逐块可信的疾病标签。</text>
          <text x="1180" y="488" textAnchor="middle" fontSize="44" fontWeight="800" fill={GUIDE.red}>WSI 很多</text>
          <text x="1180" y="535" textAnchor="middle" fontSize="28" fill={GUIDE.muted}>可靠标注仍然稀缺</text>
        </svg>
      </div>
      <div className="hibou-readout">
        <strong>拖动观察灯</strong>
        <p>查看柜里的标本，并留意右侧标签盘。</p>
        <input
          type="range"
          min="110"
          max="900"
          value={lampX}
          aria-label="观察灯位置"
          onChange={event => setLampX(Number(event.target.value))}
        />
        <div className={`hibou-feedback ${lampX > 720 ? 'is-warning' : 'is-current'}`} aria-live="polite">{feedback}</div>
      </div>
    </div>
  );
}
