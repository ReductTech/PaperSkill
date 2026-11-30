import React, { useState } from 'react';
import { ThemeVignette } from './cclip-cover-old';

type Tab = 'retrieval' | 'trajectory' | 'pd' | 'backbone';

const TABLE3 = [
  { name: 'CLIP ViT-B/16', i2t: 8.79, t2i: 20.86, color: '#68778f' },
  { name: 'EWC', i2t: 27.29, t2i: 26.49, color: '#c43f52' },
  { name: 'Mod-X', i2t: 28.18, t2i: 27.36, color: '#f07e47' },
  { name: 'DKR', i2t: 28.43, t2i: 28.93, color: '#9fb0c8' },
  { name: 'MOE-CL', i2t: 29.66, t2i: 30.03, color: '#7c3aed' },
  { name: 'ZSCL', i2t: 31.25, t2i: 30.83, color: '#27446e' },
  { name: 'C-CLIP', i2t: 40.83, t2i: 37.97, color: '#228d5c' },
] as const;

const TABLE4_PD = [
  { name: 'EWC', i1k: 26.97, c100: 24.08, color: '#c43f52' },
  { name: 'Mod-X', i1k: 23.52, c100: 22.53, color: '#f07e47' },
  { name: 'DKR', i1k: 21.85, c100: 20.42, color: '#9fb0c8' },
  { name: 'MOE-CL', i1k: 20.68, c100: 16.9, color: '#7c3aed' },
  { name: 'ZSCL', i1k: 18.13, c100: 14.68, color: '#27446e' },
  { name: 'C-CLIP', i1k: 7.42, c100: 5.29, color: '#228d5c' },
] as const;

const TRAJ_T1 = {
  cclip: [80.91, 82.07, 83.62, 83.29, 83.13, 85.05, 85.58, 84.4],
  lora: [66.9, 60.83, 55.71, 58.04, 61.85, 59.85, 62.29, 63.28],
  cpe: [61.55, 57.78, 53.8, 54.14, 54.36, 52.79, 51.23, 52.87],
  l2p: [58.82, 52.88, 47.61, 48.01, 46.29, 46.93, 48.54, 47.74],
};

const TABLE7 = [
  { arch: 'ViT-B/32 (BS=1024)', fVan: 31.1, fNew: 79.34, cVan: 8.3, cNew: 42.57, zsNew: 59.95 },
  { arch: 'ViT-B/16 (BS=1024)', fVan: 35.8, fNew: 80.9, cVan: 10.4, cNew: 43.04, zsNew: 65.31 },
  { arch: 'ViT-L/14 (BS=256)', fVan: 59.1, fNew: 92.59, cVan: 25.86, cNew: 64.22, zsNew: 72.18 },
  { arch: 'ViT-L/14@336 (BS=256)', fVan: 59.3, fNew: 93.15, cVan: 25.7, cNew: 64.59, zsNew: 72.74 },
] as const;

