import React from 'react';
import { useCoverPlayback } from '../components/CoverPlayback';
import type { WidgetProps } from './registry';
import { FolioBook, StudyBackdrop } from './studyKit';

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

export function SleepCover({ moduleId }: WidgetProps) {
  const { progress, playing } = useCoverPlayback();
  const isNew = moduleId === 'newMethod';
  const reduced = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const p = reduced && !playing ? 0.92 : progress;

  // Phase 1 (0..0.45): Wake / daytime sticky notes arrive on desk
  // Phase 2 (0.45..0.85): Transition (Old: context vanishes / old book smeared; New: Sleep consolidation to new shelf folio + Dream card)
  // Phase 3 (0.85..1.0): Hold final state
  const wakeT = clamp(p / 0.45, 0, 1);
  const sleepT = clamp((p - 0.45) / 0.4, 0, 1);
  const inSleep = p >= 0.45;

  const statusText = !inSleep
    ? '清醒期：新任务信息快速涌入书桌工作区……'
    : isNew
      ? sleepT < 0.75
        ? '睡眠期：低频书架开辟新低秩活页夹，向上蒸馏巩固'
        : '旧卷完好，新知稳固沉淀并经做梦自测强化'
      : sleepT < 0.75
        ? '上下文结束便签清空，强行覆盖旧书页……'
        : '旧知识被涂毁（灾难性遗忘），新知难以留存';

  return (
    <div className="sleep-cover-wrap">
      <svg
        viewBox="0 0 660 300"
        role="img"
        aria-label={isNew ? 'Sleep范式：清醒速记与睡眠归档巩固' : '传统方法：便签清空与旧卷涂毁'}
      >
        <StudyBackdrop width={660} height={300} mode={isNew && inSleep ? 'sleep' : 'wake'} />

        {/* Left: Long-term bookshelf (Low-freq MLP weights) */}
        <rect x="28" y="34" width="248" height="218" rx="10" fill="#e3dac8" stroke="#92400e" strokeWidth="4" />
        <line x1="28" y1="108" x2="276" y2="108" stroke="#92400e" strokeWidth="4" />
        <line x1="28" y1="180" x2="276" y2="180" stroke="#92400e" strokeWidth="4" />
        <text x="152" y="25" textAnchor="middle" fill="#21324a" fontSize="18" fontWeight="800">
          长期参数书架（低频 MLP）
        </text>

        {/* Old books on shelf */}
        <FolioBook x={42} y={54} w={30} h={50} fill={!isNew && inSleep ? '#c43f52' : '#27446e'} label="旧1" />
        <FolioBook x={78} y={54} w={30} h={50} fill={!isNew && inSleep ? '#c43f52' : '#27446e'} label="旧2" />
        <FolioBook x={114} y={54} w={30} h={50} fill={!isNew && inSleep ? '#c43f52' : '#27446e'} label="旧3" />

        {/* Old method red smear on existing books */}
        {!isNew && inSleep && (
          <g opacity={sleepT}>
            <line x1="40" y1="62" x2="146" y2="96" stroke="#c43f52" strokeWidth="5" strokeLinecap="round" />
            <line x1="146" y1="62" x2="40" y2="96" stroke="#c43f52" strokeWidth="5" strokeLinecap="round" />
          </g>
        )}

        {/* New method: newly activated low-rank expert slots on shelf */}
        {isNew && (
          <g>
            <FolioBook
              x={156}
              y={54}
              w={32}
              h={50}
              fill="#228d5c"
              dashed={!inSleep}
              highlight={inSleep}
              label="新A"
            />
            <FolioBook
              x={196}
              y={54}
              w={32}
              h={50}
              fill="#228d5c"
              dashed={sleepT < 0.4}
              highlight={sleepT >= 0.4}
              label="新B"
            />
          </g>
        )}

        {/* Second shelf: Mid-freq */}
        <FolioBook x={42} y={126} w={34} h={50} fill="#27446e" label="中1" />
        <FolioBook x={84} y={126} w={34} h={50} fill="#27446e" label="中2" />
        {isNew && inSleep && (
          <g opacity={sleepT}>
            <FolioBook x={128} y={126} w={34} h={50} fill="#7c3aed" highlight label="梦境" />
          </g>
        )}

        {/* Right: Study desk (Short-term context / High-freq FFN) */}
        <rect x="332" y="164" width="296" height="24" rx="6" fill="#c4b192" stroke="#92400e" strokeWidth="3" />
        <rect x="352" y="188" width="18" height="72" fill="#8b7355" />
        <rect x="590" y="188" width="18" height="72" fill="#8b7355" />
        <text x="480" y="218" textAnchor="middle" fill="#21324a" fontSize="18" fontWeight="800">
          短期书桌（上下文 / 高频块）
        </text>

        {/* Sticky notes arriving during wake */}
        {[0, 1, 2].map((idx) => {
          const appear = clamp(wakeT * 3 - idx * 0.7, 0, 1);
          const fadeOld = !isNew && inSleep ? clamp(1 - sleepT * 1.4, 0, 1) : 1;
          const moveNew = isNew && inSleep ? sleepT : 0;
          const startX = 360 + idx * 82;
          const startY = 110;
          const endX = 160 + idx * 16;
          const endY = 66;
          const cx = startX + (endX - startX) * moveNew;
          const cy = startY + (endY - startY) * moveNew - Math.sin(moveNew * Math.PI) * 34;
          const opacity = appear * fadeOld * (isNew && moveNew > 0.85 ? 1 - (moveNew - 0.85) * 6 : 1);
          return (
            <g key={idx} transform={`translate(${cx} ${cy})`} opacity={opacity}>
              <rect x="0" y="0" width="66" height="46" rx="6" fill="#fff7e6" stroke="#f07e47" strokeWidth="2.5" />
              <line x1="10" y1="16" x2="54" y2="16" stroke="#27446e" strokeWidth="3" strokeLinecap="round" />
              <line x1="10" y1="30" x2="42" y2="30" stroke="#68778f" strokeWidth="3" strokeLinecap="round" />
            </g>
          );
        })}

        {/* Transfer arc in Sleep */}
        {isNew && inSleep && (
          <path
            d="M 450 112 Q 320 38 228 74"
            fill="none"
            stroke="#228d5c"
            strokeWidth="4"
            strokeDasharray="10 6"
            opacity={sleepT}
          />
        )}
      </svg>
      <div className={`sleep-cover-status ${isNew && inSleep ? 'is-success' : ''}`}>{statusText}</div>
    </div>
  );
}
