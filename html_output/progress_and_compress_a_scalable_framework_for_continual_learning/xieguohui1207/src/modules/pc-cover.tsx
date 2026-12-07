import React from 'react';
import { useCoverPlayback } from '../components/CoverPlayback';
import type { WidgetProps } from './registry';
import { C, Handwriting, OpenBook, Notebook, Arrow, Scribble } from './pc-kit';

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

function Shield({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M0 -26 L22 -16 V4 Q22 26 0 36 Q-22 26 -22 4 V-16 Z" fill={C.green} opacity={0.92} stroke={C.sheet} strokeWidth={3} />
      <path d="M-9 2 L-2 10 L11 -6" fill="none" stroke={C.sheet} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
}

export function PcCover({ moduleId }: WidgetProps) {
  const { progress } = useCoverPlayback();
  const isOld = moduleId !== 'newMethod';
  const writeD = clamp((progress - 0.08) / 0.42, 0, 1);
  const erase = clamp((progress - 0.52) / 0.36, 0, 1);
  const transfer = clamp((progress - 0.5) / 0.34, 0, 1);

  if (isOld) {
    return (
      <div className="pc-cover-scene">
        <svg viewBox="0 0 664 324" role="img" aria-label="单一网络学新科目时旧页被涂改">
          <rect width={664} height={324} fill={C.desk2} />
          <OpenBook x={44} y={58} w={576} h={206} left={C.sheet} right={C.sheet} />
          <text x={120} y={44} fontSize={20} fontWeight={800} fill={C.muted}>已学的 A / B / C</text>
          <text x={470} y={44} fontSize={20} fontWeight={800} fill={C.muted}>今天：科目 D</text>
          {[0, 1, 2].map((i) => (
            <g key={i}>
              <rect x={70} y={74 + i * 62} width={196} height={52} rx={6} fill={C.sheet2} opacity={0.7} />
              <text x={84} y={96 + i * 62} fontSize={19} fontWeight={800} fill={C.blue}>{['A', 'B', 'C'][i]}</text>
              <Handwriting x={104} y={82 + i * 62} w={148} h={38} lines={2} opacity={1 - 0.25 * i} />
              <Scribble x={70} y={74 + i * 62} w={196} h={52} opacity={i < 2 ? erase : erase * 0.25} seed={i + 2} />
            </g>
          ))}
          <text x={462} y={96} fontSize={30} fontWeight={800} fill={C.ink}>D</text>
          <rect x={462} y={110} width={130} height={116} rx={6} fill={C.sheet2} opacity={0.45} />
          <Handwriting x={470} y={112} w={112} h={108} lines={4} opacity={writeD} />
          <rect x={462} y={110} width={130} height={116} rx={6} fill={C.blue} opacity={0.06} />
        </svg>
        <div className={`pc-cover-result ${erase > 0.55 ? 'is-bad' : ''}`}>
          {progress < 0.5 ? '正在把 D 写进同一本本子……' : erase > 0.55 ? '旧页被覆盖：A、B 的能力丢失' : '新页写上了，旧页开始被涂改'}
        </div>
      </div>
    );
  }

  return (
    <div className="pc-cover-scene">
      <svg viewBox="0 0 664 324" role="img" aria-label="Progress and Compress 用草稿本学习并把内容归档进受保护的整理本">
        <rect width={664} height={324} fill={C.desk2} />
        <text x={128} y={44} fontSize={20} fontWeight={800} fill={C.muted}>草稿本（活动列）</text>
        <text x={500} y={44} fontSize={20} fontWeight={800} fill={C.muted}>整理本（知识库）</text>
        <Notebook x={44} y={92} w={190} h={160} cover={C.blue} />
        <rect x={70} y={118} width={138} height={104} rx={6} fill={C.sheet} opacity={0.96} />
        <text x={84} y={140} fontSize={22} fontWeight={800} fill={C.blue}>D</text>
        <Handwriting x={100} y={124} w={98} h={74} lines={3} opacity={writeD} color={C.blue} />
        <Notebook x={414} y={72} w={214} h={190} cover={C.green} tabs={transfer > 0.8 ? 1 : 0} tabColor="#bfe6cf" />
        <g opacity={0.2 + 0.8 * transfer}>
          <rect x={446} y={96} width={150} height={86} rx={6} fill={C.sheet} opacity={0.95} />
          <text x={521} y={122} textAnchor="middle" fontSize={19} fontWeight={800} fill={C.muted}>已归档</text>
          <Handwriting x={456} y={132} w={128} h={44} lines={2} color={C.green} opacity={0.55} />
        </g>
        <text x={521} y={208} textAnchor="middle" fontSize={19} fontWeight={800} fill={C.sheet}>A · B 保持完整</text>
        <Shield x={640} y={140} s={1.15} />
        {transfer > 0.05 ? (
          <g opacity={transfer}>
            <Arrow x1={246} y1={176} x2={402} y2={176} color={C.green} width={6} />
            <text x={324} y={160} textAnchor="middle" fontSize={19} fontWeight={800} fill={C.green}>夜里蒸馏</text>
          </g>
        ) : null}
        <text x={139} y={272} textAnchor="middle" fontSize={19} fontWeight={700} fill={C.muted}>白天自由写，夜里归档</text>
      </svg>
      <div className={`pc-cover-result ${transfer > 0.6 ? 'is-good' : ''}`}>
        {progress < 0.5 ? '白天：只动草稿本' : transfer > 0.6 ? '夜里：D 被蒸馏归档，A、B 受保护' : '夜里：正在蒸馏进整理本……'}
      </div>
    </div>
  );
}
