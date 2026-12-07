import React, { useState } from 'react';
import type { WidgetProps } from './registry';

type Key = 'addsr' | 'osediff' | 'pisa';

const CASES: Record<Key, { tag: string; method: string; panel: number; title: string; body: string; fix: string }> = {
  addsr: {
    tag: '结构歪',
    method: 'AddSR · 4 步',
    panel: 1,
    title: '低频不一致：结构先塌',
    body: 'VAE 条件化让轮廓与明暗整体偏移，像一张“洗歪了”的相片。',
    fix: 'LRRB 在潜空间再补一道稠密残差修正。',
  },
  osediff: {
    tag: '太平',
    method: 'OSEDiff · 1 步',
    panel: 2,
    title: '高频不足：纹理被抹平',
    body: '单步去噪无法迭代补高频，羽枝变成一片均匀的灰。',
    fix: 'LFIM 把高频分量注回细节区。',
  },
  pisa: {
    tag: '过火',
    method: 'PiSA-SR · 1 步',
    panel: 3,
    title: '一次总补偿：局部过火',
    body: '只预测一个全局残差，纹理被整体推高，边缘出现多余刻痕。',
    fix: 'DAW 把损失压到难修的位置，再由 LRRB 精修。',
  },
};

const ORDER: Key[] = ['addsr', 'osediff', 'pisa'];

export function Ch1Fail(_props: WidgetProps) {
  const [sel, setSel] = useState<Key>('addsr');

  return (
    <div className="fd-stack" style={{ gap: 16 }}>
      <div className="fd-stage" style={{ padding: '10px 10px 8px' }}>
        <div style={{ position: 'relative', borderRadius: 10, overflow: 'hidden', background: '#fbfaf4' }}>
          <img
            src="./images/figure-2.png"
            alt="论文 Figure 2：同一输入在 GT、AddSR、OSEDiff、PiSA-SR 与本文方法上的对比"
            style={{ display: 'block', width: '100%' }}
          />
          <div style={{
            position: 'absolute', left: `${CASES[sel].panel * 20}%`, top: '1.5%', width: '20%', height: '76%',
            border: '4px solid #f07e47', borderRadius: 8, transition: 'left 220ms ease',
          }} />
          {[0, 1, 2, 3, 4].map(i => (
            <div key={i} style={{ position: 'absolute', left: `${i * 20 + 9}%`, top: 0, width: 14, height: 12, background: '#92400e', borderRadius: 3, opacity: 0.45 }} />
          ))}
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 16 }}>
        {ORDER.map(k => {
          const c = CASES[k];
          const on = sel === k;
          return (
            <button
              key={k}
              onClick={() => setSel(k)}
              aria-pressed={on}
              style={{
                textAlign: 'left', display: 'flex', flexDirection: 'column', gap: 2,
                padding: '8px 14px', borderRadius: 18, cursor: 'pointer',
                border: `2px solid ${on ? 'var(--orange)' : '#e1e7ef'}`,
                background: on ? '#fff6f1' : '#fdfcf9', color: 'inherit',
              }}
            >
              <span className="fd-overline" style={{ color: on ? '#8a4415' : '#21324a' }}>{c.tag} · {c.method}</span>
              <span className="fd-note" style={{ color: '#3c5063' }}>{c.body}</span>
              <span className="fd-note" style={{ color: on ? '#186245' : '#68778f', fontWeight: 700 }}>对策：{c.fix}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
