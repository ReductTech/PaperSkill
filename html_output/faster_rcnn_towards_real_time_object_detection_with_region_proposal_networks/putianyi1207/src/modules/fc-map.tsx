import React, { useState } from 'react';

type Tier = 'core' | 'support' | 'ext';
type Node = { id: string; name: string; tier: Tier; prereq: string[]; scene: string; meaning: string };

const NODES: Node[] = [
  { id: 'K01', name: 'RPN', tier: 'core', prereq: ['K06', 'K02', 'K09'], scene: '§3', meaning: '在共享特征图上滑窗，同时回归候选框与目标性得分。' },
  { id: 'K02', name: '锚框', tier: 'core', prereq: ['K09'], scene: '§4', meaning: '每个位置 9 个参照框：3 种尺度 × 3 种宽高比。' },
  { id: 'K03', name: '多任务损失', tier: 'core', prereq: ['K07', 'K01'], scene: '§7', meaning: '分类项与回归项各自归一化后加权相加。' },
  { id: 'K04', name: '回归参数化', tier: 'core', prereq: ['K02'], scene: '§5', meaning: '中心用偏移、宽高用对数，把锚框变成候选框。' },
  { id: 'K05', name: '特征共享', tier: 'core', prereq: ['K01', 'K03'], scene: '§2', meaning: 'RPN 与检测器共享卷积，并用四步交替训练交接。' },
  { id: 'K06', name: '滑窗小网络', tier: 'support', prereq: ['K09'], scene: '§3', meaning: '3×3 窗口接两个 1×1，分别输出 cls 与 reg。' },
  { id: 'K07', name: '正负样本', tier: 'support', prereq: ['K02'], scene: '§6', meaning: 'IoU>0.7 正、<0.3 负、中间忽略；每图抽 256 个。' },
  { id: 'K08', name: 'NMS', tier: 'support', prereq: ['K01'], scene: '§8', meaning: '按得分排序，删掉重叠超过阈值的框，阈值 0.7。' },
  { id: 'K09', name: '感受野与步幅', tier: 'support', prereq: [], scene: '§3', meaning: '步幅 16 像素；3×3 窗口的有效感受野 228（VGG）/171（ZF）。' },
  { id: 'K10', name: '平移不变性', tier: 'support', prereq: ['K02'], scene: '§4', meaning: '目标平移，候选框跟着平移，函数不变。' },
  { id: 'K11', name: '锚框金字塔', tier: 'support', prereq: ['K02', 'K09'], scene: '§4', meaning: '只在单尺度特征图上放多尺度锚框，比图像金字塔省。' },
  { id: 'K12', name: '两种联合训练', tier: 'ext', prereq: ['K05'], scene: '§7', meaning: '近似联合训练合并损失，但不回传框坐标梯度。' },
  { id: 'K13', name: '跨边界锚框', tier: 'ext', prereq: ['K02', 'K09'], scene: '§6', meaning: '训练忽略越界锚框，测试对整图计算再裁剪。' },
  { id: 'K14', name: '单/两阶段', tier: 'ext', prereq: ['K01', 'K08'], scene: '§10', meaning: '受控对比：两阶段 58.7% vs 单阶段 53.9%。' },
  { id: 'K15', name: 'mAP', tier: 'ext', prereq: ['K14'], scene: '§9', meaning: 'VOC 用 mAP@0.5，COCO 还报 mAP@[.5,.95]。' },
  { id: 'K16', name: 'Recall–IoU', tier: 'ext', prereq: ['K01'], scene: '§9', meaning: '只适合作候选方法的诊断，不直接等于检测精度。' },
];

const TONE: Record<Tier, string> = { core: '#27446e', support: '#4f7a52', ext: '#7c3aed' };
const TINT: Record<Tier, string> = { core: 'rgba(39,68,110,0.07)', support: 'rgba(79,122,82,0.08)', ext: 'rgba(124,58,237,0.06)' };
const TIER_NAME: Record<Tier, string> = { core: '核心', support: '支撑', ext: '延伸' };

// 一层一层往下：每层是上一层的后继，层内顺序按前置关系排好
const LAYERS: string[][] = [
  ['K09'],
  ['K06', 'K02'],
  ['K01', 'K07', 'K04', 'K10', 'K11', 'K13'],
  ['K08', 'K03', 'K16'],
  ['K05', 'K14'],
  ['K12', 'K15'],
];

const W = 132;
const H = 46;
const ROW_H = 76;
const TOP = 58;

