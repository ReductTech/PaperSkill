import React, { useState } from 'react';
import type { WidgetProps } from './registry';
import { C, DeskBg, StickyNote, Arrow } from './pc-kit';

export function PcOnline(_props: WidgetProps) {
  const [k, setK] = useState(12);
  const shown = Math.min(k, 24);
  const extra = Math.max(0, k - 24);

  return (
    <div className="pc-col" style={{ gap: 14 }}>
      <div className="pc-scene" style={{ height: 250 }}>
        <svg viewBox="0 0 1472 250" role="img" aria-label={k + ' 份任务记录与一册汇总清单的对比'}>
          <DeskBg w={1472} h={250} />
          <text x={60} y={38} fontSize={28} fontWeight={800} fill={C.muted}>原版 EWC：每个任务一张便签</text>
          <text x={880} y={38} fontSize={28} fontWeight={800} fill={C.green}>在线 EWC：一张总表</text>
          {Array.from({ length: shown }).map((_, i) => (
            <StickyNote key={i} x={92 + (i % 12) * 56} y={72 + Math.floor(i / 12) * 54}
              size={44} rot={((i * 37) % 13) - 6} color={['#ffe9a8', '#ffe1c4', '#f7d6e0', '#dfe9c8'][i % 4]} />
          ))}
          {extra > 0 ? <text x={92 + 12 * 56 + 4} y={70} fontSize={28} fontWeight={800} fill={C.red}>+{extra}</text> : null}
          <TextCount x={330} y={234} k={k} />
          <Arrow x1={790} y1={130} x2={866} y2={130} color={C.green} width={6} />
          <rect x={880} y={58} width={420} height={160} rx={10} fill={C.sheet} stroke={C.green} strokeWidth={3} />
          <text x={906} y={106} fontSize={34} fontWeight={800} fill={C.green}>
            F ← γ·F + F<tspan dy={8} fontSize={22}>new</tspan>
          </text>
          <text x={906} y={146} fontSize={26} fill={C.muted}>最近一次的解</text>
          <text x={906} y={178} fontSize={26} fill={C.muted}>+ 一份累计重要性</text>
          <text x={906} y={208} fontSize={26} fontWeight={800} fill={C.green}>始终只有 1 份</text>
        </svg>
      </div>

      <div className="pc-page" style={{ gridTemplateColumns: '720px minmax(0,1fr)', height: 358 }}>
        <div className="pc-panel">
          <div className="pc-h">保存的记录份数</div>
          <svg viewBox="0 0 672 172" role="img" aria-label="记录份数随任务数的增长" style={{ width: '100%', height: 160 }}>
            <rect width={672} height={172} fill={C.sheet} />
            <text x={0} y={30} fontSize={26} fontWeight={700} fill={C.muted}>原版 EWC</text>
            <rect x={150} y={8} width={(k / 50) * 500} height={30} rx={8} fill={C.red} />
            <text x={160 + (k / 50) * 500} y={30} fontSize={26} fontWeight={800} fill={C.red}>{k} 份</text>
            <text x={0} y={96} fontSize={26} fontWeight={700} fill={C.muted}>在线 EWC</text>
            <rect x={150} y={74} width={Math.max(10, (1 / 50) * 500)} height={30} rx={8} fill={C.green} />
            <text x={172} y={96} fontSize={26} fontWeight={800} fill={C.green}>1 份</text>
            <line x1={150} y1={130} x2={650} y2={130} stroke={C.line} />
            <text x={150} y={162} fontSize={24} fill={C.muted}>1 个任务</text>
            <text x={650} y={162} textAnchor="end" fontSize={24} fill={C.muted}>50 个任务</text>
          </svg>
          <div className="pc-note-card" style={{ marginTop: 6 }}>
            论文 Table 2：原版 EWC 11,100K 参数，在线 EWC 446K，P&amp;C 659K。
          </div>
        </div>

        <div className="pc-panel">
          <div className="pc-h">已学任务 k</div>
          <div className="pc-ctl-row">
            <input className="pc-range" type="range" min={1} max={50} step={1} value={k}
              aria-label="已学任务数" onChange={(e) => setK(Number(e.target.value))} />
            <b className="pc-val">k = {k}</b>
          </div>
          <div className="pc-p">{`原版 EWC：${k} 份均值 + ${k} 份 Fisher`}</div>
          <div className="pc-p">在线 EWC：1 份均值 + 1 份累计 Fisher</div>
          <div className={`pc-fb ${k > 3 ? 'is-orange' : 'is-blue'}`}>
            {k <= 3
              ? '任务少，多留几份罚项还撑得住。'
              : k >= 40
                ? '50 个字母表就要 50 份记录；论文的做法是只保留最近一次的解和一份累计重要性。'
                : '每多一科就多一份均值和 Fisher：线性增长，这正是原版 EWC 难以扩展的原因。'}
          </div>
        </div>
      </div>
    </div>
  );
}

function TextCount({ x, y, k }: { x: number; y: number; k: number }) {
  return <text x={x} y={y} textAnchor="middle" fontSize={28} fontWeight={800} fill={C.red}>{k} 份记录</text>;
}
