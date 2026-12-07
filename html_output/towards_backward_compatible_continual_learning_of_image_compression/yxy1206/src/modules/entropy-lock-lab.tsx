import React, { useState } from 'react';
import { useCoverPlayback } from '../components/CoverPlayback';
import { SymbolHint } from '../components/SymbolHint';
import type { WidgetProps } from './registry';
import './paper-widgets.css';

type Strategy = 'enc' | 'both' | 'kr';

const strategyData: Record<Strategy, { label: string; short: string; old: number; next: number; avg: number }> = {
  enc: { label: '只调编码器', short: '编码器', old: 1.87, next: -14.6, avg: -6.37 },
  both: { label: '编码器和解码器都调', short: '端到端', old: 262.9, next: -19.0, avg: 122.0 },
  kr: { label: '知识回放', short: 'KR', old: 0.87, next: -16.6, avg: -7.87 },
};

function Roll({ x, y, width, jam = false, fresh = false }: {
  x: number;
  y: number;
  width: number;
  jam?: boolean;
  fresh?: boolean;
}) {
  const holes = Array.from({ length: 8 }, (_, index) => index);
  return (
    <g transform={`translate(${x} ${y})`} aria-hidden="true">
      <rect width={width} height="68" rx="8" fill="#fffdf6" stroke={jam ? '#c43f52' : fresh ? '#f07e47' : '#27446e'} strokeWidth="4" />
      <rect width="34" height="68" rx="8" fill="#e7dcc3" />
      <rect x={width - 34} width="34" height="68" rx="8" fill="#e7dcc3" />
      {holes.map(index => (
        <rect
          key={index}
          x={48 + index * ((width - 96) / 8)}
          y={index % 3 === 0 ? 14 : 34}
          width="18"
          height="18"
          rx="3"
          fill={jam && index > 4 ? '#c43f52' : '#21324a'}
          opacity={jam && index > 4 ? .45 : .82}
        />
      ))}
      {jam && <path d={`M${width - 92} 8 L${width - 58} 62 M${width - 58} 8 L${width - 92} 62`} stroke="#c43f52" strokeWidth="6" />}
    </g>
  );
}

function MiniPiano({ x, y, jam = false, active = 0 }: { x: number; y: number; jam?: boolean; active?: number }) {
  return (
    <g transform={`translate(${x} ${y})`} aria-hidden="true">
      <rect width="310" height="140" rx="18" fill="#7b5a43" stroke="#4d3a2d" strokeWidth="5" />
      <rect x="20" y="24" width="270" height="72" rx="10" fill="#f8f3e8" />
      {Array.from({ length: 10 }, (_, index) => (
        <g key={index}>
          <rect x={28 + index * 26} y="28" width="21" height="64" rx="3" fill="#fffdf8" stroke="#b8b1a4" strokeWidth="2" />
          {index % 2 === 0 && <rect x={42 + index * 26} y="28" width="12" height="38" rx="2" fill={jam ? '#c43f52' : '#21324a'} opacity={jam ? .5 : .9} />}
        </g>
      ))}
      <path d="M12 105 H298" stroke="#3e2f26" strokeWidth="9" strokeLinecap="round" />
      <circle cx="250" cy="116" r="12" fill={jam ? '#c43f52' : '#228d5c'} />
      <text x="38" y="124" fill="#fff9ed" fontSize="24" fontWeight="700">{jam ? '旧纸卷卡住' : active ? '旧纸卷复奏' : '读孔稳定'}</text>
    </g>
  );
}

