import React, { useState } from 'react';
import { InkSwatch, InkTexture, PRINT, PrintDesk, PrintProof, Stencil } from './stencil-print-kit';

type Assignment = 'matched' | 'crossed';

export function CiClasses() {
  const [assignment, setAssignment] = useState<Assignment>('matched');
  const [blocks, setBlocks] = useState<1 | 2>(2);
  const matched = assignment === 'matched' && blocks === 2;
  const feedback = blocks === 1
    ? '只使用一块统计版，上皮与间质会被平均成同一种外观。'
    : assignment === 'matched'
      ? '两块掩码分别对齐自己的源统计，边界保持清楚。'
      : '外观分配错位：上皮借用了间质的墨色统计。';
  const state = blocks === 1 || assignment === 'crossed' ? 'is-error' : 'is-success';
  return (
    <div className="ci-classes-layout">
      <div className="ci-scene-frame">
        <svg viewBox="0 0 1472 622" role="img" aria-label="多类别掩码分别匹配两组源外观">
          <PrintDesk />
          <text x="60" y="68" fontSize="34" fontWeight="780" fill={PRINT.ink}>双色版画对位</text>
          <InkSwatch x={54} y={130} w={205} h={140} label={assignment === 'matched' ? '上皮墨' : '间质墨'} variant={1} selected />
          <InkSwatch x={54} y={340} w={205} h={140} label={assignment === 'matched' ? '间质墨' : '上皮墨'} variant={2} selected />
          <path d="M280 205 C360 205 420 235 470 260 M280 410 C360 410 420 380 470 340" fill="none" stroke={PRINT.wood} strokeWidth="6" strokeDasharray="11 8" />
          <Stencil x={500} y={95} w={300} h={290} active="both" />
          <PrintProof x={835} y={125} w={210} h={280} mode={blocks === 1 || assignment === 'crossed' ? 'single' : 'masked'} />
          <rect x={526} y={135} width={180} height={130} rx={18} fill={assignment === 'matched' ? '#f3e5eb' : '#e8e0f4'} stroke={assignment === 'matched' ? '#b56c98' : PRINT.purple} strokeWidth="4" />
          <rect x={605} y={280} width={160} height={78} rx={18} fill={assignment === 'matched' ? '#e4ebd9' : '#f0e1cc'} stroke={assignment === 'matched' ? '#78936b' : PRINT.orange} strokeWidth="4" />
          <text x={880} y={455} textAnchor="middle" fontSize="28" fill={PRINT.muted}>生成证明</text>
          <rect x={1100} y={110} width={314} height={350} rx="16" fill="#faf6ea" stroke="#d3c5a9" />
          <text x={1257} y={156} textAnchor="middle" fontSize="34" fontWeight="760" fill={matched ? PRINT.green : PRINT.red}>{matched ? '两套统计' : '统计混用'}</text>
          <text x={1257} y={225} textAnchor="middle" fontSize="44" fontWeight="800" fill={PRINT.orange}>{blocks} 块版</text>
          <g transform="translate(1220 305)"><InkTexture variant={1} /></g>
          <g transform="translate(1294 305)"><InkTexture variant={2} /></g>
          <text x={1257} y={410} textAnchor="middle" fontSize="28" fill={PRINT.muted}>{matched ? '区域独立，边界清楚' : '两类互相串色'}</text>
        </svg>
      </div>
      <aside className="ci-console">
        <div className="ci-mode-switch" role="group" aria-label="选择外观分配">
          <button className={assignment === 'matched' ? 'is-selected is-success' : ''} aria-pressed={assignment === 'matched'} onClick={() => setAssignment('matched')}>同类对应</button>
          <button className={assignment === 'crossed' ? 'is-selected is-danger' : ''} aria-pressed={assignment === 'crossed'} onClick={() => setAssignment('crossed')}>交叉对应</button>
        </div>
        <div className="ci-mode-switch" role="group" aria-label="选择掩码数量">
          <button className={blocks === 1 ? 'is-selected is-danger' : ''} aria-pressed={blocks === 1} onClick={() => setBlocks(1)}>一块版</button>
          <button className={blocks === 2 ? 'is-selected is-success' : ''} aria-pressed={blocks === 2} onClick={() => setBlocks(2)}>两块版</button>
        </div>
        <div className="ci-principle-box">
          <strong>类别间统计不能混合</strong>
          <p>每个类别分别对源 latent 和目标 latent 施加掩码，再做 AdaIN。</p>
        </div>
        <div className={`ci-feedback ${state}`} aria-live="polite">{feedback}</div>
      </aside>
    </div>
  );
}

