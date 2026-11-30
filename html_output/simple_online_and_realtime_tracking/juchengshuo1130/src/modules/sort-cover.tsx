import React from 'react';
import { useCoverPlayback } from '../components/CoverPlayback';
import type { WidgetProps } from './registry';

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

export function DogShape({ coat = '#d9a45b', ear = '#b57e35', spots = false }: { coat?: string; ear?: string; spots?: boolean }) {
  return (
    <g aria-hidden="true">
      <path d="M-34 -10 Q-52 -26 -44 -40" fill="none" stroke={coat} strokeWidth="9" strokeLinecap="round" />
      <rect x="-26" y="10" width="8" height="24" rx="4" fill={coat} />
      <rect x="-10" y="12" width="8" height="24" rx="4" fill={coat} />
      <rect x="14" y="12" width="8" height="24" rx="4" fill={coat} />
      <rect x="28" y="10" width="8" height="24" rx="4" fill={coat} />
      <ellipse cx="0" cy="0" rx="36" ry="21" fill={coat} />
      {spots && <g fill={ear} opacity=".55"><circle cx="-14" cy="-4" r="7" /><circle cx="8" cy="4" r="6" /><circle cx="-2" cy="-12" r="5" /></g>}
      <circle cx="40" cy="-15" r="16" fill={coat} />
      <ellipse cx="54" cy="-9" rx="11" ry="7.5" fill={coat} />
      <circle cx="60" cy="-11" r="3" fill="#21324a" />
      <ellipse cx="33" cy="-26" rx="7" ry="12" fill={ear} transform="rotate(18 33 -26)" />
      <circle cx="44" cy="-18" r="2.6" fill="#21324a" />
    </g>
  );
}

export function IdTag({ x, y, label, color }: { x: number; y: number; label: string; color: string }) {
  return (
    <g aria-hidden="true">
      <rect x={x - 17} y={y - 15} width="34" height="30" rx="9" fill={color} />
      <text x={x} y={y + 8} textAnchor="middle" fontSize="21" fontWeight="700" fill="#ffffff">{label}</text>
    </g>
  );
}

function ParkBand() {
  return (
    <g aria-hidden="true">
      <rect x="0" y="0" width="664" height="324" fill="#f5f8f0" />
      <rect x="0" y="196" width="664" height="128" fill="#b8c9a7" />
      <path d="M0 262 Q220 238 664 282 L664 324 L0 324 Z" fill="#a9bd94" />
      <path d="M0 250 L664 292" stroke="#92400e" strokeWidth="5" opacity=".35" fill="none" />
      {Array.from({ length: 9 }, (_, i) => (
        <g key={i} stroke="#92400e" strokeWidth="4" opacity=".55">
          <line x1={26 + i * 78} y1="188" x2={26 + i * 78} y2="212" />
        </g>
      ))}
      <line x1="0" y1="196" x2="664" y2="196" stroke="#92400e" strokeWidth="4" opacity=".55" />
      <g fill="#76906a">
        <circle cx="486" cy="196" r="30" /><circle cx="522" cy="186" r="38" /><circle cx="560" cy="198" r="27" />
      </g>
      <g fill="#5d7a52">
        <circle cx="505" cy="182" r="16" /><circle cx="540" cy="176" r="13" />
      </g>
    </g>
  );
}

