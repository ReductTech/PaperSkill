import React, { useState } from 'react';
import type { WidgetProps } from './registry';
import { C, DeskBg, OpenBook, Handwriting, Scribble } from './pc-kit';

const F = [3.2, 1.1, 0.45];
const F_BAR = (F[0] + F[1] + F[2]) / 3;
const keep = (l: number, f: number) => (l * f) / (l * f + 1);
const writable = (l: number) => 1 / (1 + 2.6 * l);

export function PcSingleBook(_props: WidgetProps) {
  const [guard, setGuard] = useState(0.5);
  const keeps = F.map((f) => keep(guard, f));
  const oldSkill = (keeps.reduce((a, b) => a + b, 0) / keeps.length) * 100;
  const newSkill = writable(guard) * 100;
  const tone = guard < 0.28 ? 'red' : guard < 0.62 ? 'blue' : 'red';
  const feedback = guard < 0.28
    ? '保护太弱：旧页被涂改，A、B 的能力丢失。'
    : guard < 0.62
      ? '两头都还行，但两头都不够：旧页在褪色，新页也写不满。'
      : '保护太强：旧页守住了，可新科目几乎写不进去。';
  const oldColor = oldSkill < 30 ? C.red : oldSkill < 55 ? C.blue : C.green;
  const newColor = newSkill < 30 ? C.red : newSkill < 55 ? C.blue : C.green;

  const path = (fn: (l: number) => number) => Array.from({ length: 51 }, (_, i) => {
    const l = i / 50;
    return `${60 + l * 460},${168 - (fn(l) / 100) * 152}`;
  }).join(' ');
  const oldCurve = path((l) => keep(l, F_BAR) * 100);
  const newCurve = path((l) => writable(l) * 100);
  const mx = 60 + guard * 460;

  return (
    <div className="pc-page" style={{ gridTemplateColumns: '880px minmax(0,1fr)' }}>
      <div className="pc-scene">
        <svg viewBox="0 0 880 622" role="img" aria-label="一本本子上旧页与新页的此消彼长">
          <DeskBg w={880} h={622} />
          <OpenBook x={70} y={72} w={700} h={420} left={C.sheet} right={C.sheet} />
          <text x={120} y={50} fontSize={28} fontWeight={800} fill={C.muted}>旧页（已学 A / B / C）</text>
          <text x={520} y={50} fontSize={28} fontWeight={800} fill={C.muted}>新页（科目 D）</text>
          {[0, 1, 2].map((i) => (
            <g key={i}>
              <rect x={100} y={96 + i * 128} width={290} height={108} rx={8} fill={C.sheet2} opacity={0.55} />
              <text x={112} y={130 + i * 128} fontSize={28} fontWeight={800} fill={C.blue}>{['A', 'B', 'C'][i]}</text>
              <Handwriting x={146} y={104 + i * 128} w={228} h={88} lines={3} opacity={0.25 + 0.75 * keeps[i]} />
              <Scribble x={100} y={96 + i * 128} w={290} h={108} opacity={(1 - keeps[i]) * 0.75} seed={i + 3} weight={2.6} />
            </g>
          ))}
          <text x={466} y={126} fontSize={34} fontWeight={800} fill={C.ink}>D</text>
          <rect x={462} y={142} width={266} height={300} rx={8} fill={C.sheet2} opacity={0.5} />
          <Handwriting x={472} y={150} w={246} h={286} lines={7} opacity={newSkill / 100} />
          <rect x={462} y={442} width={266} height={12} rx={6} fill={C.line} />
          <rect x={462} y={442} width={266 * (newSkill / 100)} height={12} rx={6} fill={C.blue} />
          <text x={462} y={486} fontSize={28} fontWeight={700} fill={C.muted}>可写进新页</text>
          <text x={640} y={486} fontSize={28} fontWeight={800} fill={C.blue}>{Math.round(newSkill)}%</text>
          <text x={100} y={540} fontSize={28} fontWeight={800} fill={C.muted}>旧能力</text>
          <rect x={210} y={520} width={330} height={18} rx={9} fill={C.line} />
          <rect x={210} y={520} width={330 * (oldSkill / 100)} height={18} rx={9} fill={oldColor} />
          <text x={556} y={540} fontSize={28} fontWeight={800} fill={oldColor}>{Math.round(oldSkill)}%</text>
          <text x={100} y={588} fontSize={28} fontWeight={800} fill={C.muted}>新能力</text>
          <rect x={210} y={568} width={330} height={18} rx={9} fill={C.line} />
          <rect x={210} y={568} width={330 * (newSkill / 100)} height={18} rx={9} fill={newColor} />
          <text x={556} y={588} fontSize={28} fontWeight={800} fill={newColor}>{Math.round(newSkill)}%</text>
        </svg>
      </div>

      <div className="pc-panel">
        <div className="pc-h">守护旧页的力度 λ</div>
        <div className="pc-ctl-row">
          <input className="pc-range" type="range" min={0} max={1} step={0.01} value={guard}
            aria-label="守护旧页的力度" onChange={(e) => setGuard(Number(e.target.value))} />
          <b className="pc-val">λ = {guard.toFixed(2)}</b>
        </div>
        <svg viewBox="0 0 552 180" role="img" aria-label="旧能力与新能力随守护力度变化的示意图" style={{ width: '100%', height: 180 }}>
          <rect x={0} y={0} width={552} height={180} fill={C.sheet} />
          <line x1={60} y1={14} x2={60} y2={168} stroke={C.line} />
          <line x1={60} y1={168} x2={520} y2={168} stroke={C.line} />
          {[0, 50, 100].map((v) => (
            <g key={v}>
              <line x1={56} y1={168 - (v / 100) * 152} x2={520} y2={168 - (v / 100) * 152} stroke={C.line} strokeDasharray="4 6" opacity={0.7} />
              <text x={6} y={176 - (v / 100) * 152} fontSize={24} fill={C.muted}>{v}</text>
            </g>
          ))}
          <polyline points={oldCurve} fill="none" stroke={C.green} strokeWidth={4} />
          <polyline points={newCurve} fill="none" stroke={C.blue} strokeWidth={4} />
          <line x1={mx} y1={14} x2={mx} y2={168} stroke={C.orange} strokeWidth={3} />
          <circle cx={mx} cy={168 - (oldSkill / 100) * 152} r={7} fill={C.green} />
          <circle cx={mx} cy={168 - (newSkill / 100) * 152} r={7} fill={C.blue} />
          <text x={470} y={164} fontSize={24} fill={C.muted}>λ →</text>
          <text x={430} y={100} fontSize={24} fontWeight={700} fill={C.green}>旧能力</text>
          <text x={430} y={52} fontSize={24} fontWeight={700} fill={C.blue}>新能力</text>
        </svg>
        <div className="pc-formula">
          旧能力 ≈ λF̄ / (λF̄ + 1)　·　新能力 ≈ 1 / (1 + 2.6λ)
        </div>
        <div className={`pc-fb is-${tone}`}>
          {feedback}<span className="pc-fb-note">这就是单一网络里 EWC 类方法的两难：罚项累积会过度约束新任务（论文 §1）。</span>
        </div>
      </div>
    </div>
  );
}
