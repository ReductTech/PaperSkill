import React, { useState } from 'react';
import type { WidgetProps } from './registry';
import { C, Lamp } from './pc-kit';

export function PcChoose(_props: WidgetProps) {
  const [sim, setSim] = useState(0.5);
  const [needOld, setNeedOld] = useState(true);
  const x = (v: number) => 190 + v * 730;
  const cy = needOld ? 200 : 400;

  let tone = 'blue';
  let title = 'P&C + 重开活动列';
  let body = '任务之间还有点共性，但活动列不该带着上一科的习惯。';
  if (!needOld) {
    tone = 'red';
    title = '只需要当前成绩';
    body = '朴素微调最省事，但旧任务会被覆盖。';
  } else if (sim >= 0.66) {
    tone = 'green';
    title = '相似任务：P&C';
    body = '任务很像时可以保留活动列，让旧页的写法直接帮上新科。';
  } else if (sim < 0.33) {
    tone = 'orange';
    title = '在线 EWC 也有竞争力';
    body = '没有可借的经验时，两本本子的收益变小。';
  }

  return (
    <div className="pc-page" style={{ gridTemplateColumns: '980px minmax(0,1fr)' }}>
      <div className="pc-scene">
        <svg viewBox="0 0 980 622" role="img" aria-label="按任务相似度与保住旧能力的需要选择方法">
          <rect width={980} height={622} fill={C.sheet} />
          <rect x={190} y={90} width={241} height={410} fill={C.orange} opacity={0.08} />
          <rect x={431} y={90} width={241} height={410} fill={C.blue} opacity={0.08} />
          <rect x={672} y={90} width={248} height={410} fill={C.green} opacity={0.08} />
          <line x1={190} y1={500} x2={920} y2={500} stroke={C.muted} strokeWidth={2} />
          <line x1={190} y1={90} x2={190} y2={500} stroke={C.muted} strokeWidth={2} />
          <text x={555} y={570} textAnchor="middle" fontSize={28} fontWeight={700} fill={C.muted}>新任务与旧任务的相似度 →</text>
          <text x={180} y={104} textAnchor="end" fontSize={24} fill={C.muted}>保住旧能力</text>
          <text x={180} y={494} textAnchor="end" fontSize={24} fill={C.muted}>只求当前成绩</text>
          {[{ v: 0.8, name: '3D 迷宫', y: 160 }, { v: 0.42, name: 'Atari 六游戏', y: 160 }, { v: 0.18, name: '50 个字母表', y: 124 }].map((m) => (
            <g key={m.name}>
              <circle cx={x(m.v)} cy={200} r={11} fill={C.ink} opacity={0.75} />
              <text x={x(m.v)} y={m.y} textAnchor="middle" fontSize={24} fontWeight={800} fill={C.ink}>{m.name}</text>
            </g>
          ))}
          <text x={310} y={470} textAnchor="middle" fontSize={26} fontWeight={700} fill={C.orange}>迁移很少</text>
          <text x={551} y={470} textAnchor="middle" fontSize={26} fontWeight={700} fill={C.blue}>差异较大</text>
          <text x={796} y={470} textAnchor="middle" fontSize={26} fontWeight={700} fill={C.green}>相似</text>
          <circle cx={x(sim)} cy={cy} r={18} fill={C.orange} opacity={0.9} stroke={C.sheet} strokeWidth={4} />
          <Lamp x={934} y={574} night={false} scale={0.72} />
        </svg>
      </div>

      <div className="pc-panel" style={{ gap: 8 }}>
        <div className="pc-chip-row">
          <button type="button" className={`pc-chip ${needOld ? 'is-on' : ''}`} onClick={() => setNeedOld(true)}>保住旧能力</button>
          <button type="button" className={`pc-chip ${!needOld ? 'is-on' : ''}`} onClick={() => setNeedOld(false)}>只要当前成绩</button>
        </div>
        <div className="pc-ctl-row">
          <input className="pc-range" type="range" min={0} max={1} step={0.01} value={sim}
            aria-label="任务相似度" onChange={(e) => setSim(Number(e.target.value))} />
          <b className="pc-val">{sim.toFixed(2)}</b>
        </div>
        <div className={`pc-reco is-${tone}`}>
          <div className="pc-h">{title}</div>
          <div className="pc-p">{body}</div>
        </div>
        <div className="pc-check">
          <div className="pc-check-title">用之前先确认</div>
          <div className="pc-check-row">✓ 能察觉任务分布何时改变</div>
          <div className="pc-check-row">✓ 不保存旧数据也能继续</div>
          <div className="pc-check-row">✓ 容量固定，靠 γ 控制遗忘</div>
        </div>
        <div className="pc-note-card">
          有正迁移时 P&amp;C 更好；任务无关时在线 EWC 也够用（§5.3、§6）。
        </div>
      </div>
    </div>
  );
}
