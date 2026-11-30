import React, { useState } from 'react';
import { ThemeVignette } from './cclip-cover-old';

const FAMILIES = [
  {
    id: 'ft',
    name: '全量微调 (Full Fine-tune)',
    x: 86,
    y: 16,
    color: '#c43f52',
    reuse: '完全共享/覆盖全部参数',
    isolate: '零隔离，新域直接覆写旧权重',
    condition: '仅适用于单域一次性适配；多任务流必现灾难性遗忘。',
    noSample: true,
    noTaskId: true,
    multimodalFit: false,
  },
  {
    id: 'reg',
    name: '参数与输出正则 (EWC / LwF / Mod-X)',
    x: 56,
    y: 44,
    color: '#f07e47',
    reuse: '共享主干，靠惩罚项“钉住”重要权重或旧输出',
    isolate: '隐式软隔离（高重要度参数少动）',
    condition: '任务高度相似时有效；面对跨模态对比新域时正则与 CLIP 损失冲突（Table 3 均值 27.29–28.18%）。',
    noSample: true,
    noTaskId: true,
    multimodalFit: false,
  },
  {
    id: 'replay',
    name: '回放与参考蒸馏 (ER / ZSCL / DKR)',
    x: 64,
    y: 62,
    color: '#27446e',
    reuse: '共享主干，靠旧样本或参考数据集回放维持边界',
    isolate: '数据级/蒸馏级保留旧语义',
    condition: '允许保留历史或参考数据集时稳健（ZSCL 31.25%），但受制于存储、版权隐私或参考域偏差。',
    noSample: false,
    noTaskId: true,
    multimodalFit: true,
  },
  {
    id: 'prompt',
    name: '提示与专家隔离 (L2P / CPE-CLIP / MOE-CL)',
    x: 24,
    y: 72,
    color: '#7c3aed',
    reuse: '冻结预训练主干（零样本隔离），仅路由/更新提示或专家模块',
    isolate: '强结构隔离（避免主干改写）',
    condition: '单模态分类极强；但在跨模态检索中冻结主干难对齐新域双塔，且提示更新仍遗忘旧检索任务（Table 8）。',
    noSample: true,
    noTaskId: true,
    multimodalFit: false,
  },
  {
    id: 'cclip',
    name: 'C-CLIP (本文：LoRA 整合 + CKC)',
    x: 78,
    y: 86,
    color: '#228d5c',
    reuse: '低秩增量子空间按 α=0.5 合并复用，允许双塔协同进化',
    isolate: '参数有界漂移 + 投影器 h_ψ 解耦巩固与推理空间',
    condition: '无旧样本、无 Task-ID 条件下兼得高检索 (40.83%) 与低退化 (ImageNet PD 7.42)，适合对比学习双塔模型。',
    noSample: true,
    noTaskId: true,
    multimodalFit: true,
  },
] as const;

type Filter = 'all' | 'noSample' | 'multimodalFit';

export function ClGenealogyScene() {
  const [selectedId, setSelectedId] = useState<(typeof FAMILIES)[number]['id']>('cclip');
  const [filter, setFilter] = useState<Filter>('all');

  const active = FAMILIES.find((f) => f.id === selectedId) || FAMILIES[4];

  return (
    <div className="ppt-layout cclip-l08">
      <div className="cclip-l08-map">
        <div className="cclip-inline-header">
          <ThemeVignette mode="darkroom" accent="#228d5c" label="暗房工具谱系" />
          <div className="cclip-chip-row" role="group" aria-label="按约束条件筛选">
            <button type="button" className={`cclip-btn ${filter === 'all' ? 'is-active' : ''}`} onClick={() => setFilter('all')}>
              全部范式
            </button>
            <button type="button" className={`cclip-btn ${filter === 'noSample' ? 'is-active' : ''}`} onClick={() => setFilter('noSample')}>
              限制：禁止存旧样本
            </button>
            <button type="button" className={`cclip-btn ${filter === 'multimodalFit' ? 'is-active' : ''}`} onClick={() => setFilter('multimodalFit')}>
              限制：跨模态高可塑性
            </button>
          </div>
        </div>

        <svg viewBox="0 0 860 440" className="cclip-chart-svg" role="img" aria-label="持续学习五大范式在参数复用与旧知保持上的二维坐标图">
          <rect x="0" y="0" width="860" height="440" rx="16" fill="#f5f8f0" />
          {/* Axes */}
          <line x1="90" y1="370" x2="800" y2="370" stroke="#27446e" strokeWidth="3" />
          <line x1="90" y1="370" x2="90" y2="48" stroke="#27446e" strokeWidth="3" />
          <text x="445" y="416" textAnchor="middle" fill="#21324a" fontSize="22" fontWeight="800">
            参数共享与新域可塑性 →
          </text>
          <text x="34" y="210" textAnchor="middle" fill="#21324a" fontSize="22" fontWeight="800" transform="rotate(-90 34 210)">
            旧域与通用零样本稳定性 →
          </text>

          {/* Dashed quadrant */}
          <line x1="445" y1="56" x2="445" y2="370" stroke="#d7deea" strokeWidth="2" strokeDasharray="8 6" />
          <line x1="90" y1="210" x2="800" y2="210" stroke="#d7deea" strokeWidth="2" strokeDasharray="8 6" />
          <text x="650" y="76" textAnchor="middle" fill="#228d5c" fontSize="19" fontWeight="700">理想区：高可塑 + 稳保持</text>

          {FAMILIES.map((f) => {
            const cx = 90 + (f.x / 100) * 680;
            const cy = 370 - (f.y / 100) * 300;
            const passFilter = filter === 'all' || f[filter];
            const isSel = f.id === selectedId;
            return (
              <g
                key={f.id}
                onClick={() => setSelectedId(f.id)}
                style={{ cursor: 'pointer', opacity: passFilter ? 1 : 0.25 }}
              >
                <circle cx={cx} cy={cy} r={isSel ? 26 : 19} fill={f.color} stroke="#ffffff" strokeWidth="4" />
                {isSel && <circle cx={cx} cy={cy} r={33} fill="none" stroke={f.color} strokeWidth="3" />}
                <text
                  x={f.x > 72 ? cx - 18 : cx + 26}
                  y={f.y > 78 ? cy + 44 : cy + 7}
                  textAnchor={f.x > 72 ? 'end' : 'start'}
                  fill="#21324a"
                  fontSize="20"
                  fontWeight="800"
                >
                  {f.name.split(' (')[0]}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <aside className="cclip-l08-detail">
        <div className="cclip-panel-title" style={{ color: active.color }}>{active.name}</div>
        <div className="cclip-detail-block">
          <strong>复用机制：</strong>
          <span>{active.reuse}</span>
        </div>
        <div className="cclip-detail-block">
          <strong>隔离机制：</strong>
          <span>{active.isolate}</span>
        </div>
        <div className="cclip-detail-block">
          <strong>适用边界：</strong>
          <span>{active.condition}</span>
        </div>
        <div className="cclip-feedback is-info">
          一般性准则：任务差异大且需跨模态检索时，应共享基座并借低秩子空间做有界增量整合，而非死锁参数或只调提示词。
        </div>
      </aside>
    </div>
  );
}
