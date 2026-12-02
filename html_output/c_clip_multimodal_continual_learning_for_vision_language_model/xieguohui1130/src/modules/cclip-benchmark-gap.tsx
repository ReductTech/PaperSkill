import React, { useState } from 'react';
import { ThemeVignette } from './cclip-cover-old';

type Mode = 'benchmark' | 'prompt';

const METHODS = [
  { id: 'L2P', name: 'L2P (提示词)', zsEnd: 56.04, t1End: 47.74, color: '#c43f52', note: '冻结主干保住了 56.04% 通用零样本，但更新提示词覆盖了第 1 站，Flickr30K 跌至 47.74%。' },
  { id: 'CPE-CLIP', name: 'CPE-CLIP (提示词)', zsEnd: 55.4, t1End: 52.87, color: '#f07e47', note: '同属冻结主干调提示词路线，对第 1 站仍有明显遗忘（52.87%），跨模态检索表达受限。' },
  { id: 'LoRA', name: '仅 LoRA 整合', zsEnd: 51.02, t1End: 63.28, color: '#27446e', note: '可微调双编码器使第 1 站保留 63.28%，但 8 任务累加后 ImageNet 零样本滑落到 51.02%。' },
  { id: 'C-CLIP', name: 'C-CLIP (本文)', zsEnd: 60.31, t1End: 84.4, color: '#228d5c', note: '双塔 LoRA + CKC 兼得最高零样本（60.31%）与反向正迁移（Flickr30K 升至 84.40%）。' },
] as const;