export function PianoCover({ moduleId }: WidgetProps) {
  const { progress } = useCoverPlayback();
  const planned = moduleId === 'newMethod';
  const jam = !planned && progress > .48;
  const rollX = planned ? 168 + progress * 12 : 168 + progress * 24;
  const keyLift = Math.sin(progress * Math.PI * 8) * (planned ? 5 : jam ? 1 : 3);
  return (
    <div className="piano-cover">
      <svg viewBox="0 0 664 286" role="img" aria-label={planned ? '固定读孔规则并回放旧纸卷' : '端到端微调后旧纸卷失配'}>
        <rect width="664" height="286" rx="20" fill="#f5f8f0" />
        <path d="M20 238 H644" stroke="#92400e" strokeOpacity=".35" strokeWidth="12" strokeLinecap="round" />
        <g transform="translate(36 20)">
          <circle cx="55" cy="34" r="34" fill={planned ? '#27446e' : '#c43f52'} opacity=".14" />
          <path d="M20 38 H94 M37 20 V56 M74 20 V56" stroke={planned ? '#27446e' : '#c43f52'} strokeWidth="7" strokeLinecap="round" />
          <text x="130" y="18" fill="#21324a" fontSize="26" fontWeight="800">{planned ? '读孔规则保持锁定' : '读孔规则随参数改变'}</text>
          <text x="130" y="50" fill={planned ? '#228d5c' : '#c43f52'} fontSize="24" fontWeight="700">
            {planned ? '旧码流区间仍然对齐' : jam ? '累计码区间已经偏移' : '正在重新拟合概率'}
          </text>
        </g>
        <g transform={`translate(${rollX} 96)`}>
          <Roll x={0} y={0} width={328} jam={jam} />
        </g>
        <g transform={`translate(318 164) rotate(${keyLift} 155 40)`}>
          <MiniPiano x={0} y={0} jam={jam} active={planned ? 1 : 0} />
        </g>
        {planned && <path d="M118 210 C220 230 400 228 516 206" fill="none" stroke="#228d5c" strokeWidth="5" strokeDasharray="12 9" />}
        {jam && <path d="M470 90 L520 70 M500 104 L548 112" stroke="#c43f52" strokeWidth="5" strokeLinecap="round" />}
      </svg>
      <div className={`piano-cover-caption ${planned ? 'is-success' : jam ? 'is-failure' : ''}`}>
        {planned ? '旧纸卷和新纸卷都能沿同一条读孔规则运行' : jam ? '新参数还能弹新曲，旧纸卷已经对不上' : '新参数正在改变旧纸卷的概率解释'}
      </div>
    </div>
  );
}

export function PianoCoverOld() {
  return <PianoCover chapterId="cover" moduleId="oldMethod" />;
}

export function PianoCoverNew() {
  return <PianoCover chapterId="cover" moduleId="newMethod" />;
}

export function CompatibilityLab() {
  const [strategy, setStrategy] = useState<Strategy>('both');
  const data = strategyData[strategy];
  const jam = strategy === 'both';
  const selected = (key: Strategy) => () => setStrategy(key);
  return (
    <div className="roll-page compat-layout">
      <div className="roll-scene-card">
        <svg viewBox="0 0 760 470" role="img" aria-label={`${data.label}时旧纸卷的运行状态`}>
          <rect width="760" height="470" rx="22" fill="#f5f8f0" />
          <path d="M32 390 H728" stroke="#92400e" strokeOpacity=".28" strokeWidth="16" strokeLinecap="round" />
          <g transform="translate(38 48)">
            <rect width="684" height="104" rx="18" fill="#fffdf8" stroke="#d7deea" strokeWidth="3" />
            <text x="28" y="38" fill="#68778f" fontSize="28" fontWeight="700">归档中的旧码流</text>
            <text x="510" y="38" fill={jam ? '#c43f52' : '#228d5c'} fontSize="28" fontWeight="800">{jam ? '解码失配' : '可继续解码'}</text>
            <g transform="translate(26 48)"><Roll x={0} y={0} width={500} jam={jam} /></g>
          </g>
          <g transform="translate(202 204)"><MiniPiano x={0} y={0} jam={jam} active={strategy === 'kr' ? 1 : 0} /></g>
          <text x="380" y="412" textAnchor="middle" fill="#21324a" fontSize="28" fontWeight="700">
            {jam ? '演奏机构被重新训练，旧纸卷读到一半停止' : strategy === 'kr' ? '新机构学会新曲，也持续复习旧纸卷' : '演奏机构没有改变，旧纸卷仍然可读'}
          </text>
          {jam && <g fill="#c43f52"><circle cx="610" cy="290" r="8" /><circle cx="638" cy="274" r="6" /><circle cx="650" cy="310" r="10" opacity=".6" /></g>}
        </svg>
      </div>
      <aside className="roll-side-panel">
        <div className="roll-segmented">
          {(Object.keys(strategyData) as Strategy[]).map(key => (
            <button key={key} className={strategy === key ? 'is-active' : ''} onClick={selected(key)}>
              {strategyData[key].short}
            </button>
          ))}
        </div>
        <div className="roll-heading">{data.label}</div>
        <div className="roll-metric-block">
          <div className="roll-metric-row">
            <span>旧码流</span><b>{data.old.toFixed(2)}%</b>
          </div>
          <div className="roll-track" aria-label={`旧码流 BD-Rate ${data.old.toFixed(2)}%`}>
            <i style={{ left: `${Math.min(94, data.old / 2.9)}%`, background: data.old > 10 ? '#c43f52' : '#228d5c' }} />
          </div>
          <div className="roll-axis"><span>0</span><span>低</span><span>280%</span></div>
        </div>
        <div className="roll-metric-block">
          <div className="roll-metric-row">
            <span>新数据</span><b>{data.next.toFixed(1)}%</b>
          </div>
          <div className="roll-track is-new" aria-label={`新数据 BD-Rate ${data.next.toFixed(1)}%`}>
            <i style={{ left: `${Math.min(94, Math.max(4, (data.next + 20) * 4.7))}%`, background: data.next < -17 ? '#f07e47' : '#27446e' }} />
          </div>
          <div className="roll-axis"><span>-20%</span><span>越低越好</span><span>0</span></div>
        </div>
        <div className={`roll-feedback ${strategy === 'kr' ? 'is-success' : jam ? 'is-failure' : ''}`}>
          {strategy === 'enc' ? '旧码流保住了，但新数据改善有限。' : strategy === 'both' ? '新数据最强，旧码流却大幅失配。' : '两端同时可用，但新数据不是最高分。'}
        </div>
      </aside>
    </div>
  );
}