export function BenchmarkResultsScene() {
  const [tab, setTab] = useState<Tab>('retrieval');

  const pt = (vals: readonly number[], x0: number, dx: number, yBase: number, maxV: number, h: number) =>
    vals.map((v, i) => `${x0 + i * dx},${(yBase - (v / maxV) * h).toFixed(1)}`).join(' ');

  return (
    <div className="ppt-layout cclip-l06">
      <div className="cclip-l06-main">
        <div className="cclip-inline-header">
          <ThemeVignette mode="album" accent="#228d5c" label="八站作品集实测" />
          <div className="cclip-chip-row" role="group" aria-label="选择实验切面">
            <button type="button" className={`cclip-btn ${tab === 'retrieval' ? 'is-active' : ''}`} onClick={() => setTab('retrieval')}>
              8 域检索均值 (Table 3)
            </button>
            <button type="button" className={`cclip-btn ${tab === 'trajectory' ? 'is-active' : ''}`} onClick={() => setTab('trajectory')}>
              反向迁移轨迹 (Table 8)
            </button>
            <button type="button" className={`cclip-btn ${tab === 'pd' ? 'is-active' : ''}`} onClick={() => setTab('pd')}>
              零样本退化 PD (Table 4)
            </button>
            <button type="button" className={`cclip-btn ${tab === 'backbone' ? 'is-active' : ''}`} onClick={() => setTab('backbone')}>
              ViT 主干缩放 (Table 7)
            </button>
          </div>
        </div>

        {tab === 'retrieval' && (
          <svg viewBox="0 0 940 390" className="cclip-chart-svg" role="img" aria-label="8域持续检索平均I2T与T2I R@1对比">
            <rect x="0" y="0" width="940" height="390" rx="16" fill="#f5f8f0" />
            <text x="36" y="40" fill="#21324a" fontSize="23" fontWeight="800">
              8 个数据集全训结束后平均 Recall@1 (%) — ↑ 越高越好（ViT-B/16，无 Task-ID）
            </text>
            <line x1="70" y1="322" x2="900" y2="322" stroke="#9fb0c8" strokeWidth="2.5" />
            {TABLE3.map((m, idx) => {
              const x = 92 + idx * 116;
              const h1 = Math.round((m.i2t / 48) * 230);
              const h2 = Math.round((m.t2i / 48) * 230);
              return (
                <g key={m.name}>
                  <rect x={x} y={322 - h1} width="38" height={h1} rx="6" fill={m.color} />
                  <text x={x + 19} y={313 - h1} textAnchor="middle" fill={m.color} fontSize="18" fontWeight="800">
                    {m.i2t.toFixed(1)}
                  </text>
                  <rect x={x + 42} y={322 - h2} width="38" height={h2} rx="6" fill={m.color} opacity="0.52" />
                  <text x={x + 61} y={313 - h2} textAnchor="middle" fill="#21324a" fontSize="18" fontWeight="700">
                    {m.t2i.toFixed(1)}
                  </text>
                  <text x={x + 40} y="354" textAnchor="middle" fill="#21324a" fontSize="18" fontWeight="700">
                    {m.name === 'CLIP ViT-B/16' ? '原CLIP' : m.name}
                  </text>
                </g>
              );
            })}
            <rect x="36" y="365" width="20" height="15" rx="4" fill="#228d5c" />
            <text x="64" y="379" fill="#21324a" fontSize="18" fontWeight="700">深色 = I2T R@1 (↑)</text>
            <rect x="236" y="365" width="20" height="15" rx="4" fill="#228d5c" opacity="0.52" />
            <text x="264" y="379" fill="#21324a" fontSize="18" fontWeight="700">浅色 = T2I R@1 (↑)</text>
          </svg>
        )}

        {tab === 'trajectory' && (
          <svg viewBox="0 0 940 390" className="cclip-chart-svg" role="img" aria-label="Task 1 Flickr30K在8个持续阶段中的I2T R@1变化曲线">
            <rect x="0" y="0" width="940" height="390" rx="16" fill="#f5f8f0" />
            <text x="36" y="40" fill="#21324a" fontSize="23" fontWeight="800">
              Task 1 (Flickr30K) 随 Task 1→8 训练推进的 I2T R@1 (%) 轨迹 — ↑ 越高越好
            </text>
            <line x1="90" y1="322" x2="880" y2="322" stroke="#9fb0c8" strokeWidth="2.5" />
            <line x1="90" y1="76" x2="90" y2="322" stroke="#9fb0c8" strokeWidth="2.5" />
            {[1, 2, 3, 4, 5, 6, 7, 8].map((t, i) => (
              <text key={t} x={130 + i * 100} y="354" textAnchor="middle" fill="#21324a" fontSize="20" fontWeight="700">
                Task {t}
              </text>
            ))}
            <polyline fill="none" stroke="#228d5c" strokeWidth="5.5" points={pt(TRAJ_T1.cclip, 130, 100, 322, 95, 230)} />
            <polyline fill="none" stroke="#27446e" strokeWidth="4.5" points={pt(TRAJ_T1.lora, 130, 100, 322, 95, 230)} />
            <polyline fill="none" stroke="#f07e47" strokeWidth="4" strokeDasharray="8 5" points={pt(TRAJ_T1.cpe, 130, 100, 322, 95, 230)} />
            <polyline fill="none" stroke="#c43f52" strokeWidth="4" strokeDasharray="8 5" points={pt(TRAJ_T1.l2p, 130, 100, 322, 95, 230)} />
            <text x="830" y="102" fill="#228d5c" fontSize="20" fontWeight="800">C-CLIP 84.40%</text>
            <text x="830" y="154" fill="#27446e" fontSize="19" fontWeight="700">仅 LoRA 63.28%</text>
            <text x="830" y="198" fill="#f07e47" fontSize="19" fontWeight="700">CPE-CLIP 52.87%</text>
            <text x="830" y="238" fill="#c43f52" fontSize="19" fontWeight="700">L2P 47.74%</text>
          </svg>
        )}

        {tab === 'pd' && (
          <svg viewBox="0 0 940 390" className="cclip-chart-svg" role="img" aria-label="8个任务后ImageNet与CIFAR-100零样本退化率PD对比">
            <rect x="0" y="0" width="940" height="390" rx="16" fill="#f5f8f0" />
            <text x="36" y="40" fill="#21324a" fontSize="23" fontWeight="800">
              8 阶段后通用零样本性能退化率 PD (↓ 越低越好：原 CLIP 准确率 − 最终准确率)
            </text>
            <line x1="70" y1="322" x2="900" y2="322" stroke="#9fb0c8" strokeWidth="2.5" />
            {TABLE4_PD.map((m, idx) => {
              const x = 105 + idx * 132;
              const h1 = Math.round((m.i1k / 32) * 220);
              const h2 = Math.round((m.c100 / 32) * 220);
              return (
                <g key={m.name}>
                  <rect x={x} y={322 - h1} width="42" height={h1} rx="6" fill={m.color} />
                  <text x={x + 21} y={312 - h1} textAnchor="middle" fill={m.color} fontSize="19" fontWeight="800">
                    {m.i1k.toFixed(1)}
                  </text>
                  <rect x={x + 48} y={322 - h2} width="42" height={h2} rx="6" fill={m.color} opacity="0.52" />
                  <text x={x + 69} y={312 - h2} textAnchor="middle" fill="#21324a" fontSize="19" fontWeight="700">
                    {m.c100.toFixed(1)}
                  </text>
                  <text x={x + 45} y="354" textAnchor="middle" fill="#21324a" fontSize="20" fontWeight="700">
                    {m.name}
                  </text>
                </g>
              );
            })}
            <text x="640" y="84" fill="#228d5c" fontSize="21" fontWeight="800">
              C-CLIP：ImageNet PD 仅 7.42% (ZS 60.31%)
            </text>
            <text x="640" y="114" fill="#27446e" fontSize="20" fontWeight="700">
              CIFAR-100 PD 仅 5.29% (ZS 61.58%)
            </text>
          </svg>
        )}

        {tab === 'backbone' && (
          <div className="cclip-table-wrap">
            <table className="cclip-table">
              <thead>
                <tr>
                  <th>ViT 主干 (协议说明)</th>
                  <th>Flickr I2T (原→C-CLIP ↑)</th>
                  <th>COCO I2T (原→C-CLIP ↑)</th>
                  <th>COCO 后 ZS-I1K (↑)</th>
                </tr>
              </thead>
              <tbody>
                {TABLE7.map((r) => (
                  <tr key={r.arch}>
                    <td>{r.arch}</td>
                    <td>{r.fVan.toFixed(1)}% → <b className="is-green">{r.fNew.toFixed(2)}%</b></td>
                    <td>{r.cVan.toFixed(1)}% → <b className="is-green">{r.cNew.toFixed(2)}%</b></td>
                    <td className="is-green">{r.zsNew.toFixed(2)}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="cclip-feedback is-info">
              注：Table 7 中 ViT-L/14 与 ViT-L/14@336px 因显存限制将 batch size 由 1024 降至 256；各主干上 C-CLIP 均大幅提升检索且保持高零样本精度。
            </div>
          </div>
        )}
      </div>

      <aside className="cclip-l06-side">
        <div className="cclip-panel-title">关键发现与指标说明</div>
        <p className="cclip-body-copy">
          {tab === 'retrieval' && '8 域 I2T 均值 40.83% 比次优 ZSCL (31.25%) 高 9.58 个百分点，T2I 均值 37.97% 高 7.14 个百分点；其中 AI 生成集 Lexica 从 3.99% 升至 42.65%。'}
          {tab === 'trajectory' && 'Flickr30K (Task 1) 在学习后续 7 个任务后不但未忘，反而从 80.91% 升至 84.40%（Eq. 1 中 ε₁ ≤ 0 的反向正迁移），且第 4 站 AI 生成域未冲垮真实域（Figure 5 未见集 HaVG 同步稳升）。'}
          {tab === 'pd' && '8 阶段后 ImageNet 零样本仅降 7.42 个百分点（比次优 ZSCL 18.13 低 10.71），Figure 6 显示 Flowers、DTD、Food101、StanfordCars 同样显著领先现有持续学习方法。'}
          {tab === 'backbone' && '随视觉主干从 ViT-B/32 升级至 ViT-L/14@336px，Flickr30K I2T 达 93.15%、COCO 达 64.59%，同时在 67.73%→72.74% 的高零样本起点上稳健保持。'}
        </p>
        <div className="cclip-feedback is-good">
          全部数值均直接取自原论文 Table 3 / 4 / 7 / 8 与 Figure 5 / 6，未作任何插值或跨协议混比。
        </div>
      </aside>
    </div>
  );
}
