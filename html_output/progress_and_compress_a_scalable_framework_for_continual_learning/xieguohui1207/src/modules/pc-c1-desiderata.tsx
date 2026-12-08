import React, { useState } from 'react';
import type { WidgetProps } from './registry';
import { C, MiniBook, StickyNote, BookStack } from './pc-kit';

type Verdict = 0 | 1 | 2;
type MethodId = 'finetune' | 'ewc' | 'prognet' | 'pc';

const COLS = ['抗遗忘', '正迁移', '可扩展', '反迁移', '少标签'];

const METHODS: { id: MethodId; name: string; params: string; verdicts: Verdict[]; why: string }[] = [
  { id: 'finetune', name: '朴素微调', params: '217K 参数', verdicts: [0, 2, 2, 1, 2],
    why: '朴素微调学得快，但旧页会被直接覆盖：没有抗遗忘机制。' },
  { id: 'ewc', name: 'EWC', params: '11,100K 参数', verdicts: [2, 0, 0, 1, 0],
    why: 'EWC 守住了旧页，却把新页压得写不动；而且每科都要多留一份罚项。' },
  { id: 'prognet', name: '渐进网络', params: '108,000K 参数', verdicts: [2, 1, 0, 0, 1],
    why: '渐进网络不会忘，但每学一科就多一整本，参数随任务数增长。' },
  { id: 'pc', name: 'Progress & Compress', params: '659K 参数', verdicts: [2, 2, 2, 1, 1],
    why: 'P&C 用固定的两本本子，兼顾旧页与新页——这正是后面要拆开的机制。' },
];

function Art({ id }: { id: MethodId }) {
  if (id === 'finetune') return <MiniBook x={30} y={10} w={44} h={56} cover={C.blue} />;
  if (id === 'ewc') return (
    <g>
      <MiniBook x={24} y={12} w={44} h={54} cover={C.blue} />
      <StickyNote x={82} y={16} size={22} color="#ffe9a8" rot={-6} />
      <StickyNote x={96} y={26} size={22} color="#ffe1c4" rot={8} />
      <StickyNote x={78} y={34} size={22} color="#f7d6e0" rot={-2} />
    </g>
  );
  if (id === 'prognet') return <BookStack x={70} y={64} count={6} scale={0.5} />;
  return (
    <g>
      <MiniBook x={16} y={12} w={42} h={54} cover={C.blue} />
      <MiniBook x={66} y={12} w={42} h={54} cover={C.green} />
    </g>
  );
}

export function PcDesiderata(_props: WidgetProps) {
  const [method, setMethod] = useState<MethodId>('finetune');
  const active = METHODS.find((m) => m.id === method)!;

  return (
    <div className="pc-page" style={{ gridTemplateColumns: 'minmax(0,1fr) 432px' }}>
      <div className="pc-col" style={{ gap: 10 }}>
        <div className="pc-legend">✓ 满足　　~ 部分或有条件　　✗ 不满足</div>
        <div className="pc-matrix">
          <div />
          {COLS.map((c) => <div key={c} className="pc-mhead">{c}</div>)}
          {METHODS.map((m) => (
            <React.Fragment key={m.id}>
              <div className={`pc-mname ${method === m.id ? 'is-on' : ''}`}>{m.name}</div>
              {m.verdicts.map((v, i) => (
                <div key={i} className={`pc-cell v${v}`} aria-label={`${COLS[i]}：${v === 2 ? '满足' : v === 0 ? '不满足' : '部分满足'}`}>
                  {v === 2 ? '✓' : v === 0 ? '✗' : '~'}
                </div>
              ))}
            </React.Fragment>
          ))}
        </div>
        <div className="pc-fb is-blue" style={{ marginTop: 4 }}>{active.why}</div>
      </div>

      <div className="pc-cards">
        {METHODS.map((m) => (
          <button key={m.id} type="button" className={`pc-card ${method === m.id ? 'is-on' : ''}`}
            aria-pressed={method === m.id} onClick={() => setMethod(m.id)}>
            <svg viewBox="0 0 140 80" style={{ width: 132, height: 76 }} aria-hidden="true">
              <rect width={140} height={80} fill="transparent" />
              <Art id={m.id} />
            </svg>
            <span className="pc-card-name">{m.name}</span>
            <span className="pc-card-meta">{m.params}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
