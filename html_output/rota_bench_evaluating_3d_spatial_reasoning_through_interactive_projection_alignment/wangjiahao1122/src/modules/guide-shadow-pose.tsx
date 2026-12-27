import React, { useState } from 'react';
import type { WidgetProps } from './registry';
import { G, Tx, Panel, Room, TargetPoly, ShadowPoly, Chip } from './guide-ui';
import { shapePts, projectShape } from './rota-kit';

const tee = shapePts('tee');

type Pick = 'fix' | 'press' | 'back' | 'flip';

const MOVES: { key: Pick; label: string; x: number; y: number; verdict: string; tone: string }[] = [
  { key: 'fix', label: '补左边', x: 150, y: 200, verdict: '影子更贴合，朝向也更正 —— 两头都赚', tone: G.hit },
  { key: 'press', label: '压右边', x: 730, y: 200, verdict: '影子更像了，但东西更歪了 —— 这正是模型最常做的一步', tone: G.miss },
  { key: 'back', label: '先退一步', x: 340, y: 112, verdict: '影子暂时差一点，朝向却前进 —— 人更常这么做', tone: G.hit },
  { key: 'flip', label: '翻个面', x: 546, y: 352, verdict: '影子和朝向一起变差 —— 双输的一步', tone: G.miss },
];

/** s04：影子对上了，东西却是歪的 —— 二维吻合与三维朝向会背离。 */
export const GuideShadowPose: React.FC<WidgetProps> = () => {
  const [picked, setPicked] = useState<Pick | null>(null);
  const cur = MOVES.find((m) => m.key === picked);

  return (
    <svg viewBox="0 0 1472 622" width="100%" height="100%" fontFamily="system-ui, sans-serif" style={{ display: 'block' }}>
      <Panel x={0} y={0} w={880} h={470} />
      <Tx x={28} y={46} size={28} weight={600}>影子几乎盖住了轮廓，但东西还歪着 8.4°</Tx>
      <Room x={24} y={62} w={832} h={340} lampX={92} />
      <TargetPoly pts={projectShape(tee, 0, 0, 0)} cx={440} cy={230} s={104} />
      <ShadowPoly pts={projectShape(tee, 0.14, 0.07, 0.04)} cx={436} cy={228} s={104} mode="green" />

      {/* 姿态提示：实线当前，虚线目标 */}
      <g>
        <line x1={440} y1={230} x2={522} y2={196} stroke={G.aux} strokeWidth={3} strokeLinecap="round" />
        <line x1={440} y1={230} x2={440} y2={148} stroke={G.aux} strokeWidth={2.5} strokeDasharray="7 6" opacity={0.6} />
        <Tx x={530} y={190} size={19} color={G.aux}>当前朝向</Tx>
      </g>

      {/* 四个方向 */}
      {MOVES.map((m) => (
        <g key={m.key} onClick={() => setPicked(m.key)} style={{ cursor: 'pointer' }}>
          <circle cx={m.x} cy={m.y} r={38} fill={picked === m.key ? G.shadow : '#fffdf7'} stroke={picked === m.key ? G.shadow : G.line} strokeWidth={2.5} />
          <Tx x={m.x} y={m.y + 7} size={19} weight={600} anchor="middle" color={picked === m.key ? '#fff' : G.ink}>{m.label}</Tx>
        </g>
      ))}
      <Tx x={28} y={428} size={20} color={G.muted}>点一个方向，看它赚的是表面还是朝向</Tx>

      {/* 右：两个读数 + 两条对比 */}
      <Tx x={912} y={40} size={22} color={G.muted}>影子重合</Tx>
      <Tx x={912} y={80} size={40} weight={700} color={G.hit}>0.91</Tx>
      <Tx x={1090} y={40} size={22} color={G.muted}>还差多少</Tx>
      <Tx x={1090} y={80} size={40} weight={700} color={G.miss}>8.4°</Tx>
      <Tx x={1268} y={40} size={22} color={G.muted}>判成功</Tx>
      <Tx x={1268} y={80} size={40} weight={700} color={G.hit}>是</Tx>

      <Tx x={912} y={140} size={24} weight={600}>
        {cur ? cur.verdict : '两个读数指向相反的方向 —— 这就是裂缝所在'}
      </Tx>
      <Tx x={912} y={176} size={21} color={cur ? cur.tone : G.muted}>
        {cur ? '换一步试试，或者记住这一类结果' : '影子算「对上了」，姿态却还没有'}
      </Tx>

      {/* 对比条 1 */}
      <Tx x={912} y={232} size={22} color={G.ink}>选「影子更像、姿态更歪」的比例</Tx>
      <Tx x={912} y={268} size={21} color={G.muted}>模型</Tx>
      <rect x={1000} y={252} width={330} height={20} rx={4} fill="rgba(104,119,143,0.14)" />
      <rect x={1000} y={252} width={330 * 0.54} height={20} rx={4} fill={G.miss} />
      <Tx x={1340} y={268} size={21} weight={700} color={G.miss}>19%</Tx>

      <Tx x={912} y={302} size={21} color={G.muted}>人类</Tx>
      <rect x={1000} y={286} width={330} height={20} rx={4} fill="rgba(104,119,143,0.14)" />
      <rect x={1000} y={286} width={330 * 0.31} height={20} rx={4} fill={G.hit} />
      <Tx x={1340} y={302} size={21} weight={700} color={G.hit}>11%</Tx>

      {/* 对比条 2 */}
      <Tx x={912} y={356} size={22} color={G.ink}>选「先退一步、换真正摆正」的比例</Tx>
      <Tx x={912} y={392} size={21} color={G.muted}>人类</Tx>
      <rect x={1000} y={376} width={330} height={20} rx={4} fill="rgba(104,119,143,0.14)" />
      <rect x={1000} y={376} width={330 * 0.94} height={20} rx={4} fill={G.hit} />
      <Tx x={1340} y={392} size={21} weight={700} color={G.hit}>33%</Tx>

      <Tx x={912} y={426} size={21} color={G.muted}>模型</Tx>
      <Tx x={912} y={452} size={19} color={G.muted}>条形满量程 35%</Tx>
      <rect x={1000} y={410} width={330} height={20} rx={4} fill="rgba(104,119,143,0.14)" />
      <rect x={1000} y={410} width={330 * 0.69} height={20} rx={4} fill={G.shadow} />
      <Tx x={1340} y={426} size={21} weight={700} color={G.shadow}>24%</Tx>

      <rect x={0} y={496} width={1472} height={104} rx={14} fill="rgba(39,68,110,0.08)" />
      <Tx x={28} y={538} size={22} color={G.muted}>这一页要记住的</Tx>
      <Tx x={28} y={576} size={26} weight={600}>
        影子是压平后的结果。压平会丢信息——不同的摆法可能压出同一个影子，所以「对上」只是必要条件。
      </Tx>
    </svg>
  );
};
