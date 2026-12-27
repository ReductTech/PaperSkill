import React from 'react';
import type { WidgetProps } from './registry';
import { G, Tx, Panel, Room, TargetPoly, ShadowPoly } from './guide-ui';
import { shapePts, projectShape } from './rota-kit';

const tee = shapePts('tee');

/** s02：同一张图，两种问法 —— 一个可以靠二维规律蒙对，一个必须真的知道朝向。 */
export const GuidePurpose: React.FC<WidgetProps> = () => (
  <svg viewBox="0 0 1472 622" width="100%" height="100%" fontFamily="system-ui, sans-serif" style={{ display: 'block' }}>
    {/* 左：只问一句 */}
    <Panel x={0} y={0} w={690} h={430} />
    <Tx x={28} y={48} size={29} weight={600}>只问一句：哪个更像</Tx>
    <Room x={28} y={68} w={634} h={266} lampX={90} />
    <TargetPoly pts={projectShape(tee, 0, 0, 0)} cx={448} cy={208} s={92} />
    <ShadowPoly pts={projectShape(tee, 0.62, 0.3, 0.18)} cx={410} cy={214} s={92} />
    {/* 回答气泡 */}
    <g>
      <rect x={64} y={100} width={236} height={52} rx={12} fill="#fff" stroke={G.line} strokeWidth={2} />
      <Tx x={182} y={134} size={21} color={G.ink} anchor="middle">这个影子更像目标</Tx>
      <line x1={300} y1={140} x2={352} y2={168} stroke={G.line} strokeWidth={2} />
    </g>
    <Tx x={28} y={368} size={21} color={G.miss}>答对了「比较题」，但没回答：往哪转、转多少</Tx>
    <Tx x={28} y={402} size={21} color={G.muted}>它可以靠形状和位置的经验蒙对，不需要建三维</Tx>

    {/* 右：动手转 */}
    <Panel x={782} y={0} w={690} h={430} />
    <Tx x={810} y={48} size={29} weight={600}>转一下，再看一眼</Tx>
    <Room x={810} y={68} w={634} h={266} lampX={62} />
    <TargetPoly pts={projectShape(tee, 0, 0, 0)} cx={1212} cy={208} s={92} />
    <ShadowPoly pts={projectShape(tee, 0.08, 0.04, 0.02)} cx={1206} cy={210} s={92} mode="green" />
    <Tx x={1206} y={330} size={24} color={G.aux} anchor="middle" weight={600}>↻ 转一档</Tx>
    <Tx x={810} y={368} size={21} color={G.hit}>每一步都要判断：往哪边、转多少</Tx>
    <Tx x={810} y={402} size={21} color={G.muted}>影子是压平后的结果，必须真的知道它朝哪边</Tx>

    {/* 底部结论 */}
    <rect x={0} y={452} width={1472} height={148} rx={14} fill="rgba(39,68,110,0.08)" />
    <Tx x={28} y={492} size={20} color={G.muted}>两种问法</Tx>
    <Tx x={28} y={532} size={26} weight={600}>
      同一个画面：前者能靠二维规律蒙对，后者要一步步转出来。
    </Tx>
    <Tx x={28} y={572} size={20} color={G.muted}>RoTA‑Bench 只考后者 —— 因为它要的不是「像」，是「对」。</Tx>
  </svg>
);
