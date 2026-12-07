import React, { useState } from 'react';
import { SymbolHint } from '../components/SymbolHint';
import { InkSwatch, InkTexture, PRINT, PrintDesk, PrintProof, Stencil } from './stencil-print-kit';

type Routing = 'correct' | 'swapped';

export function CiQkv() {
  const [routing, setRouting] = useState<Routing>('correct');
  const swapped = routing === 'swapped';
  const feedback = swapped
    ? 'query 放错会把目标结构一起换掉。'
    : '目标 query 保住轮廓，源 key/value 带入染色外观。';
  return (
    <div className="ci-qkv-layout">
      <div className="ci-scene-frame">
        <svg viewBox="0 0 1472 622" role="img" aria-label="跨图像注意力的 query、key 和 value 路由">
          <PrintDesk />
          <text x="58" y="68" fontSize="34" fontWeight="780" fill={PRINT.ink}>注意力路由板</text>
          <Stencil x={95} y={130} w={245} h={230} active="both" />
          <InkSwatch x={103} y={405} w={235} h={130} label="源外观" variant={1} />
          <rect x={500} y={128} width={245} height={402} rx="16" fill="#f9f4e8" stroke="#d0c3ab" />
          <text x={622} y={172} textAnchor="middle" fontSize="34" fontWeight="760" fill={PRINT.ink}>{swapped ? '交换 Q/K' : '目标查询 Q'}</text>
          <g className="ci-token-card" transform="translate(550 205)">
            <rect width="145" height="80" rx="12" fill={swapped ? '#f8e5e8' : '#e7eef6'} stroke={swapped ? PRINT.red : PRINT.blue} strokeWidth="4" />
            <text x="72" y="50" textAnchor="middle" fontSize="34" fontWeight="800" fill={swapped ? PRINT.red : PRINT.blue}>{swapped ? '来自源图' : 'Q target'}</text>
          </g>
          <g className="ci-token-card" transform="translate(550 310)">
            <rect width="145" height="80" rx="12" fill={swapped ? '#e5f0e9' : '#fff0e5'} stroke={swapped ? PRINT.green : PRINT.orange} strokeWidth="4" />
            <text x="72" y="50" textAnchor="middle" fontSize="34" fontWeight="800" fill={swapped ? PRINT.green : PRINT.orange}>K source</text>
          </g>
          <g className="ci-token-card" transform="translate(550 415)">
            <rect width="145" height="80" rx="12" fill={swapped ? '#e5f0e9' : '#fff0e5'} stroke={swapped ? PRINT.green : PRINT.orange} strokeWidth="4" />
            <text x="72" y="50" textAnchor="middle" fontSize="34" fontWeight="800" fill={swapped ? PRINT.green : PRINT.orange}>V source</text>
          </g>
          <path d="M356 255 C420 255 466 245 500 245 M356 390 C420 475 465 455 550 455" fill="none" stroke={PRINT.wood} strokeWidth="5" strokeDasharray="10 8" />
          <PrintProof x={890} y={130} w={280} h={250} mode={swapped ? 'swapped' : 'masked'} />
          <text x={1030} y={420} textAnchor="middle" fontSize="28" fill={PRINT.muted}>生成证明</text>
          <rect x={1208} y={150} width={208} height={318} rx="14" fill="#faf6eb" stroke="#d2c5ae" />
          <text x={1312} y={196} textAnchor="middle" fontSize="28" fontWeight="720" fill={PRINT.ink}>结果</text>
          <text x={1312} y={260} textAnchor="middle" fontSize="34" fontWeight="800" fill={swapped ? PRINT.red : PRINT.green}>{swapped ? '结构被换走' : '结构保留'}</text>
          <text x={1312} y={330} textAnchor="middle" fontSize="28" fill={PRINT.muted}>{swapped ? '纹理来源也失配' : '外观来自源图'}</text>
          <g transform="translate(1312 390)"><InkTexture variant={swapped ? 2 : 1} /></g>
        </svg>
      </div>
      <aside className="ci-console">
        <div className="ci-mode-switch" role="group" aria-label="选择注意力路由">
          <button className={routing === 'correct' ? 'is-selected is-success' : ''} aria-pressed={routing === 'correct'} onClick={() => setRouting('correct')}>正确路由</button>
          <button className={routing === 'swapped' ? 'is-selected is-danger' : ''} aria-pressed={routing === 'swapped'} onClick={() => setRouting('swapped')}>交换 Q/K</button>
        </div>
        <div className="ci-principle-box">
          <strong>Q → 位置　K/V → 外观</strong>
          <p>目标结构的 query 与源图的 key/value 决定了输出证明。</p>
        </div>
        <div className={`ci-feedback ${swapped ? 'is-error' : 'is-success'}`} aria-live="polite">{feedback}</div>
      </aside>
    </div>
  );
}

