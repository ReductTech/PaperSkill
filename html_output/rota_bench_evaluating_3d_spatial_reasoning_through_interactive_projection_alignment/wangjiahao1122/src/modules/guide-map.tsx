import React from 'react';
import type { WidgetProps } from './registry';

const ROWS = [
  ['影子与轮廓重合（二维）', '框内平均深度与上下位置给出同样结论', '看起来对，不等于真的对'],
  ['物体姿态真正摆正（三维）', '真的知道谁远谁近', '这才是要测的东西'],
  ['模型专挑「影子更像、姿态更歪」的动作', '方法在对抗样本上跟着位置规律走', '二维捷径在两种任务里长得一模一样'],
  ['人愿意先退一步，换真正对齐', '接受总分变差，换分歧样本不出错', '判断标准要挑对样本'],
  ['表面正确 ≠ 三维理解正确', '两条路线一致 ≠ 方法有效', '同一句话的两种说法'],
];

/** s11：两张表，同一个结构 —— 把论文和本周实验并排放。 */
export const GuideMap: React.FC<WidgetProps> = () => {
  const cols = '520px 470px 430px';
  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div style={{ fontSize: 26, fontWeight: 600, color: '#21324a', marginBottom: 6 }}>
        论文和本周实验，其实是同一道题的两个版本
      </div>
      <div style={{ fontSize: 22, color: '#68778f', marginBottom: 18 }}>
        左边是它怎么问，中间是我怎么问，右边是两边共用的那句话
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: cols, gap: '0 18px',
        fontSize: 20, color: '#68778f', paddingBottom: 10, borderBottom: '2px solid rgba(104,119,143,0.3)' }}>
        <div>RoTA‑Bench</div>
        <div>我本周的对照实验</div>
        <div>共同的结论</div>
      </div>

      {ROWS.map((r, i) => (
        <div key={r[0]} style={{ display: 'grid', gridTemplateColumns: cols, gap: '0 18px',
          padding: '18px 0', borderBottom: '1px solid rgba(104,119,143,0.18)',
          background: i === ROWS.length - 1 ? 'rgba(39,68,110,0.05)' : 'transparent' }}>
          <div style={{ fontSize: 24, color: '#21324a', lineHeight: 1.4 }}>{r[0]}</div>
          <div style={{ fontSize: 24, color: '#21324a', lineHeight: 1.4 }}>{r[1]}</div>
          <div style={{ fontSize: 24, fontWeight: i === ROWS.length - 1 ? 700 : 500,
            color: i === ROWS.length - 1 ? '#c43f52' : '#27446e', lineHeight: 1.4 }}>{r[2]}</div>
        </div>
      ))}

      <div style={{ marginTop: 'auto', fontSize: 22, color: '#68778f', lineHeight: 1.5 }}>
        一句话：它用「影子对上了」替代表面正确，我用「两条路一致」替代表面正确——被替代掉的那部分，都是三维本身。
      </div>
    </div>
  );
};
