import React from 'react';
import { useCoverPlayback } from '../components/CoverPlayback';
import { InkSwatch, InkTexture, PRINT, PrintDesk, PrintProof, PrintRoller, Stencil } from './stencil-print-kit';

const clamp = (value: number) => Math.max(0, Math.min(1, value));

export function HeroCiBaseline() {
  const { progress } = useCoverPlayback();
  const move = clamp((progress - .05) / .72);
  const stamped = progress > .72;
  return (
    <div className="ci-cover-scene" aria-label="单掩码整图迁移把所有区域压成一种外观">
      <svg viewBox="0 0 660 310" role="img">
        <g transform="scale(.448 .498)"><PrintDesk width={1472} height={622} /></g>
        <rect x="28" y="35" width="408" height="232" rx="12" fill="#f5eee2" stroke="#cec0a6" />
        <InkSwatch x={52} y={58} w={110} h={118} label="源外观" variant={0} />
        <Stencil x={180} y={52} w={118} h={126} active="front" />
        <PrintProof x={316} y={74} w={96} h={128} mode={stamped ? 'single' : 'masked'} />
        <PrintRoller x={140 + move * 232} y={205 - move * 76} scale={.72} />
        <rect x="456" y="58" width="176" height="182" rx="12" fill="#f7f3e8" stroke="#d0c4ae" />
        <text x="544" y="92" textAnchor="middle" fontSize="28" fontWeight="760" fill={PRINT.red}>一套统计</text>
        <g transform="translate(544 158)"><InkTexture variant={0} /></g>
        <text x="544" y="220" textAnchor="middle" fontSize="28" fill={PRINT.ink}>两种组织，被混在一起</text>
        <text x="316" y="285" textAnchor="middle" fontSize="28" fontWeight="760" fill={PRINT.red}>背景失去自己的纹理</text>
      </svg>
    </div>
  );
}

export function HeroCiMasked() {
  const { progress } = useCoverPlayback();
  const first = clamp((progress - .05) / .42);
  const second = clamp((progress - .38) / .42);
  return (
    <div className="ci-cover-scene" aria-label="类别掩码分别转移前景与背景外观并交替印刷">
      <svg viewBox="0 0 660 310" role="img">
        <g transform="scale(.448 .498)"><PrintDesk width={1472} height={622} /></g>
        <rect x="26" y="34" width="406" height="234" rx="12" fill="#f6f1e5" stroke="#cbbd9f" />
        <InkSwatch x={46} y={56} w={92} h={108} label="前景墨" variant={1} selected={first > .6} />
        <InkSwatch x={118} y={172} w={92} h={92} label="背景墨" variant={2} selected={second > .6} />
        <Stencil x={220} y={48} w={108} h={126} active={second < .45 ? 'front' : 'back'} />
        <PrintProof x={340} y={66} w={78} h={130} mode="masked" />
        <rect x="340" y={66} width={78} height={130} rx="8" fill="none" stroke={PRINT.orange} strokeWidth={8} opacity={first > .55 ? .9 : .25} transform="translate(4 0)" />
        <rect x="336" y={62} width={86} height={138} rx="9" fill="none" stroke={PRINT.purple} strokeWidth={8} opacity={second > .55 ? .9 : .3} transform="translate(-4 0)" />
        <PrintRoller x={198 + first * 70} y={187} scale={.55} />
        <rect x="455" y="54" width="178" height="192" rx="12" fill="#f8f4e8" stroke="#cfc3ad" />
        <text x="544" y="88" textAnchor="middle" fontSize="28" fontWeight="760" fill={PRINT.green}>两类两套统计</text>
        <g transform="translate(520 145)"><InkTexture variant={1} /></g>
        <g transform="translate(574 192)"><InkTexture variant={2} opacity={.9} /></g>
        <text x="544" y="226" textAnchor="middle" fontSize="28" fill={PRINT.ink}>奇偶步交替更新</text>
        <text x="338" y="286" textAnchor="middle" fontSize="28" fontWeight="760" fill={PRINT.green}>外观跟着类别走</text>
      </svg>
    </div>
  );
}
