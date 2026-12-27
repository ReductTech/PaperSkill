import React from 'react';
import type { WidgetProps } from './registry';
import { G, Tx, Panel, Arrow } from './guide-ui';

/** s10：把两条路分开 —— 对抗样本，和一把可能歪的尺子。 */
export const GuideAdversarial: React.FC<WidgetProps> = () => (
  <svg viewBox="0 0 1472 622" width="100%" height="100%" fontFamily="system-ui, sans-serif" style={{ display: 'block' }}>
    {/* 左：对抗样本 */}
    <Panel x={0} y={0} w={716} h={430} />
    <Tx x={24} y={44} size={26} weight={700} color={G.miss}>第一步：造一个「位置和深度打架」的样本</Tx>

    <g>
      <rect x={24} y={66} width={220} height={164} rx={8} fill="#dfe7ef" />
      <rect x={24} y={156} width={220} height={74} rx={8} fill="#e9e2d4" />
      <line x1={24} y1={156} x2={244} y2={156} stroke="#cfc6b6" strokeWidth={2} />
      {/* 上方：近物 */}
      <rect x={146} y={86} width={44} height={36} rx={4} fill={G.shadow} opacity={0.9} />
      <rect x={143} y={83} width={50} height={42} rx={6} fill="none" stroke={G.hit} strokeWidth={2.5} />
      {/* 下方：远物 */}
      <rect x={52} y={182} width={40} height={32} rx={4} fill={G.muted} opacity={0.55} />
      <rect x={49} y={179} width={46} height={38} rx={6} fill="none" stroke={G.muted} strokeWidth={2} strokeDasharray="6 4" />
      <Tx x={168} y={76} size={18} color={G.hit} anchor="middle">近（但画在上面）</Tx>
      <Tx x={72} y={234} size={18} color={G.muted} anchor="middle">远（画在下面）</Tx>
    </g>

    <Tx x={268} y={104} size={21} color={G.ink}>这张图里，上下位置和真实远近是相反的。</Tx>
    <Tx x={268} y={136} size={21} color={G.ink}>普通人随手拍几乎不会出现，但它能把两条路分开。</Tx>

    <line x1={268} y1={160} x2={692} y2={160} stroke={G.line} strokeWidth={2} />

    <Tx x={268} y={194} size={21} weight={600} color={G.target}>路线 B 会说：下面那个近</Tx>
    <Tx x={268} y={222} size={21} color={G.miss}>→ 一定错，因为它只看了位置</Tx>

    <Tx x={268} y={268} size={21} weight={600} color={G.shadow}>路线 A 呢？</Tx>
    <Tx x={268} y={296} size={21} color={G.ink}>如果它也说「下面那个近」，说明它其实也在用位置规律，</Tx>
    <Tx x={268} y={324} size={21} color={G.ink}>而不是真的读到了深度。</Tx>
    <Tx x={268} y={368} size={21} weight={600} color={G.aux}>这一步，才是把两条路分开的地方。</Tx>

    {/* 右：别把模型输出当尺子 */}
    <Panel x={750} y={0} w={722} h={430} />
    <Tx x={774} y={44} size={26} weight={700} color={G.aux}>第二步：别把模型输出当尺子</Tx>

    {/* 链条 */}
    <rect x={774} y={70} width={132} height={86} rx={10} fill="#fff" stroke={G.line} strokeWidth={2} />
    <Tx x={840} y={120} size={21} anchor="middle">一张图</Tx>
    <Arrow x1={912} y={113} x2={950} />
    <rect x={958} y={70} width={196} height={86} rx={10} fill="rgba(124,58,237,0.10)" stroke={G.aux} strokeWidth={2} />
    <Tx x={1056} y={110} size={21} anchor="middle" weight={600} color={G.aux}>Depth‑Anything</Tx>
    <Tx x={1056} y={138} size={18} color={G.muted} anchor="middle">一个「估深度」的模型</Tx>
    <Arrow x1={1160} y={113} x2={1198} />
    <rect x={1206} y={70} width={118} height={86} rx={10} fill="#fff" stroke={G.line} strokeWidth={2} />
    <Tx x={1265} y={110} size={21} anchor="middle">深度图</Tx>
    <Tx x={1265} y={138} size={18} color={G.muted} anchor="middle">看着挺像</Tx>

    <line x1={774} y1={180} x2={1448} y2={180} stroke={G.line} strokeWidth={2} />

    <Tx x={774} y={214} size={21} color={G.ink}>它也是从大量图片里学出来的，同样可能学到「越靠下越近」。</Tx>
    <Tx x={774} y={244} size={21} color={G.miss}>所以它和路线 B 一致，只能说明习惯一致，不能说明它懂深度。</Tx>

    <rect x={774} y={262} width={674} height={70} rx={10} fill="rgba(196,63,82,0.09)" />
    <Tx x={796} y={292} size={21} weight={600} color={G.miss}>把它的输出当真值，等于拿一把可能歪的尺子，</Tx>
    <Tx x={796} y={320} size={21} weight={600} color={G.miss}>去量另一把尺子。</Tx>

    <Tx x={774} y={366} size={21} color={G.ink}>要么用有真实深度测量的数据做参照，</Tx>
    <Tx x={774} y={394} size={21} color={G.ink}>要么至少把它「和简单先验意见不一致」的样本单独看。</Tx>

    {/* 底部 */}
    <rect x={0} y={452} width={1472} height={170} rx={14} fill="rgba(39,68,110,0.08)" />
    <Tx x={28} y={494} size={22} color={G.muted}>两个提醒</Tx>
    <Tx x={28} y={532} size={24} weight={600}>① 一致不等于正确：要靠「能把两条路分开」的样本来验，而不是靠平均分。</Tx>
    <Tx x={28} y={566} size={24} weight={600}>② 模型输出不等于真值：它的「对」可能只是和人的看图习惯一致。</Tx>
    <Tx x={28} y={600} size={21} color={G.muted}>这两条，正好也是 RoTA‑Bench 这一页背后在做的事：不让模型用二维规律蒙对。</Tx>
  </svg>
);
