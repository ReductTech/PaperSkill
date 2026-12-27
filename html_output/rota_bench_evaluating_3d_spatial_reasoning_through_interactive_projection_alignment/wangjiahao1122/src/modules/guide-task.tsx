import React from 'react';
import type { WidgetProps } from './registry';
import { G, Tx, Panel, Room, TargetPoly, ShadowPoly, Chip } from './guide-ui';
import { shapePts, projectShape } from './rota-kit';

const tee = shapePts('tee');

/** s03：任务长什么样 —— 三句话说完规则，再用 100% / 17% 把差距摆出来。 */
export const GuideTask: React.FC<WidgetProps> = () => (
  <svg viewBox="0 0 1472 622" width="100%" height="100%" fontFamily="system-ui, sans-serif" style={{ display: 'block' }}>
    {/* 左：任务现场 */}
    <Panel x={0} y={0} w={906} h={392} />
    <Tx x={28} y={46} size={28} weight={600}>现场：一个物体，一个目标影子</Tx>
    <Room x={24} y={62} w={858} h={252} lampX={92} />
    <TargetPoly pts={projectShape(tee, 0, 0, 0)} cx={540} cy={186} s={84} />
    <ShadowPoly pts={projectShape(tee, 0.5, 0.24, 0.14)} cx={512} cy={184} s={84} />
    <Tx x={40} y={286} size={22} color={G.muted}>起始：物体是歪的，影子差一截</Tx>

    {/* 三步 */}
    <g>
      <Chip x={24} y={332} w={268} h={44} label="① 看一眼影子" size={23} stroke={G.line} />
      <Chip x={312} y={332} w={268} h={44} label="② 转一档（只能转）" size={23} stroke={G.line} />
      <Chip x={600} y={332} w={282} h={44} label="③ 再看一眼，接着判断" size={23} stroke={G.line} />
    </g>

    {/* 右：结果 */}
    <Panel x={936} y={0} w={536} h={392} />
    <Tx x={964} y={46} size={28} weight={600}>100 个测试任务</Tx>
    <Tx x={964} y={78} size={21} color={G.muted}>固定不变，人和模型做同一套题</Tx>

    {/* 人类 */}
    <Tx x={964} y={132} size={24}>人类</Tx>
    <rect x={964} y={146} width={360} height={26} rx={5} fill="rgba(104,119,143,0.14)" />
    <rect x={964} y={146} width={360} height={26} rx={5} fill={G.hit} />
    <Tx x={1340} y={166} size={26} weight={700} color={G.hit}>100%</Tx>
    <Tx x={964} y={196} size={20} color={G.muted}>20 位同学各做 4 轮，全部做对</Tx>

    {/* 模型 */}
    <Tx x={964} y={250} size={24}>最好的模型</Tx>
    <rect x={964} y={264} width={360} height={26} rx={5} fill="rgba(104,119,143,0.14)" />
    <rect x={964} y={264} width={360 * 0.17} height={26} rx={5} fill={G.shadow} />
    <Tx x={1340} y={284} size={26} weight={700} color={G.shadow}>17%</Tx>
    <Tx x={964} y={314} size={20} color={G.muted}>其余模型大多低于 10%，有三个是 0</Tx>

    <line x1={964} y1={332} x2={1444} y2={332} stroke={G.line} strokeWidth={2} />
    <Tx x={964} y={364} size={20} color={G.ink}>任务保证有解：从「已知能转回去」的姿态造出来</Tx>

    {/* 底部：三条规则 */}
    <Tx x={0} y={440} size={24} weight={600}>规则只有三条</Tx>
    <g>
      <Panel x={0} y={456} w={476} h={146} />
      <Tx x={24} y={496} size={24} weight={600}>只能转，不能挪</Tx>
      <Tx x={24} y={528} size={21} color={G.muted}>前后推拉会让影子整体变大，</Tx>
      <Tx x={24} y={556} size={21} color={G.muted}>「对上」就不再说明朝向对了</Tx>

      <Panel x={498} y={456} w={476} h={146} />
      <Tx x={522} y={496} size={24} weight={600}>每次只转固定一小档</Tx>
      <Tx x={522} y={528} size={21} color={G.muted}>没有连续的手感，只有几个离散选择，</Tx>
      <Tx x={522} y={556} size={21} color={G.muted}>所以每一步的「方向 + 大小」都要判断</Tx>

      <Panel x={996} y={456} w={476} h={146} />
      <Tx x={1020} y={496} size={24} weight={600}>步数有上限</Tx>
      <Tx x={1020} y={528} size={21} color={G.muted}>不能无限试错，撞对了不算本事；</Tx>
      <Tx x={1020} y={556} size={21} color={G.muted}>要的是每一步都有依据</Tx>
    </g>
  </svg>
);
