import React, { useState } from 'react';
import { SymbolHint } from '../components/SymbolHint';
import type { WidgetProps } from './registry';

const LIMITS = [
  {
    id: 'pretrain',
    icon: '🏗️',
    title: '强预训练骨干',
    detail: 'ViT（ImageNet-21K 监督预训练）提供的特征表示质量是子空间分解有效的前提。自监督或小规模预训练时 B_t 提取的方向可能不稳定。',
    source: 'p.2 §2.1（骨干选择），p.6 实验设置',
    color: '#27446e',
  },
  {
    id: 'linear',
    icon: '🔑',
    title: 'Transformer 线性层',
    detail: '公式推导（Proposition 1）依赖线性层的矩阵乘法性质（∆_{A_t}W = ∆_W W · B_tᵀB_t）。注入点为注意力模块的 K/V 线性层，不适用于卷积或 MLP 中的 BN 层。',
    source: 'p.3-4 Proposition 1，p.5 §3.3 注入位置',
    color: '#228d5c',
  },
  {
    id: 'boundary',
    icon: '📌',
    title: '任务边界已知',
    detail: '训练时需要知道每个任务的边界，以便切换分支和构造 B_t。类增量设置下测试时不需要任务 ID（不用掩蔽对应分支），但训练阶段任务边界仍是前提。',
    source: 'p.1 §1 问题设置，p.6 类增量协议',
    color: '#f07e47',
  },
  {
    id: 'noreplay',
    icon: '🚫',
    title: '无回放（类增量）',
    detail: '旧样本不参与训练（局部 CE 只算新类），避免了隐私和存储问题。代价是无法纠正旧分支在新任务上的分布漂移，长序列（20+ 任务）准确率下降明显。',
    source: 'p.5 §3.3 损失设计，p.7-8 20 任务结果',
    color: '#c43f52',
  },
];

export function InfloraBoundary(_props: WidgetProps) {
  const [expanded, setExpanded] = useState<string | null>('pretrain');

  return (
    <div className="inflora-scene inflora-boundary">
      <div className="inflora-main-visual">
        <svg viewBox="0 0 850 590" role="img" aria-label="InfLoRA 适用边界四个条件">
          <text x="425" y="44" textAnchor="middle" fill="#21324a" fontSize="26" fontWeight="800">
            InfLoRA 适用的四个前提条件
          </text>

          {LIMITS.map((lim, i) => {
            const isExp = expanded === lim.id;
            const cols = [0, 1, 0, 1];
            const rows = [0, 0, 1, 1];
            const cx = 220 + cols[i] * 420;
            const cy = 130 + rows[i] * 220;
            const cardW = 350;
            const cardH = isExp ? 190 : 120;
            return (
              <g key={lim.id} onClick={() => setExpanded(isExp ? null : lim.id)} style={{ cursor: 'pointer' }}>
                <rect x={cx - cardW/2} y={cy - 20} width={cardW} height={cardH} rx="12"
                  fill={isExp ? lim.color : '#f8faf5'}
                  fillOpacity={isExp ? 0.08 : 1}
                  stroke={lim.color} strokeWidth={isExp ? 3 : 1.5}/>
                <text x={cx} y={cy + 20} textAnchor="middle" fontSize="30">{lim.icon}</text>
                <text x={cx} y={cy + 55} textAnchor="middle" fill={lim.color} fontSize="22" fontWeight="800">
                  {lim.title}
                </text>
                {!isExp && (
                  <text x={cx} y={cy + 82} textAnchor="middle" fill="#68778f" fontSize="15">
                    点击展开详情
                  </text>
                )}
                {isExp && lim.detail.split('。').filter(Boolean).map((line, li) => (
                  <text key={li} x={cx - cardW/2 + 16} y={cy + 80 + li * 26} fill="#21324a" fontSize="15">
                    {line.length > 24 ? line.substring(0, 24) + '...' : line}
                  </text>
                ))}
              </g>
            );
          })}
        </svg>
      </div>

      <aside className="inflora-control-panel" style={{ gap: '10px' }}>
        <h2 style={{ marginBottom: '0' }}>方法边界</h2>

        {LIMITS.map(lim => (
          <div key={lim.id}
            onClick={() => setExpanded(expanded === lim.id ? null : lim.id)}
            style={{
              padding: '8px 10px', borderRadius: '8px', cursor: 'pointer',
              borderLeft: `4px solid ${lim.color}`,
              background: expanded === lim.id ? `${lim.color}11` : '#f8faf5',
              lineHeight: '1.25',
            }}>
            <div style={{ fontWeight: '800', color: lim.color, fontSize: '14px' }}>
              {lim.icon} {lim.title}
            </div>
            {expanded === lim.id && (
              <>
                <div style={{ marginTop: '5px', fontSize: '12px', color: '#21324a' }}>
                  {lim.detail}
                </div>
                <div style={{ marginTop: '4px', fontSize: '11px', color: '#68778f' }}>
                  来源：{lim.source}
                </div>
              </>
            )}
          </div>
        ))}

        <div className="inflora-formula-strip is-result" style={{ padding: '7px 10px', lineHeight: '1.2' }}>
          这四条约束共同定义了 InfLoRA 的「有效射程」：强 ViT 骨干 + 线性层注入 + 有任务边界 + 无回放类增量。
        </div>

        <p style={{ lineHeight: '1.2', margin: '0', fontSize: '12px', color: '#68778f' }}>
          边界总结来自论文全文综合解读（§2、§3、§5）。论文本身不设「限制」节，
          但实验设置隐含了上述四个前提。
        </p>
      </aside>
    </div>
  );
}