export function FcMap() {
  const [sel, setSel] = useState('K02');
  const byId = Object.fromEntries(NODES.map((n) => [n.id, n]));
  const pos: Record<string, { x: number; y: number }> = {};
  LAYERS.forEach((layer, li) => {
    const centers = layer.map((id) => {
      const parents = NODES.find((n) => n.id === id)!.prereq;
      if (!parents.length) return 520;
      const xs = parents.map((p) => pos[p].x + W / 2);
      return xs.reduce((a, b) => a + b, 0) / xs.length;
    });
    // 按父节点位置排序，再从左到右保持最小间距
    const order = layer.map((id, i) => ({ id, c: centers[i] })).sort((a, b) => a.c - b.c);
    let cursor = 44 + W / 2;
    const placed: number[] = [];
    order.forEach((o) => {
      const c = Math.max(o.c, cursor);
      placed.push(c);
      cursor = c + W + 26;
    });
    // 整行超宽则整体左移
    const overflow = placed[placed.length - 1] + W / 2 + 44 - 1040;
    const shift = overflow > 0 ? overflow : 0;
    order.forEach((o, i) => {
      pos[o.id] = { x: placed[i] - shift - W / 2, y: TOP + li * ROW_H };
    });
  });

  const ancestors = new Set<string>();
  const walk = (id: string) => {
    if (ancestors.has(id)) return;
    ancestors.add(id);
    byId[id].prereq.forEach(walk);
  };
  walk(sel);
  const node = byId[sel];
  const parentNames = node.prereq.map((p) => byId[p].name).join('、') || '没有前置';

  const allEdges: { from: Node; to: Node }[] = [];
  NODES.forEach((n) => n.prereq.forEach((p) => allEdges.push({ from: byId[p], to: n })));
  const chainEdges = allEdges.filter((e) => ancestors.has(e.from.id) && ancestors.has(e.to.id));

  const edgePath = (from: Node, to: Node) => {
    const a = pos[from.id];
    const b = pos[to.id];
    const x1 = a.x + W / 2;
    const y1 = a.y + H;
    const x2 = b.x + W / 2;
    const y2 = b.y;
    const mid = (y1 + y2) / 2;
    return `M${x1} ${y1} C${x1} ${mid} ${x2} ${mid} ${x2} ${y2}`;
  };

  return (
    <div className="fc-root">
      <div className="fc-abs" style={{ left: 0, top: 0, width: 1040, height: 560 }}>
        <svg viewBox="0 0 1040 560" className="fc-svg" role="img"
          aria-label="十六个概念按前置关系自上而下分层排布，点击节点显示它的前置链">
          <rect x="0" y="0" width="1040" height="560" fill="#fbfdff" rx="16" />

          {/* 层标签与淡淡的层线 */}
          {LAYERS.map((_, li) => {
            const y = TOP + li * ROW_H;
            return (
              <g key={li}>
                <text x="24" y={y + H / 2 + 6} fontSize="17" fill="#b3bfd0">第{li + 1}层</text>
                <line x1="88" y1={y + H / 2} x2="1024" y2={y + H / 2}
                  stroke="#e5ecf5" strokeWidth="1" strokeDasharray="4 8" />
              </g>
            );
          })}

          {/* 全部前置边：浅灰，作为底图 */}
          {allEdges.map((e) => (
            <path key={`base-${e.from.id}-${e.to.id}`} d={edgePath(e.from, e.to)}
              fill="none" stroke="#b7c5d6" strokeWidth="2" opacity="0.9" />
          ))}

          {/* 选中节点与祖先之间的链：紫色加粗 */}
          {chainEdges.map((e) => (
            <path key={`chain-${e.from.id}-${e.to.id}`} d={edgePath(e.from, e.to)}
              fill="none" stroke="#7c3aed" strokeWidth="3.5" opacity="0.9" />
          ))}

          {/* 节点卡片 */}
          {NODES.map((n) => {
            const p = pos[n.id];
            const isSel = n.id === sel;
            const anc = ancestors.has(n.id) && !isSel;
            const stroke = isSel ? '#f07e47' : anc ? '#7c3aed' : TONE[n.tier];
            const fill = isSel ? 'rgba(240,126,71,0.18)' : anc ? 'rgba(124,58,237,0.14)' : TINT[n.tier];
            return (
              <g key={n.id} className="fc-press" role="button" tabIndex={0} aria-pressed={isSel}
                onClick={() => setSel(n.id)}
                onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setSel(n.id); } }}>
                <rect x={p.x} y={p.y} width={W} height={H} rx="12" fill={fill}
                  stroke={stroke} strokeWidth={isSel ? 3.5 : anc ? 3 : 2.5}
                  style={{ transition: 'fill 200ms ease, stroke 200ms ease' }} />
                <rect x={p.x} y={p.y + 10} width="5" height={H - 20} rx="2.5" fill={stroke} opacity={isSel || anc ? 0.9 : 0.75} />
                <text x={p.x + W / 2} y={p.y + 30} textAnchor="middle" fontSize="21"
                  fontWeight={isSel || anc ? 700 : 500}
                  fill={isSel ? '#c2410c' : anc ? '#5b21b6' : '#21324a'}>{n.name}</text>
              </g>
            );
          })}

          <text x="24" y="532" fontSize="19" fill="#68778f">从上往下是前置 → 后继；点任一节点，紫色只保留它这一条链。</text>
        </svg>
      </div>

      <div className="fc-abs fc-col" style={{ left: 1064, top: 0, width: 408, height: 560, gap: 12 }}>
        <div className="fc-h">{node.name}</div>
        <div className="fc-muted" style={{ fontSize: 24 }}>{node.meaning}</div>
        <div className="fc-panel fc-col" style={{ gap: 8, flex: 1, justifyContent: 'center' }}>
          <div className="fc-col" style={{ gap: 2 }}>
            <span className="fc-muted">直接前置</span>
            <span style={{ fontSize: 24 }}>{parentNames}</span>
          </div>
          <div className="fc-row" style={{ justifyContent: 'space-between' }}>
            <span className="fc-muted">展开页</span><span style={{ fontSize: 24 }}>{node.scene}</span>
          </div>
          <div className="fc-row" style={{ justifyContent: 'space-between' }}>
            <span className="fc-muted">层级</span><span style={{ fontSize: 24 }}>{TIER_NAME[node.tier]}</span>
          </div>
        </div>
        <div className="fc-legend">
          <span><i className="fc-dot" style={{ background: '#27446e' }} />核心</span>
          <span><i className="fc-dot" style={{ background: '#4f7a52' }} />支撑</span>
          <span><i className="fc-dot" style={{ background: '#7c3aed' }} />延伸</span>
        </div>
        <div className="fc-fb" style={{ minHeight: 96 }}>
          <span>{node.name} 的上游共 {ancestors.size} 个概念；在 {node.scene} 展开。</span>
        </div>
      </div>
    </div>
  );
}
