import React, { useState } from 'react';
import { SymbolHint } from '../components/SymbolHint';
import type { WidgetProps } from './registry';


function L({ x, y, w, size = 24, fill = '#68778f', anchor = 'start', weight = 400, children }: {
  x: number; y: number; w: number; size?: number; fill?: string;
  anchor?: 'start' | 'middle' | 'end'; weight?: number; children: React.ReactNode;
}) {
  const left = anchor === 'middle' ? x - w / 2 : anchor === 'end' ? x - w : x;
  const align = anchor === 'middle' ? 'center' : anchor;
  return (
    <foreignObject x={left} y={y - size} width={w} height={size * 1.6}>
      <div style={{ font: `${weight} ${size}px/1.3 system-ui, sans-serif`, color: fill, textAlign: align as 'left' | 'center' | 'right' }}>{children}</div>
    </foreignObject>
  );
}

const takes = [
  { l0: 1.0, note: '第一版：动作还散' },
  { l0: 1.12, note: '第二版：脚步更快' },
  { l0: 1.24, note: '第三版：转身更急' },
  { l0: 1.06, note: '第四版：节奏更稳' },
];

const target: [number, number] = [640, 210];

export function Ch2Adv(_props: WidgetProps) {
  const [rounds, setRounds] = useState(0);
  const [take, setTake] = useState(0);
  const decay = Math.pow(0.55, rounds);
  const loss = takes[take].l0 * decay;
  const [ex, ey] = [target[0] - decay * 110, target[1] + decay * 150];
  const ctrl: [number, number] = [360, 470];
  const tone = rounds >= 6 ? 'is-success' : rounds >= 2 ? 'is-mid' : 'is-warning';
  const feedback =
    rounds >= 6
      ? '孪生分支已经能复现自己上一版的输出，负时间条件学成了。'
      : rounds >= 2
        ? '虚线路线开始贴近上一版录像里的终点。'
        : '还没开始：孪生分支只是一条随机路线，还谈不上自对抗。';

  return (
    <div className="ppt-layout tf-split">
      <div className="tf-scene">
        <svg viewBox="0 0 900 560" role="img" aria-label={`回放第 ${take + 1} 版录像，加练 ${rounds} 轮，示范损失 ${loss.toFixed(2)}`}>
          <rect width="900" height="560" rx="26" fill="#f3ecdf" />
          <rect y="486" width="900" height="74" fill="#e2d2b6" />
          <rect x="40" y="30" width="360" height="224" rx="14" fill="#21324a" />
          <rect x="56" y="46" width="328" height="192" rx="8" fill="#9fb6c6" />
          <g opacity="0.85">
            <path d="M180 210 L196 162 M212 210 L196 162" stroke="#27446e" strokeWidth="8" strokeLinecap="round" />
            <path d="M196 162 L196 116" stroke="#27446e" strokeWidth="11" strokeLinecap="round" />
            <circle cx="196" cy="100" r="14" fill="#e7b27f" stroke="#27446e" strokeWidth="3" />
          </g>
          <L x={40} y={300} w={380} size={23} fill="#21324a">第 {take + 1} 版录像（模型自己生成）</L>
          <path d={`M${ctrl[0]} ${ctrl[1]} Q${(ctrl[0] + ex) / 2} ${Math.min(ctrl[1], ey) + 60} ${ex} ${ey}`} fill="none" stroke="#7c3aed" strokeWidth="7" strokeDasharray="14 10" strokeLinecap="round" />
          <circle cx={ex} cy={ey} r="10" fill="#7c3aed" />
          <path d={`M${ctrl[0]} ${ctrl[1]} L${ctrl[0] + 90} ${ctrl[1] - 40}`} stroke="#21324a" strokeWidth="6" strokeLinecap="round" opacity="0.5" />
          <circle cx={ctrl[0]} cy={ctrl[1]} r="12" fill="#21324a" opacity="0.55" />
          <L x={ctrl[0] - 190} y={ctrl[1] + 6} w={170}>噪声起点</L>
          <rect x={target[0] - 34} y={target[1] - 34} width="68" height="68" rx="10" fill="none" stroke="#228d5c" strokeWidth="5" />
          <L x={target[0] - 60} y={target[1] + 96} w={210} fill="#228d5c">上一版输出</L>
          <L x={620} y={86} w={220} size={25}>加练轮次 {rounds}</L>
        </svg>
        <div className="tf-scene-hint">把上一版录像放回起点，让负时间分支重走一遍。</div>
      </div>
      <aside className="tf-side">
        <div className="tf-formula">
          <span className="tf-formula-lead">负时间上的自对抗损失：</span>
          <div className="tf-formula-line tf-formula-small">
            <SymbolHint meaning="L_adv：自对抗损失，在负时间区间上做流匹配。">L<sub>adv</sub></SymbolHint>
            {' = 𝔼‖ '}
            <SymbolHint meaning="F_θ(x_t′^fake, −t′)：网络在负时间条件 −t′ 下、对 fake 扰动样本输出的速度场。">F<sub>θ</sub>(x<sub>t′</sub><sup>fake</sup>, −t′)</SymbolHint>
            {' − '}
            <SymbolHint meaning="z^fake − x^fake：从另一份噪声指向 fake 样本的位移目标。">(z<sup>fake</sup> − x<sup>fake</sup>)</SymbolHint>
            {' ‖'}
          </div>
        </div>
        <label className="tf-control">
          <span>加练轮次<b>{rounds}</b></span>
          <input type="range" min={0} max={8} step={1} value={rounds} onChange={(e) => setRounds(Number(e.target.value))} />
        </label>
        <div className="tf-readout"><span>示范损失</span><b>{loss.toFixed(2)}</b></div>
        <div className="tf-readout"><span>孪生落点偏差</span><b>{(decay * 1.2).toFixed(2)} m</b></div>
        <button className="tf-button" onClick={() => { setTake((take + 1) % takes.length); setRounds(0); }}>换一版录像</button>
        <p className={`tf-feedback ${tone}`}>{feedback}</p>
        <div className="tf-evidence">
          <div className="tf-evidence-title">实现条件</div>
          <small>Eq.(2)：固定 t=1、r=0，x^fake = z − F_θ(z,0)。</small>
        </div>
      </aside>
    </div>
  );
}
