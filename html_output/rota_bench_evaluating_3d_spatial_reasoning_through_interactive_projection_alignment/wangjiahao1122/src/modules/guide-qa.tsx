import React from 'react';
import type { WidgetProps } from './registry';

const QA = [
  ['这个基准到底测什么？', '测模型能不能把一张二维影子，翻译成正确的三维朝向——靠一步一步转出来，不是靠一张图猜出来。'],
  ['为什么只让转、不让挪？', '挪动会同时改变影子大小，影子对上可能只是因为离灯近了。只让转，影子的变化就只能来自朝向。'],
  ['成功率这么低，是不是任务不公平？', '人类 100%；任务也是从「已知能转回去」的姿态造出来的，保证有解。难的不是规则，是每一步的方向和大小。'],
  ['你的实验和这篇有什么关系？', '同一个逻辑的两个版本。它用影子对上看姿态，我用深度平均值看远近，两者都可能被二维规律蒙对。'],
  ['怎么证明你的方法不是在用二维捷径？', '看分歧样本：造出「上下位置和真实深度相反」的图，方法如果跟着位置走，就是在用捷径。'],
  ['Depth‑Anything 能不能当深度真值？', '不能直接当。它也可能学到二维规律；和简单先验一致，只说明习惯一致，不说明它真的测到了深度。'],
];

/** s13：可能被追问的六个问题 —— 口述版答案。 */
export const GuideQa: React.FC<WidgetProps> = () => (
  <div style={{ display: 'flex', flexDirection: 'column', height: '100%', gap: 12, paddingBottom: 10 }}>
    <div style={{ fontSize: 21, color: '#68778f' }}>
      每题两三句话，照着说就行；被追问细节时，先回到「一致不等于正确」这句话上。
    </div>
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px 20px', flex: 1 }}>
      {QA.map(([q, a], i) => (
        <div key={q} style={{ background: '#fffdf7', border: '1px solid rgba(104,119,143,0.28)',
          borderRadius: 10, padding: '12px 18px', display: 'flex', flexDirection: 'column', gap: 8 }}>
          <div style={{ display: 'flex', gap: 10, alignItems: 'baseline' }}>
            <span style={{ fontSize: 20, fontWeight: 700, color: '#f07e47' }}>Q{i + 1}</span>
            <span style={{ fontSize: 24, fontWeight: 600, color: '#21324a', lineHeight: 1.35 }}>{q}</span>
          </div>
          <div style={{ fontSize: 21, color: '#4a5b74', lineHeight: 1.5 }}>{a}</div>
        </div>
      ))}
    </div>
  </div>
);