export function CiGuidance() {
  const [alpha, setAlpha] = useState(.65);
  const cross = Math.round(alpha * 100);
  const self = 100 - cross;
  const feedback = alpha < .25
    ? '交叉外观影响很弱，结果更像目标自身的噪声。'
    : alpha <= .8
      ? '结构与源外观正在共同塑形。'
      : '外观明显跟随源图；仍需保持目标结构可信。';
  const state = alpha < .25 ? 'is-warning' : alpha <= .8 ? 'is-current' : 'is-success';
  return (
    <div className="ci-guidance-layout">
      <div className="ci-scene-frame">
        <svg viewBox="0 0 1472 622" role="img" aria-label={`α 为 ${alpha.toFixed(2)} 时的噪声融合`}>
          <PrintDesk />
          <text x="60" y="68" fontSize="34" fontWeight="780" fill={PRINT.ink}>两种噪声，一张证明</text>
          <rect x={72} y={125} width={310} height={250} rx="16" fill="#edf2f8" stroke="#aebfd1" />
          <text x={227} y={170} textAnchor="middle" fontSize="34" fontWeight="760" fill={PRINT.blue}>自注意力噪声</text>
          <text x={227} y={235} textAnchor="middle" fontSize="44" fontWeight="820" fill={PRINT.blue}>{self}%</text>
          <text x={227} y={286} textAnchor="middle" fontSize="28" fill={PRINT.muted}>保留目标自身结构</text>
          <rect x={72} y={405} width={310} height={175} rx="16" fill="#fff0e5" stroke="#e8b693" />
          <text x={227} y={450} textAnchor="middle" fontSize="34" fontWeight="760" fill={PRINT.orange}>跨图像噪声</text>
          <text x={227} y={510} textAnchor="middle" fontSize="44" fontWeight="820" fill={PRINT.orange}>{cross}%</text>
          <text x={227} y={552} textAnchor="middle" fontSize="28" fill={PRINT.muted}>带入源外观</text>
          <path d="M420 250 C515 250 520 330 620 330 M420 495 C520 495 520 360 620 360" fill="none" stroke={PRINT.wood} strokeWidth="6" strokeDasharray="11 9" />
          <circle cx={620} cy={345} r="20" fill={PRINT.orange} stroke="#fff" strokeWidth="5" />
          <PrintProof x={720} y={120} w={320} h={290} mode={alpha < .25 ? 'single' : 'masked'} />
          <Stencil x={1080} y={120} w={285} h={290} active={alpha < .25 ? 'front' : 'both'} opacity={.35 + alpha * .6} />
          <text x={880} y={460} textAnchor="middle" fontSize="28" fill={PRINT.muted}>融合后的去噪方向</text>
          <text x={1222} y={460} textAnchor="middle" fontSize="28" fill={PRINT.muted}>目标结构约束</text>
        </svg>
      </div>
      <aside className="ci-console">
        <label className="ci-control-block">
          <span>交叉外观引导 α <b>{alpha.toFixed(2)}</b></span>
          <input type="range" min="0" max="1" step="0.05" value={alpha} onChange={e => setAlpha(Number(e.target.value))} />
        </label>
        <div className="ci-formula-box">
          <SymbolHint meaning="εself：自注意力分支预测的噪声。">ε<sub>self</sub></SymbolHint>
          {' + '}
          <SymbolHint meaning="α：跨图像外观引导强度，论文中的标量。">α</SymbolHint>
          {' × ('}
          <SymbolHint meaning="εcross：跨图像注意力分支预测的噪声。">ε<sub>cross</sub></SymbolHint>
          {' − '}
          <SymbolHint meaning="εself：两种噪声进行差值混合的基准。">ε<sub>self</sub></SymbolHint>
          {')'}
        </div>
        <div className={`ci-feedback ${state}`} aria-live="polite">{feedback}</div>
        <small>α 默认值仅用于教学；论文没有报告统一最优值。</small>
      </aside>
    </div>
  );
}

