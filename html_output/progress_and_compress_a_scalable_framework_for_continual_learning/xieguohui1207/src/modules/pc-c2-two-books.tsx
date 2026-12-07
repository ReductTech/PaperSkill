import React, { useState } from 'react';
import type { WidgetProps } from './registry';
import { C, DeskBg, Notebook, Arrow, Lamp } from './pc-kit';

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

function Shield({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M0 -26 L22 -16 V4 Q22 26 0 36 Q-22 26 -22 4 V-16 Z" fill={C.green} opacity={0.95} stroke={C.sheet} strokeWidth={3} />
      <path d="M-9 2 L-2 10 L11 -6" fill="none" stroke={C.sheet} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
}

export function PcTwoBooks(_props: WidgetProps) {
  const [t, setT] = useState(0.35);
  const cycle = Math.min(2, Math.floor(t));
  const sub = t - cycle;
  const isDay = sub < 0.5;
  const archived = isDay ? cycle : cycle + 1;
  const glow = isDay ? 1 - sub / 0.5 : 0;

  return (
    <div className="pc-col" style={{ gap: 14 }}>
      <div className="pc-scene" style={{ height: 360 }}>
        <svg viewBox="0 0 1472 360" role="img" aria-label={isDay ? '白天在草稿本上学习' : '夜里把草稿本蒸馏进整理本'}>
          <DeskBg w={1472} h={360} night={!isDay} />
          <rect x={0} y={0} width={1472} height={72} fill={isDay ? '#dceaf2' : '#1e2740'} />
          <circle cx={isDay ? 300 + sub * 640 : 1120 - (sub - 0.5) * 640} cy={36} r={22}
            fill={isDay ? '#f6d98a' : '#e8eef8'} opacity={0.95} />
          {isDay ? null : <circle cx={1120 - (sub - 0.5) * 640 - 7} cy={30} r={5} fill="#c8d4ea" opacity={0.7} />}
          <text x={60} y={46} fontSize={28} fontWeight={800} fill={isDay ? C.blue : '#c8d4ea'}>
            {isDay ? '白天 · 进展阶段' : '夜里 · 压缩阶段'}
          </text>

          <text x={210} y={118} fontSize={28} fontWeight={800} fill={C.muted}>草稿本 · 活动列</text>
          <text x={888} y={108} fontSize={28} fontWeight={800} fill={C.muted}>整理本 · 知识库</text>

          <Notebook x={180} y={132} w={420} h={196} cover={C.blue} />
          <g opacity={isDay ? 1 : 0.35}>
            <rect x={222} y={166} width={336} height={128} rx={6} fill={C.sheet} opacity={0.95} />
            <text x={242} y={196} fontSize={28} fontWeight={800} fill={C.blue}>今天要学的科目 D</text>
            {[0, 1, 2].map((i) => (
              <line key={i} x1={242} y1={222 + i * 24} x2={242 + (150 + 40 * glow) * (0.55 + 0.15 * i)} y2={222 + i * 24}
                stroke={C.blue} strokeWidth={4} strokeLinecap="round" opacity={0.75} />
            ))}
          </g>
          {isDay ? null : (
            <g>
              <rect x={180} y={132} width={420} height={196} rx={10} fill={C.frost} opacity={0.6} />
              <text x={390} y={300} textAnchor="middle" fontSize={28} fontWeight={800} fill={C.blue}>冻结：这是"老师"</text>
              <circle cx={500} cy={250} r={17} fill={C.sheet} stroke={C.blue} strokeWidth={3} />
              <rect x={490} y={246} width={20} height={16} rx={4} fill={C.blue} />
            </g>
          )}

          <Notebook x={860} y={122} w={430} h={206} cover={C.green} tabs={archived} tabColor="#c6e7d4" />
          <rect x={898} y={150} width={352} height={120} rx={6} fill={C.sheet} opacity={0.96} />
          {Array.from({ length: archived }).map((_, i) => (
            <g key={i}>
              <rect x={910 + (i % 3) * 112} y={162} width={98} height={44} rx={4} fill={C.sheet2} />
              <text x={922 + (i % 3) * 112} y={192} fontSize={24} fontWeight={800} fill={C.green}>{['A', 'B', 'C'][i]}</text>
            </g>
          ))}
          <text x={1075} y={250} textAnchor="middle" fontSize={28} fontWeight={800} fill={C.green}>
            {archived === 0 ? '还没有归档' : `已归档 ${archived} 个科目`}
          </text>
          {isDay ? null : <Shield x={1258} y={196} s={1.1} />}
          {isDay ? null : <Arrow x1={628} y1={238} x2={842} y2={238} color={C.green} width={7} />}
          {isDay ? null : <text x={735} y={218} textAnchor="middle" fontSize={28} fontWeight={800} fill={C.green}>蒸馏</text>}
          <Lamp x={1350} y={320} night={!isDay} scale={1.05} />
        </svg>
      </div>

      <div className="pc-panel" style={{ height: 222, padding: '18px 24px', gap: 10 }}>
        <div className="pc-ctl-row">
          <span className="pc-tick">白天</span>
          <input className="pc-range" type="range" min={0} max={3} step={0.01} value={t}
            aria-label="拖动一天的转盘" onChange={(e) => setT(Number(e.target.value))} />
          <span className="pc-tick">夜里</span>
        </div>
        <div className="pc-timeline">
          {['第1天', '第1夜', '第2天', '第2夜', '第3天', '第3夜'].map((label, i) => (
            <button key={label} type="button" className={`pc-tickbtn ${Math.abs(t - (i * 0.5 + 0.25)) < 0.13 ? 'is-on' : ''}`}
              onClick={() => setT(i * 0.5 + 0.25)}>{label}</button>
          ))}
        </div>
        <div className={`pc-fb ${isDay ? 'is-blue' : 'is-green'}`}>
          {isDay
            ? '白天（进展）：草稿本可以随意写，整理本冻结；新知识暂时只在这里。'
            : '夜里（压缩）：草稿本冻结当老师，内容被蒸馏进整理本，旧页受 EWC 保护。'}
        </div>
      </div>
    </div>
  );
}
