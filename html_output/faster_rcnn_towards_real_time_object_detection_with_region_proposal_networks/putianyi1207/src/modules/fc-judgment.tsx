import React, { useState } from 'react';

type Item = { t: string; d: string; e: string };
type Tab = { key: string; label: string; icon: string; items: Item[] };

const TABS: Tab[] = [
  {
    key: 'pros', label: '三条优点', icon: '👍',
    items: [
      { t: '多尺度的成本被移到输出通道', d: '图像金字塔与滤波器金字塔都要重复计算卷积，锚框让卷积只算一遍，多出来的只是每个位置的输出通道。', e: 'Table 8 · 第 9 页' },
      { t: '共享卷积让 RPN 的边际成本很小', d: '检测网络本来就要算这份卷积，RPN 复用它，每图只多约 10 毫秒；候选区域一项从 1510 毫秒降到 10 毫秒。', e: 'Table 5 · 第 8 页' },
      { t: '参数化把目标值与预测值分开', d: '分母取锚框而非预测框，回归目标由输入决定；宽高取对数后放大与缩小对称，反算可以还原原框。', e: '式 (2) · 第 5 页' },
    ],
  },
  {
    key: 'cons', label: '三条局限', icon: '⚠️',
    items: [
      { t: '固定 9 个锚框覆盖有限', d: '三种尺度乘三种比例之外没有别的参照。目标宽高比极端时，最好的锚框 IoU 可能只有 0.2 左右，正样本几乎选不出来。', e: '按 §3.1.1 复算' },
      { t: '四步交替训练工程复杂', d: '要反复保存权重、切换冻结状态、重新初始化；近似联合训练只是省事的折中，仍需改动训练流程。', e: '§3.2 · 第 6 页' },
      { t: '单尺度特征图对小目标不友好', d: '步幅 16，一个格子折回原图约 10 像素；更小的目标在特征图上只剩一两个点，定位与分类都吃力。', e: '§3.1 · 第 3–6 页' },
    ],
  },
  {
    key: 'compare', label: '两组对比', icon: '⚖️',
    items: [
      { t: '对手工候选：Selective Search', d: '候选耗时从 1510 毫秒降到 10 毫秒，精度不降；说明学习出来的候选可以替代手工候选。', e: 'Table 5 · 第 8 页' },
      { t: '对稠密滑窗：OverFeat 式做法', d: '同一检测头、同一数据下 58.7% 对 53.9%，候选 300 个对 20000 个；差距来自候选框的质量，而非分类头。', e: 'Table 10 · 第 10 页' },
      { t: '对后续单阶段检测器', d: '本文的 4.8 个点优势限定在 2015 年的设定；后来的多尺度特征与更强训练缩小了差距，结论有时效边界。', e: '第 10 页 §4.1' },
    ],
  },
  {
    key: 'open', label: '两个开放问题', icon: '❓',
    items: [
      { t: '极端宽高比能否交给可变形锚框', d: '把锚框的形状也变成可学习的量，或者用可变形卷积适应目标形状，代价是训练稳定性与实现复杂度。', e: '待验证' },
      { t: '交替训练能否被端到端替代', d: '用梯度停止近似联合训练，或直接联合优化；需要回答共享层会不会被两个目标拉扯，以及精度损失多大。', e: '§3.2 · 第 6–7 页' },
    ],
  },
];

export function FcJudgment() {
  const [tab, setTab] = useState('pros');
  const active = TABS.find((t) => t.key === tab)!;

  return (
    <div className="fc-root">
      <div className="fc-abs fc-col" style={{ left: 0, top: 0, width: 360, height: 560, gap: 12 }}>
        {TABS.map((t) => {
          const on = t.key === tab;
          return (
            <button key={t.key} onClick={() => setTab(t.key)} aria-pressed={on}
              style={{
                display: 'flex', alignItems: 'center', gap: 14, padding: '16px 18px', borderRadius: 14,
                border: `2px solid ${on ? '#f07e47' : '#dbe4ef'}`,
                background: on ? 'rgba(240,126,71,0.12)' : '#fff',
                color: on ? '#c2410c' : '#21324a', fontSize: 26, fontWeight: on ? 700 : 500,
                textAlign: 'left', cursor: 'pointer', transition: 'all 180ms ease',
              }}>
              <span style={{ fontSize: 26 }}>{t.icon}</span>
              <span style={{ flex: 1 }}>{t.label}</span>
              <span style={{ color: on ? '#f07e47' : '#9aa8bb', fontSize: 22 }}>{t.items.length}</span>
            </button>
          );
        })}
        <div className="fc-note" style={{ marginTop: 'auto', fontSize: 22 }}>
          每条都标了依据所在的表或页码，可以在正文里核对。
        </div>
      </div>

      <div className="fc-abs fc-col" key={tab} style={{ left: 392, top: 0, width: 1080, height: 560, gap: 14 }}>
        <div className="fc-row" style={{ justifyContent: 'space-between' }}>
          <span className="fc-h">{active.label}</span>
          <span className="fc-muted">共 {active.items.length} 条</span>
        </div>
        {active.items.map((it, i) => (
          <div key={it.t} style={{
            display: 'flex', gap: 18, padding: '18px 20px', borderRadius: 14,
            background: '#fff', border: '2px solid #e4ebf5', borderLeft: '6px solid #f07e47',
            animation: 'none',
          }}>
            <span style={{
              width: 40, height: 40, borderRadius: 20, background: 'rgba(240,126,71,0.14)',
              color: '#c2410c', display: 'grid', placeItems: 'center', fontSize: 22, fontWeight: 700, flex: '0 0 auto',
            }}>{i + 1}</span>
            <div className="fc-col" style={{ gap: 4, flex: 1 }}>
              <span style={{ fontSize: 26, fontWeight: 700 }}>{it.t}</span>
              <span style={{ fontSize: 23, color: '#4b5b70', lineHeight: 1.55 }}>{it.d}</span>
            </div>
            <span style={{
              alignSelf: 'flex-start', padding: '4px 12px', borderRadius: 10, whiteSpace: 'nowrap',
              background: '#f3f7fc', color: '#68778f', fontSize: 20,
            }}>{it.e}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
