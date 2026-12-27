import React from 'react';
import type { WidgetProps } from './registry';
import { G, Tx, Panel, Arrow } from './guide-ui';

/** 缩略图片：一张小图 + 两个检测框。swap=true 时「上面那个反而更近」。 */
const MiniImage: React.FC<{ x: number; y: number; w: number; h: number; swap?: boolean }> = ({ x, y, w, h, swap }) => {
  const horizon = y + h * 0.56;
  const near = swap ? { bx: x + w * 0.56, by: y + h * 0.20, s: w * 0.20 } : { bx: x + w * 0.16, by: y + h * 0.66, s: w * 0.21 };
  const far = swap ? { bx: x + w * 0.14, by: y + h * 0.68, s: w * 0.19 } : { bx: x + w * 0.56, by: y + h * 0.22, s: w * 0.17 };
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={8} fill="#dfe7ef" />
      <rect x={x} y={horizon} width={w} height={y + h - horizon} rx={8} fill="#e9e2d4" />
      <line x1={x} y1={horizon} x2={x + w} y2={horizon} stroke="#cfc6b6" strokeWidth={2} />
      <rect x={near.bx} y={near.by} width={near.s} height={near.s * 0.8} rx={4} fill={G.shadow} opacity={0.85} />
      <rect x={near.bx - 3} y={near.by - 3} width={near.s + 6} height={near.s * 0.8 + 6} rx={6} fill="none" stroke={G.hit} strokeWidth={2.5} />
      <rect x={far.bx} y={far.by} width={far.s} height={far.s * 0.8} rx={4} fill={G.muted} opacity={0.55} />
      <rect x={far.bx - 3} y={far.by - 3} width={far.s + 6} height={far.s * 0.8 + 6} rx={6} fill="none" stroke={G.muted} strokeWidth={2} strokeDasharray="6 4" />
    </g>
  );
};

/** s09：两条路线，同一个陷阱 —— 普通样本上它们永远一致。 */
export const GuideRoutes: React.FC<WidgetProps> = () => (
  <svg viewBox="0 0 1472 622" width="100%" height="100%" fontFamily="system-ui, sans-serif" style={{ display: 'block' }}>
    {/* 路线 A */}
    <Panel x={0} y={0} w={856} h={290} />
    <Tx x={24} y={40} size={24} weight={700} color={G.shadow}>路线 A</Tx>
    <Tx x={24} y={66} size={21} color={G.muted}>框内平均深度</Tx>
    <MiniImage x={24} y={82} w={200} h={160} />
    <Tx x={124} y={268} size={19} color={G.muted} anchor="middle">一张图 + 两个检测框</Tx>

    <Arrow x1={246} y={162} x2={306} />
    <rect x={316} y={98} width={182} height={128} rx={10} fill="rgba(39,68,110,0.06)" stroke={G.line} strokeWidth={2} />
    <Tx x={407} y={144} size={22} anchor="middle">把框里的</Tx>
    <Tx x={407} y={174} size={22} anchor="middle">深度值平均</Tx>
    <Tx x={407} y={204} size={19} color={G.muted} anchor="middle">得到一个数</Tx>

    <Arrow x1={508} y={162} x2={568} />
    <rect x={578} y={98} width={250} height={128} rx={10} fill="#fff" stroke={G.line} strokeWidth={2} />
    <Tx x={703} y={142} size={22} anchor="middle">谁近谁远</Tx>
    <Tx x={703} y={180} size={24} weight={700} anchor="middle" color={G.hit}>下面那个更近</Tx>

    {/* 路线 B */}
    <Panel x={0} y={322} w={856} h={290} />
    <Tx x={24} y={362} size={24} weight={700} color={G.target}>路线 B</Tx>
    <Tx x={24} y={388} size={21} color={G.muted}>越靠下越近（纯二维）</Tx>
    <MiniImage x={24} y={404} w={200} h={160} />
    <Tx x={124} y={590} size={19} color={G.muted} anchor="middle">同一张图</Tx>

    <Arrow x1={246} y={484} x2={306} />
    <rect x={316} y={420} width={182} height={128} rx={10} fill="rgba(240,126,71,0.10)" stroke={G.line} strokeWidth={2} />
    <Tx x={407} y={466} size={22} anchor="middle">看框在画面</Tx>
    <Tx x={407} y={496} size={22} anchor="middle">里的高低</Tx>
    <Tx x={407} y={526} size={19} color={G.muted} anchor="middle">不看深度</Tx>

    <Arrow x1={508} y={484} x2={568} />
    <rect x={578} y={420} width={250} height={128} rx={10} fill="#fff" stroke={G.line} strokeWidth={2} />
    <Tx x={703} y={464} size={22} anchor="middle">谁近谁远</Tx>
    <Tx x={703} y={502} size={24} weight={700} anchor="middle" color={G.hit}>下面那个更近</Tx>

    {/* 右：结论 */}
    <rect x={880} y={0} width={592} height={612} rx={16} fill="rgba(39,68,110,0.06)" />
    <Tx x={908} y={44} size={24} weight={700}>两条路给出同一个答案</Tx>
    <Tx x={908} y={88} size={21} color={G.ink}>普通样本上，它们永远一致 ——</Tx>
    <Tx x={908} y={118} size={21} color={G.ink}>一致很容易被当成「方法有效」的证据。</Tx>
    <line x1={908} y1={146} x2={1444} y2={146} stroke={G.line} strokeWidth={2} />
    <Tx x={908} y={184} size={21} color={G.miss}>但这只说明：这批样本分不开两条路。</Tx>
    <Tx x={908} y={214} size={21} color={G.miss}>它不能说明路线 A 真的读到了深度。</Tx>
    <line x1={908} y1={242} x2={1444} y2={242} stroke={G.line} strokeWidth={2} />

    <Tx x={908} y={280} size={22} weight={600}>差别不在结论，在依据</Tx>
    <circle cx={918} cy={312} r={5} fill={G.shadow} />
    <Tx x={934} y={319} size={20} color={G.ink}>路线 A 的依据应该是「深度」</Tx>
    <circle cx={918} cy={346} r={5} fill={G.target} />
    <Tx x={934} y={353} size={20} color={G.ink}>路线 B 的依据是「画面位置」</Tx>
    <Tx x={908} y={392} size={20} color={G.muted}>普通照片里这两件事高度相关，所以分不出来。</Tx>

    <rect x={908} y={418} width={536} height={74} rx={10} fill="rgba(196,63,82,0.09)" />
    <Tx x={928} y={448} size={20} weight={600} color={G.miss}>要分开它们，得让两条路的结论不一样。</Tx>
    <Tx x={928} y={476} size={20} color={G.miss}>下一题就是这样一个样本。</Tx>

    <Tx x={908} y={530} size={19} color={G.muted}>注：两个框一近一远；位置与深度在普通照片里</Tx>
    <Tx x={908} y={556} size={19} color={G.muted}>高度相关，这正是二维捷径能奏效的原因。</Tx>
    <Tx x={908} y={596} size={19} color={G.aux}>→ 下一步：造一个让它们打架的样本</Tx>
  </svg>
);
