import React from 'react';
import type { WidgetProps } from './registry';

const THOUGHTS = [
  {
    n: '01',
    title: '把「结果一致」当成证据，本身就是二维捷径',
    body: '两条路线在普通样本上一致，最可能的解释不是「它们都对」，而是「这批样本分不开它们」。',
    color: '#c43f52',
  },
  {
    n: '02',
    title: '对抗样本要成体系，不能零散造几个',
    body: '只改上下位置、只改深度、两者一起改；再覆盖俯拍、仰拍、遮挡、远近混排——错在哪才看得出来。',
    color: '#f07e47',
  },
  {
    n: '03',
    title: '预训练模型的输出不能直接当真值',
    body: '它和简单先验一致，只能说明习惯一致；要单独报告「两边意见不一致」那批样本上的表现。',
    color: '#7c3aed',
  },
  {
    n: '04',
    title: '静态单图评测有天生缺陷',
    body: '一张图给一个判断，永远分不清「真懂」和「恰好符合规律」。要把动作加进评测。',
    color: '#27446e',
  },
];

/** s12：我的思考与下一步。 */
export const GuideThink: React.FC<WidgetProps> = () => (
  <div style={{ display: 'flex', flexDirection: 'column', height: '100%', gap: 18 }}>
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 18 }}>
      {THOUGHTS.map((t) => (
        <div key={t.n} style={{ borderLeft: `5px solid ${t.color}`, background: '#fffdf7',
          borderRadius: 10, padding: '16px 20px', height: 170 }}>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 10 }}>
            <span style={{ fontSize: 20, fontWeight: 700, color: t.color }}>{t.n}</span>
            <span style={{ fontSize: 25, fontWeight: 600, color: '#21324a' }}>{t.title}</span>
          </div>
          <div style={{ fontSize: 22, color: '#4a5b74', lineHeight: 1.5, marginTop: 10 }}>{t.body}</div>
        </div>
      ))}
    </div>

    <div style={{ marginTop: 'auto', fontSize: 26, fontWeight: 600, color: '#27446e', lineHeight: 1.4 }}>
      四条其实是一条：别让「看起来对」，替你回答「真的对吗」。
    </div>

    <div style={{ borderTop: '2px solid rgba(104,119,143,0.22)', paddingTop: 14 }}>
      <div style={{ fontSize: 22, color: '#68778f', marginBottom: 10 }}>下一步：把这四条变成能做的事</div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16 }}>
        {[
          ['建对抗集', '按「能分开两条路」挑样本'],
          ['报分歧子集', '不再只报总体平均'],
          ['加独立证据', '几何关系或标定数据'],
          ['评测带动作', '动一下，再看一眼'],
        ].map(([t, d]) => (
          <div key={t} style={{ background: 'rgba(39,68,110,0.07)', borderRadius: 10, padding: '12px 16px' }}>
            <div style={{ fontSize: 23, fontWeight: 600, color: '#21324a' }}>{t}</div>
            <div style={{ fontSize: 20, color: '#68778f', marginTop: 4 }}>{d}</div>
          </div>
        ))}
      </div>
    </div>
  </div>
);