export function CiAlternate() {
  const [step, setStep] = useState(0);
  const activeClass = step % 2 === 0 ? 'front' : 'back';
  const feedback = activeClass === 'front'
    ? '偶数步更新前景；背景保留此前结果。'
    : '奇数步更新背景；前景保留此前结果。';
  const progress = (step + 1) / 100;
  return (
    <div className="ci-alternate-layout">
      <div className="ci-scene-frame">
        <svg viewBox="0 0 1472 622" role="img" aria-label={`去噪第 ${step} 步，当前更新${activeClass === 'front' ? '前景' : '背景'}`}>
          <PrintDesk />
          <text x="60" y="66" fontSize="34" fontWeight="780" fill={PRINT.ink}>100 次套版印刷</text>
          <line x1="80" y1="122" x2="1390" y2="122" stroke="#cdbfa4" strokeWidth="8" strokeLinecap="round" />
          {Array.from({ length: 10 }, (_, i) => (
            <g key={i}>
              <line x1={80 + i * 145} y1="104" x2={80 + i * 145} y2="142" stroke="#b9a988" strokeWidth="3" />
              <text x={80 + i * 145} y="174" textAnchor="middle" fontSize="28" fill={PRINT.muted}>{i * 10}</text>
            </g>
          ))}
          <circle cx={80 + progress * 1310} cy="122" r="18" fill={activeClass === 'front' ? PRINT.orange : PRINT.purple} stroke="#fff" strokeWidth="5" />
          <Stencil x={130} y={220} w={330} h={310} active={activeClass} />
          <PrintProof x={520} y={230} w={280} h={285} mode="masked" />
          <rect x={900} y={218} width={500} height={315} rx="18" fill="#fbf7ec" stroke="#d3c5ac" />
          <text x={1150} y={270} textAnchor="middle" fontSize="44" fontWeight="820" fill={activeClass === 'front' ? PRINT.orange : PRINT.purple}>
            第 {step} 步
          </text>
          <text x={1150} y={335} textAnchor="middle" fontSize="34" fontWeight="740" fill={PRINT.ink}>
            当前类别：{activeClass === 'front' ? '前景 / 上皮' : '背景 / 间质'}
          </text>
          <rect x={1000} y={375} width={300} height={105} rx="14" fill={activeClass === 'front' ? '#fff0e5' : '#f0e8fb'} stroke={activeClass === 'front' ? PRINT.orange : PRINT.purple} strokeWidth="4" />
          <text x={1150} y={439} textAnchor="middle" fontSize="34" fill={activeClass === 'front' ? PRINT.orange : PRINT.purple}>
            c_t = {activeClass === 'front' ? '上皮' : '间质'}
          </text>
        </svg>
      </div>
      <aside className="ci-console">
        <label className="ci-control-block">
          <span>去噪时间步 <b>{step}</b></span>
          <input type="range" min="0" max="99" step="1" value={step} onChange={e => setStep(Number(e.target.value))} />
        </label>
        <div className="ci-step-pair">
          <div className={activeClass === 'front' ? 'is-selected' : ''}><strong>偶数步</strong><span>前景</span></div>
          <div className={activeClass === 'back' ? 'is-selected' : ''}><strong>奇数步</strong><span>背景</span></div>
        </div>
        <div className={`ci-feedback ${activeClass === 'front' ? 'is-warning' : 'is-current'}`} aria-live="polite">{feedback}</div>
        <p>每一步只覆盖一个类别，另一类保留此前更新结果。</p>
      </aside>
    </div>
  );
}
