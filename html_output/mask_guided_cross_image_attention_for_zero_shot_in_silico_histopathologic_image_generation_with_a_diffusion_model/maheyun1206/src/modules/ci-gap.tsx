import React, { useState } from 'react';
import { Figure } from '../components/Figure';
import { InkSwatch, InkTexture, PRINT, PrintDesk, PrintProof, Stencil } from './stencil-print-kit';

type CoverMode = 'single' | 'class';

export function CiGap() {
  const [mode, setMode] = useState<CoverMode>('single');
  const feedback = mode === 'single'
    ? '同一块外观盖住两类区域，间质会被上皮的颜色带入。'
    : '前景和背景各自保留外观，边缘不再互相污染。';
  return (
    <div className="ci-gap-layout">
      <div className="ci-scene-frame">
        <svg viewBox="0 0 1472 622" role="img" aria-label="单掩码与类别掩码的套色版画比较">
          <PrintDesk />
          <text x="62" y="68" fontSize="34" fontWeight="780" fill={PRINT.ink}>套色版画工作台</text>
          <g className="ci-svg-button" role="button" tabIndex={0} onClick={() => setMode('single')} onKeyDown={e => {
            if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setMode('single'); }
          }}>
            <rect x={64} y={105} width={560} height={426} rx="16" fill={mode === 'single' ? '#fae9ec' : '#f8f4e9'} stroke={mode === 'single' ? PRINT.red : '#d4c8b0'} strokeWidth={mode === 'single' ? 6 : 2} />
            <text x={344} y={150} textAnchor="middle" fontSize="34" fontWeight="760" fill={mode === 'single' ? PRINT.red : PRINT.ink}>整图外观迁移</text>
            <Stencil x={170} y={186} w={255} h={210} active="front" />
            <PrintProof x={380} y={205} w={175} h={218} mode={mode === 'single' ? 'single' : 'masked'} />
            <text x={344} y={480} textAnchor="middle" fontSize="28" fill={mode === 'single' ? PRINT.red : PRINT.muted}>一块版 → 一套统计</text>
          </g>
          <g className="ci-svg-button" role="button" tabIndex={0} onClick={() => setMode('class')} onKeyDown={e => {
            if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setMode('class'); }
          }}>
            <rect x={650} y={105} width={560} height={426} rx="16" fill={mode === 'class' ? '#e9f2ec' : '#f8f4e9'} stroke={mode === 'class' ? PRINT.green : '#d4c8b0'} strokeWidth={mode === 'class' ? 6 : 2} />
            <text x={930} y={150} textAnchor="middle" fontSize="34" fontWeight="760" fill={mode === 'class' ? PRINT.green : PRINT.ink}>类别掩码迁移</text>
            <Stencil x={742} y={186} w={255} h={210} active="both" />
            <PrintProof x={966} y={205} w={175} h={218} mode="masked" />
            <text x={930} y={480} textAnchor="middle" fontSize="28" fill={mode === 'class' ? PRINT.green : PRINT.muted}>两块版 → 两类统计</text>
          </g>
          <rect x={1240} y={130} width={184} height={350} rx="14" fill="#f9f5e9" stroke="#d1c4ac" />
          <text x={1332} y={174} textAnchor="middle" fontSize="28" fontWeight="720" fill={PRINT.ink}>源外观</text>
          <g transform="translate(1332 250)"><InkTexture variant={1} /></g>
          <g transform="translate(1332 350)"><InkTexture variant={2} /></g>
          <text x={1332} y={438} textAnchor="middle" fontSize="28" fill={PRINT.muted}>不同墨色</text>
        </svg>
      </div>
      <aside className="ci-console">
        <div className="ci-mode-switch" role="group" aria-label="选择外观迁移方式">
          <button className={mode === 'single' ? 'is-selected is-danger' : ''} aria-pressed={mode === 'single'} onClick={() => setMode('single')}>单掩码</button>
          <button className={mode === 'class' ? 'is-selected is-success' : ''} aria-pressed={mode === 'class'} onClick={() => setMode('class')}>类别掩码</button>
        </div>
        <div className="ci-principle-box">
          <strong>病理图像没有“无关背景”</strong>
          <p>上皮与间质都携带诊断所需的形态和染色信息。</p>
        </div>
        <div className={`ci-feedback ${mode === 'single' ? 'is-error' : 'is-success'}`} aria-live="polite">{feedback}</div>
      </aside>
    </div>
  );
}