type InkClass = 'front' | 'back' | 'all';

export function CiAdain() {
  const [inkClass, setInkClass] = useState<InkClass>('front');
  const [match, setMatch] = useState(.85);
  const labels = { front: '上皮前景', back: '间质背景', all: '不分区' };
  const feedback = inkClass === 'all'
    ? '两类统计被混合，边界外观会互相污染。'
    : match < .45
      ? '统计匹配不足，输出更像目标原样。'
      : `当前只对齐${labels[inkClass]}自己的源统计，未混入另一类。`;
  const state = inkClass === 'all' ? 'is-error' : match < .45 ? 'is-warning' : 'is-success';
  return (
    <div className="ci-adain-layout">
      <div className="ci-scene-frame">
        <svg viewBox="0 0 1472 622" role="img" aria-label={`AdaIN 对 ${labels[inkClass]} 的均值和方差匹配`}>
          <PrintDesk />
          <Stencil x={80} y={80} w={360} h={340} active={inkClass === 'all' ? 'both' : inkClass} />
          <PrintProof x={470} y={84} w={340} h={332} mode={inkClass === 'all' ? 'single' : 'masked'} />
          <path d="M450 250 H470" stroke={PRINT.wood} strokeWidth="6" />
          <text x="785" y="185" fontSize="28" fill={PRINT.muted}>目标 latent</text>
          <text x="1050" y="185" fontSize="28" fill={PRINT.muted}>源 latent</text>
          <path d="M780 250 C880 250 920 250 1000 250" fill="none" stroke={inkClass === 'all' ? PRINT.red : PRINT.green} strokeWidth="6" strokeDasharray="10 8" />
          <circle cx={890} cy={250} r="18" fill={inkClass === 'all' ? PRINT.red : PRINT.green} />
          <text x="890" y="298" textAnchor="middle" fontSize="44" fontWeight="800" fill={inkClass === 'all' ? PRINT.red : PRINT.green}>AdaIN</text>
        </svg>
      </div>
      <aside className="ci-console">
        <div className="ci-class-switch" role="group" aria-label="选择 AdaIN 区域">
          {(['front', 'back', 'all'] as InkClass[]).map(item => (
            <button key={item} className={inkClass === item ? 'is-selected' : ''} aria-pressed={inkClass === item} onClick={() => setInkClass(item)}>
              {item === 'front' ? '前景' : item === 'back' ? '背景' : '全部'}
            </button>
          ))}
        </div>
        <label className="ci-control-block">
          <span>统计匹配强度 <b>{match.toFixed(2)}</b></span>
          <input type="range" min="0" max="1" step="0.05" value={match} onChange={e => setMatch(Number(e.target.value))} />
        </label>
        <div className="ci-gauges">
          <div className="ci-gauge-row">
            <span>均值</span>
            <i><em style={{ width: `${(inkClass === 'all' ? .52 : match) * 100}%`, background: inkClass === 'all' ? PRINT.red : PRINT.green }} /></i>
          </div>
          <div className="ci-gauge-row">
            <span>方差</span>
            <i><em style={{ width: `${(inkClass === 'all' ? .48 : match * .9) * 100}%`, background: inkClass === 'all' ? PRINT.red : PRINT.purple }} /></i>
          </div>
        </div>
        <div className="ci-formula-box">
          <SymbolHint meaning="z_out：类别 c 在第 t 步对齐后的目标 latent。">z<sub>t,c</sub><sup>out</sup></SymbolHint>
          {' = AdaIN('}
          <SymbolHint meaning="z_target：带目标结构类别的 latent。">z<sub>t,c</sub><sup>target</sup></SymbolHint>
          {', '}
          <SymbolHint meaning="z_source：源图像同类区域的外观 latent。">z<sub>t,c</sub><sup>source</sup></SymbolHint>
          {')'}
        </div>
        <div className={`ci-feedback ${state}`} aria-live="polite">{feedback}</div>
      </aside>
    </div>
  );
}