const toySymbols = [0, 2, 1, 0, 0];
const oldProbabilities = [0.55, 0.3, 0.15];
const encodedLow = 0.512875;
const encodedHigh = 0.520361875;
const toyCode = (encodedLow + encodedHigh) / 2;

function decodeToy(code: number, probabilities: number[], length: number) {
  let low = 0;
  let high = 1;
  const symbols: number[] = [];
  for (let step = 0; step < length; step += 1) {
    const width = high - low;
    const scaled = (code - low) / width;
    let cumulative = 0;
    let symbol = 0;
    while (symbol < probabilities.length - 1 && scaled >= cumulative + probabilities[symbol]) {
      cumulative += probabilities[symbol];
      symbol += 1;
    }
    symbols.push(symbol);
    high = low + width * (cumulative + probabilities[symbol]);
    low += width * cumulative;
  }
  return symbols;
}

export function EntropyLockLab() {
  const [shift, setShift] = useState(0);
  const probabilities = [
    oldProbabilities[0] + shift,
    oldProbabilities[1] - shift / 2,
    oldProbabilities[2] - shift / 2,
  ];
  const decoded = decodeToy(toyCode, probabilities, toySymbols.length);
  const firstMismatch = toySymbols.findIndex((symbol, index) => decoded[index] !== symbol);
  const matched = firstMismatch === -1 ? toySymbols.length : firstMismatch;
  const aligned = matched === toySymbols.length;
  const firstSymbolZeroWidth = probabilities[0] * 690;
  const firstSym1Width = probabilities[1] * 690;
  const firstSym2Width = probabilities[2] * 690;
  return (
    <div className="roll-page entropy-layout entropy-v2-layout">
      <div className="entropy-scene entropy-v2-scene">
        <svg viewBox="0 0 800 560" role="img" aria-label={`教学玩具模型：新概率偏移 ${shift.toFixed(2)}，原始符号 02100，恢复符号 ${decoded.join('')}，前 ${matched} 个符号一致`}>
          <rect width="800" height="560" rx="24" fill="#f5f8f0" />
          <g transform="translate(42 28)">
            <rect width="716" height="96" rx="16" fill="#fffdf8" stroke="#27446e" strokeWidth="4" />
            <text x="24" y="35" fill="#68778f" fontSize="22">旧模型编码 5 个符号</text>
            <text x="24" y="72" fill="#21324a" fontSize="30" fontWeight="900">0　2　1　0　0</text>
            <text x="690" y="65" textAnchor="end" fill="#27446e" fontSize="25" fontWeight="900">b⁽⁰⁾</text>
          </g>
          <g transform="translate(42 154)">
            <text x="0" y="24" fill="#68778f" fontSize="22">旧编码得到的最终码区间</text>
            <rect x="0" y="44" width="716" height="36" rx="10" fill="#e8edf5" stroke="#d7deea" strokeWidth="3" />
            <rect x="367" y="44" width="8" height="36" fill="#27446e" />
            <line x1={toyCode * 716} y1="28" x2={toyCode * 716} y2="96" stroke="#f07e47" strokeWidth="5" />
            <circle cx={toyCode * 716} cy="44" r="12" fill="#f07e47" stroke="#fffdf8" strokeWidth="4" />
            <text x="358" y="112" textAnchor="middle" fill="#21324a" fontSize="21">码点 c = {toyCode.toFixed(4)}</text>
            <text x="2" y="140" fill="#228d5c" fontSize="21" fontWeight="800">旧区间宽度只有 {(encodedHigh - encodedLow).toFixed(5)}</text>
          </g>
          <g transform="translate(42 326)">
            <text x="0" y="22" fill="#68778f" fontSize="22">新模型用变化后的概率切分同一个码点</text>
            <g transform="translate(0 42)">
              <rect width={firstSymbolZeroWidth} height="42" fill="#e8edf5" stroke="#27446e" strokeWidth="2" />
              <rect x={firstSymbolZeroWidth} width={firstSym1Width} height="42" fill="#fff4e9" stroke="#f07e47" strokeWidth="2" />
              <rect x={firstSymbolZeroWidth + firstSym1Width} width={firstSym2Width} height="42" fill="#eef8f2" stroke="#228d5c" strokeWidth="2" />
              <text x={firstSymbolZeroWidth / 2} y="28" textAnchor="middle" fill="#27446e" fontSize="22">符号 0</text>
              <text x={firstSymbolZeroWidth + firstSym1Width / 2} y="28" textAnchor="middle" fill="#b95f24" fontSize="22">1</text>
              <text x={firstSymbolZeroWidth + firstSym1Width + firstSym2Width / 2} y="28" textAnchor="middle" fill="#228d5c" fontSize="22">2</text>
              <line x1={toyCode * 690} y1="-14" x2={toyCode * 690} y2="58" stroke="#f07e47" strokeWidth="5" />
              <circle cx={toyCode * 690} cy="42" r="11" fill="#f07e47" stroke="#fffdf8" strokeWidth="4" />
            </g>
            <text x="0" y="122" fill="#68778f" fontSize="21">概率只需轻微改变，码点就可能落进新划分的错误区间。</text>
          </g>
          <g transform="translate(42 492)">
            <text x="0" y="0" fill="#68778f" fontSize="21">原始</text>
            {toySymbols.map((symbol, index) => (
              <g key={`old-${index}`} transform={`translate(${70 + index * 64} -25)`}>
                <rect width="48" height="42" rx="8" fill="#e8edf5" />
                <text x="24" y="29" textAnchor="middle" fill="#27446e" fontSize="24" fontWeight="900">{symbol}</text>
              </g>
            ))}
            <text x="410" y="0" fill="#68778f" fontSize="21">恢复</text>
            {decoded.map((symbol, index) => {
              const correct = symbol === toySymbols[index];
              return (
                <g key={`new-${index}`} transform={`translate(${480 + index * 58} -25)`}>
                  <rect width="46" height="42" rx="8" fill={correct ? '#edf8f2' : '#fff5f6'} stroke={correct ? '#228d5c' : '#c43f52'} strokeWidth="3" />
                  <text x="23" y="29" textAnchor="middle" fill={correct ? '#228d5c' : '#c43f52'} fontSize="24" fontWeight="900">{symbol}</text>
                </g>
              );
            })}
          </g>
        </svg>
      </div>
      <aside className="roll-side-panel entropy-panel entropy-v2-panel">
        <label className="roll-slider-label">
          <span>符号 0 的概率偏移</span><b>{shift >= 0 ? '+' : ''}{shift.toFixed(2)}</b>
          <input type="range" min="-0.08" max="0.08" step="0.01" value={shift} onChange={event => setShift(Number(event.target.value))} aria-label="符号 0 的概率偏移" />
        </label>
        <div className="entropy-probability-row" aria-label="新模型的三类符号概率">
          {probabilities.map((value, index) => (
            <div key={index}>
              <span>{index}</span>
              <b>{value.toFixed(3)}</b>
            </div>
          ))}
        </div>
        <div className="entropy-probability-bar" aria-hidden="true">
          {probabilities.map((value, index) => (
            <i key={index} style={{ width: `${value * 100}%`, background: ['#27446e', '#f07e47', '#228d5c'][index] }} />
          ))}
        </div>
        <div className="entropy-probability-labels">
          <span><SymbolHint meaning="p_Z：熵模型给出的符号概率。">p<sub>Z</sub></SymbolHint></span>
          <span>旧 p = (0.55, 0.30, 0.15)</span>
        </div>
        <div className={`entropy-decoded ${aligned ? 'is-success' : matched > 0 ? 'is-warning' : 'is-failure'}`}>
          <span>前 {matched} / {toySymbols.length} 个一致</span><b>{decoded.join('')}</b>
        </div>
        <div className={`roll-feedback ${aligned ? 'is-success' : matched > 0 ? 'is-warning' : 'is-failure'}`}>
          {aligned
            ? '旧、新概率完全相同，码点仍落在原区间里，五个符号都能恢复。'
            : `从第 ${matched + 1} 个符号开始偏离。后续步骤继续使用错误分区，量化潜变量就不能可靠恢复。`}
        </div>
        <p className="roll-note">这是三符号算术/范围编码的玩具模型，用来说明“码流依赖概率分区”的因果，不是论文实际潜变量直方图，也不是完整熵解码器复现。</p>
      </aside>
    </div>
  );
}