type IoMode = 'correct' | 'swap' | 'none';

export function CiIo() {
  const [mode, setMode] = useState<IoMode>('correct');
  const feedback = mode === 'correct'
    ? '源图贡献外观，目标掩码决定生成图像的空间结构。'
    : mode === 'swap'
      ? '把外观与结构角色交换后，目标轮廓无法保持。'
      : '没有目标掩码时，模型失去要生成哪种空间组织的条件。';
  return (
    <div className="ci-io-layout">
      <div className="ci-io-visual">
        <svg viewBox="0 0 760 500" role="img" aria-label="源图像、源掩码和目标掩码生成新的证明">
          <PrintDesk width={760} height={500} />
          <InkSwatch x={40} y={72} w={160} h={145} label="源 IHC" variant={1} />
          <Stencil x={42} y={270} w={155} h={145} active="front" />
          <Stencil x={282} y={72} w={155} h={145} active="back" opacity={mode === 'none' ? .2 : 1} />
          <PrintProof x={284} y={285} w={170} h={150} mode={mode === 'swap' ? 'swapped' : 'masked'} />
          <path d="M210 145 H270 M210 340 H270 M450 145 H510 M450 360 H510" stroke={PRINT.wood} strokeWidth="5" strokeDasharray="10 8" />
          <text x="116" y="54" textAnchor="middle" fontSize="28" fill={PRINT.muted}>源外观</text>
          <text x="116" y="260" textAnchor="middle" fontSize="28" fill={PRINT.muted}>源结构</text>
          <text x="362" y="54" textAnchor="middle" fontSize="28" fill={PRINT.muted}>目标结构</text>
          <text x="368" y="275" textAnchor="middle" fontSize="28" fill={PRINT.muted}>生成证明</text>
          <InkSwatch x={572} y={96} w={150} h={125} label="源外观" variant={2} />
          <rect x="548" y="272" width="186" height="172" rx="10" fill="#fbf7ed" stroke="#d2c5ad" />
          <text x="641" y="310" textAnchor="middle" fontSize="28" fontWeight="720" fill={PRINT.ink}>目标结构掩码</text>
          <text x="641" y="354" textAnchor="middle" fontSize="44" fontWeight="800" fill={mode === 'none' ? PRINT.red : PRINT.blue}>{mode === 'none' ? '缺失' : '条件'}</text>
          <text x="641" y="404" textAnchor="middle" fontSize="28" fill={PRINT.muted}>决定输出布局</text>
        </svg>
      </div>
      <div className="ci-io-figure">
        <Figure src="./images/figure-1.png" alt="论文图 1：跨图像注意力、类别掩码与 AdaIN 外观迁移流程" />
      </div>
      <aside className="ci-io-console">
        <div className="ci-choice-list" role="group" aria-label="选择输入角色">
          <button className={mode === 'correct' ? 'is-selected' : ''} aria-pressed={mode === 'correct'} onClick={() => setMode('correct')}>正确角色</button>
          <button className={mode === 'swap' ? 'is-selected is-danger' : ''} aria-pressed={mode === 'swap'} onClick={() => setMode('swap')}>交换 Q/K</button>
          <button className={mode === 'none' ? 'is-selected is-warning' : ''} aria-pressed={mode === 'none'} onClick={() => setMode('none')}>无目标掩码</button>
        </div>
        <div className={`ci-feedback ${mode === 'correct' ? 'is-success' : mode === 'swap' ? 'is-error' : 'is-warning'}`} aria-live="polite">{feedback}</div>
        <small>图 1 为论文原图；左侧油墨样本用于解释输入角色。</small>
      </aside>
    </div>
  );
}