export function BenchmarkGapScene() {
  const [mode, setMode] = useState<Mode>('benchmark');
  const [selectedMethod, setSelectedMethod] = useState<string>('L2P');

  const active = METHODS.find((m) => m.id === selectedMethod) || METHODS[0];

  return (
    <div className="ppt-layout cclip-l06">
      <div className="cclip-l06-main">
        <div className="cclip-inline-header">
          <ThemeVignette mode="album" accent="#27446e" label="三轨编目考题" />
          <div className="cclip-chip-row" role="group" aria-label="切换基准视图">
            <button type="button" className={`cclip-btn ${mode === 'benchmark' ? 'is-active' : ''}`} onClick={() => setMode('benchmark')}>
              VLCL 三轨设定对比
            </button>
            <button type="button" className={`cclip-btn ${mode === 'prompt' ? 'is-active' : ''}`} onClick={() => setMode('prompt')}>
              为何提示微调失灵 (8 任务后)
            </button>
          </div>
        </div>

        {mode === 'benchmark' ? (
          <div className="cclip-table-wrap">
            <table className="cclip-table">
              <thead>
                <tr>
                  <th>设定范式</th>
                  <th>训练数据</th>
                  <th>核心评测指标</th>
                  <th>测原模型通用力？</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>CIL (类增量)</td>
                  <td>图像 + 类别标签</td>
                  <td>分类准确率 (↑)</td>
                  <td className="is-red">✗ 不测</td>
                </tr>
                <tr>
                  <td>MTIL (多域任务增量)</td>
                  <td>图像 + 类别标签</td>
                  <td>新任务零样本分类 (↑)</td>
                  <td className="is-red">✗ 不测</td>
                </tr>
                <tr className="is-highlight">
                  <td>VLCL (本文基准)</td>
                  <td>图像 + 文本描述 (Image-Caption)</td>
                  <td>图文双向 Recall@1 + 零样本 (↑/PD↓)</td>
                  <td className="is-green">✓ 全程追踪</td>
                </tr>
              </tbody>
            </table>
            <div className="cclip-tracks-row">
              <div className="cclip-track-card">
                <strong>轨 1 · 8 域持续检索</strong>
                <span>Flickr30K → COCO → Pets → Lexica → Simpsons → WikiArt → Kream → Sketch</span>
              </div>
              <div className="cclip-track-card">
                <strong>轨 2 · 未见域检索</strong>
                <span>HaVG 跨语种视觉基因组 I2T R@1 (↑)</span>
              </div>
              <div className="cclip-track-card">
                <strong>轨 3 · 6 类通用零样本</strong>
                <span>ImageNet、CIFAR-100 等 6 集准确率及退化 PD (↓)</span>
              </div>
            </div>
          </div>
        ) : (
          <div className="cclip-prompt-compare">
            <svg viewBox="0 0 920 380" className="cclip-chart-svg" role="img" aria-label="8个任务后ImageNet零样本与Flickr30K I2T R@1对比">
              <rect x="0" y="0" width="920" height="380" rx="16" fill="#f5f8f0" />
              <line x1="90" y1="306" x2="870" y2="306" stroke="#9fb0c8" strokeWidth="2.5" />
              <text x="90" y="42" fill="#21324a" fontSize="24" fontWeight="800">
                第 8 任务结束后实测：ImageNet 零样本 (ZS-I1K) vs Flickr30K 首域召回 (I2T-T1) ↑
              </text>
              {METHODS.map((m, idx) => {
                const gx = 140 + idx * 185;
                const h1 = Math.round((m.zsEnd / 95) * 220);
                const h2 = Math.round((m.t1End / 95) * 220);
                const isSel = m.id === selectedMethod;
                return (
                  <g key={m.id} onClick={() => setSelectedMethod(m.id)} style={{ cursor: 'pointer' }}>
                    <rect
                      x={gx - 68}
                      y={66}
                      width="156"
                      height="278"
                      rx="12"
                      fill={isSel ? '#ffffff' : 'transparent'}
                      stroke={isSel ? m.color : 'transparent'}
                      strokeWidth="3"
                    />
                    <rect x={gx - 48} y={306 - h1} width="46" height={h1} rx="6" fill="#27446e" opacity="0.88" />
                    <text x={gx - 25} y={298 - h1} textAnchor="middle" fill="#27446e" fontSize="19" fontWeight="800">
                      {m.zsEnd.toFixed(1)}
                    </text>
                    <rect x={gx + 8} y={306 - h2} width="46" height={h2} rx="6" fill={m.color} />
                    <text x={gx + 31} y={298 - h2} textAnchor="middle" fill={m.color} fontSize="19" fontWeight="800">
                      {m.t1End.toFixed(1)}
                    </text>
                    <text x={gx + 6} y="336" textAnchor="middle" fill="#21324a" fontSize="20" fontWeight="700">
                      {m.id}
                    </text>
                  </g>
                );
              })}
              <rect x="640" y="64" width="22" height="16" rx="4" fill="#27446e" />
              <text x="670" y="79" fill="#21324a" fontSize="19" fontWeight="700">ImageNet ZS</text>
              <rect x="640" y="92" width="22" height="16" rx="4" fill="#228d5c" />
              <text x="670" y="107" fill="#21324a" fontSize="19" fontWeight="700">Flickr30K I2T</text>
            </svg>
          </div>
        )}
      </div>

      <aside className="cclip-l06-side">
        <div className="cclip-panel-title">多模态为何更难？</div>
        <p className="cclip-body-copy">
          单模态分类里预训练 CLIP 本身零样本就很强，冻结主干仅调提示词即可凑效；但跨模态图文检索在新域往往双塔都失配，必须同时微调视觉与文本编码器，且推理期拿不到任务编号 (task-ID)。
        </p>
        {mode === 'prompt' ? (
          <div className="cclip-side-controls">
            <div className="cclip-chip-row">
              {METHODS.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  className={`cclip-btn ${selectedMethod === m.id ? 'is-active' : ''}`}
                  onClick={() => setSelectedMethod(m.id)}
                >
                  {m.id}
                </button>
              ))}
            </div>
            <div className={`cclip-feedback ${active.id === 'C-CLIP' ? 'is-good' : 'is-warn'}`} aria-live="polite">
              {active.note}
            </div>
          </div>
        ) : (
          <div className="cclip-feedback is-info">
            点击上方「为何提示微调失灵」可核对 Table 8 中 L2P / CPE-CLIP / LoRA / C-CLIP 在 8 任务后的真实保留率对比。
          </div>
        )}
      </aside>
    </div>
  );
}