export function SortCover({ moduleId }: WidgetProps) {
  const { progress } = useCoverPlayback();
  const p = clamp(progress, 0, 1);
  const isNew = moduleId === 'newMethod';
  // Two dogs run left -> right on crossing lanes.
  const ax = 78 + p * 500, ay = 128 + p * 58;
  const bx = 78 + p * 500, by = 232 - p * 58;
  const crossed = p > 0.52;
  const done = p > 0.92;

  if (isNew) {
    const lead = 34;
    return (
      <div className="sx-cover">
        <svg viewBox="0 0 664 324" role="img" aria-label="SORT 一侧：预测框始终领先半步，检测框逐拍扣合，两只狗交叉后编号不变">
          <ParkBand />
          {/* predicted boxes (blue dashed), ahead of each dog */}
          <rect x={ax + lead - 48} y={ay - 46} width="96" height="86" fill="none" stroke="#27446e" strokeWidth="3" strokeDasharray="9 7" />
          <rect x={bx + lead - 48} y={by - 46} width="96" height="86" fill="none" stroke="#27446e" strokeWidth="3" strokeDasharray="9 7" />
          {/* detection boxes (green solid) on the dogs */}
          <rect x={ax - 48} y={ay - 46} width="96" height="86" fill="none" stroke="#228d5c" strokeWidth="3.5" />
          <rect x={bx - 48} y={by - 46} width="96" height="86" fill="none" stroke="#228d5c" strokeWidth="3.5" />
          <g transform={`translate(${ax} ${ay}) scale(.72)`}><DogShape /></g>
          <g transform={`translate(${bx} ${by}) scale(.72)`}><DogShape coat="#e3b96f" ear="#c19245" /></g>
          <IdTag x={ax - 30} y={ay - 66} label="1" color="#27446e" />
          <IdTag x={bx - 30} y={by - 66} label="2" color="#228d5c" />
          {p > 0.12 && (
            <g>
              <rect x="512" y="14" width="138" height="46" rx="10" fill="#27446e" />
              <text x="581" y="46" textAnchor="middle" fontSize="26" fontWeight="700" fill="#fff">260 Hz</text>
            </g>
          )}
        </svg>
        <div className={`sx-cover-note ${done ? 'is-good' : ''}`}>
          {done ? '交叉而过，编号 1、2 各归其主' : '蓝色虚线是预测落点，绿框是这一拍的检测——先预测，再配对'}
        </div>
      </div>
    );
  }

  // Old method: owner with notebook memorising coat patterns; tags stay with lanes, not dogs.
  const tagAx = ax, tagAy = ay; // tag follows dog A before crossing
  const wrongAx = crossed ? bx : ax, wrongAy = crossed ? by : ay;
  const wrongBx = crossed ? ax : bx, wrongBy = crossed ? ay : by;
  return (
    <div className="sx-cover">
      <svg viewBox="0 0 664 324" role="img" aria-label="复杂方法一侧：主人靠记花色辨认，两只狗交叉后编号认错了狗">
        <ParkBand />
        {/* owner with notebook */}
        <g aria-hidden="true">
          <circle cx="34" cy="120" r="13" fill="#e5ae78" />
          <path d="M34 133 L34 178 M34 146 L56 158 M34 146 L16 162" stroke="#21324a" strokeWidth="7" strokeLinecap="round" fill="none" />
          <path d="M34 178 L24 214 M34 178 L46 214" stroke="#21324a" strokeWidth="7" strokeLinecap="round" fill="none" />
          <rect x="48" y="148" width="30" height="24" rx="3" fill="#ffffff" stroke="#c43f52" strokeWidth="2.5" transform="rotate(10 63 160)" />
        </g>
        <g transform={`translate(${ax} ${ay}) scale(.72)`}><DogShape spots /></g>
        <g transform={`translate(${bx} ${by}) scale(.72)`}><DogShape coat="#e3b96f" ear="#c19245" spots /></g>
        <IdTag x={wrongAx - 30} y={wrongAy - 66} label="1" color={crossed ? '#c43f52' : '#27446e'} />
        <IdTag x={wrongBx - 30} y={wrongBy - 66} label="2" color={crossed ? '#c43f52' : '#228d5c'} />
        {crossed && (
          <g fontSize="30" fontWeight="700" fill="#c43f52">
            <text x={wrongAx + 6} y={wrongAy - 58}>?</text>
            <text x={wrongBx + 6} y={wrongBy - 58}>?</text>
          </g>
        )}
        <g>
          <rect x="512" y="14" width="138" height="46" rx="10" fill="#c43f52" />
          <text x="581" y="46" textAnchor="middle" fontSize="24" fontWeight="700" fill="#fff">慢 · 易认错</text>
        </g>
      </svg>
      <div className={`sx-cover-note ${crossed ? 'is-bad' : ''}`}>
        {crossed ? '交叉之后，编号跟住了位置，却认错了狗' : '逐只记花色、留多种假设慢慢裁决……'}
      </div>
    </div>
  );
}
