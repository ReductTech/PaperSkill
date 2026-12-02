import React, { useState } from 'react';
import { ThemeVignette } from './cclip-cover-old';

const ABLATIONS = [
  { id: 'ft', label: '+ Fine-tune', fI2t: 74.2, cI2t: 43.26, cZs: 23.87, tone: 'is-bad', note: '全量微调：新域强（COCO 43.26%），但 ImageNet 零样本狂跌至 23.87%。' },
  { id: 'lora', label: '+ LoRA', fI2t: 66.9, cI2t: 38.17, cZs: 61.49, tone: 'is-warn', note: '仅 LoRA：零样本保至 61.49%，但新任务明显偏弱（COCO 38.17%）。' },
  { id: 'ckc', label: '+ CKC', fI2t: 81.39, cI2t: 45.63, cZs: 45.67, tone: 'is-warn', note: '仅 CKC：新任务极强（81.39% / 45.63%），但无参数约束导致零样本滑落至 45.67%。' },
  { id: 'both', label: '+ LoRA & CKC', fI2t: 80.9, cI2t: 43.04, cZs: 65.31, tone: 'is-good', note: 'C-CLIP 完整体：COCO 43.04% 媲美全量微调，ImageNet 零样本稳守 65.31%（Table 5）。' },
] as const;

const LR_MODES = [
  { id: '1x', label: '1× 等学习率 (双塔同速)', val: 21.5, color: '#c43f52', note: 'Figure 7 实测：图像与文本端使用相同学习率时，CLIP 训练出现 I2T R@1 明显退化。' },
  { id: '10x', label: '10× 常规域 (Flickr/Pet..Sketch)', val: 38.2, color: '#27446e', note: 'Appendix A.2：Flickr30K（基速 1e-5）及 Pet–Sketch（3e-5）设文本端为图像端 10 倍。' },
  { id: '80x', label: '80× 强配对域 (COCO 最优)', val: 43.04, color: '#228d5c', note: 'Figure 7 & App A.2：COCO 上图像 5e-7、文本 4e-5（80 倍）取得最佳双向检索平衡。' },
] as const;

export function AblationLrScene() {
  const [abId, setAbId] = useState<(typeof ABLATIONS)[number]['id']>('both');
  const [lrId, setLrId] = useState<(typeof LR_MODES)[number]['id']>('80x');

  const ab = ABLATIONS.find((x) => x.id === abId) || ABLATIONS[3];
  const lr = LR_MODES.find((x) => x.id === lrId) || LR_MODES[2];

  const barH = (v: number) => Math.round((v / 90) * 180);

  return (
    <div className="ppt-layout cclip-l03-split">
      {/* Left: Table 5 Component Ablation */}
      <section className="cclip-half-panel">
        <div className="cclip-inline-header">
          <ThemeVignette mode="ring" accent="#228d5c" label="组件消融 (Table 5)" />
          <span className="cclip-sub-tag">Flickr30K → COCO</span>
        </div>

        <div className="cclip-chip-row" role="group" aria-label="选择消融组件">
          {ABLATIONS.map((a) => (
            <button
              key={a.id}
              type="button"
              className={`cclip-btn ${abId === a.id ? 'is-active' : ''}`}
              onClick={() => setAbId(a.id)}
            >
              {a.label}
            </button>
          ))}
        </div>

        <svg viewBox="0 0 640 260" className="cclip-chart-svg" role="img" aria-label="组件消融准确率柱状图">
          <line x1="50" y1="210" x2="600" y2="210" stroke="#9fb0c8" strokeWidth="2" />
          {[
            { name: 'Flickr I2T', v: ab.fI2t, x: 110, c: '#27446e' },
            { name: 'COCO I2T', v: ab.cI2t, x: 280, c: '#f07e47' },
            { name: 'COCO 后 ZS-I1K', v: ab.cZs, x: 450, c: ab.cZs < 50 ? '#c43f52' : '#228d5c' },
          ].map((b) => {
            const h = barH(b.v);
            return (
              <g key={b.name}>
                <rect x={b.x} y={210 - h} width="84" height={h} rx="8" fill={b.c} />
                <text x={b.x + 42} y={200 - h} textAnchor="middle" fill={b.c} fontSize="22" fontWeight="800">
                  {b.v.toFixed(1)}%
                </text>
                <text x={b.x + 42} y="242" textAnchor="middle" fill="#21324a" fontSize="20" fontWeight="700">
                  {b.name}
                </text>
              </g>
            );
          })}
        </svg>

        <div className={`cclip-feedback ${ab.tone}`} aria-live="polite">
          {ab.note}
        </div>
      </section>

      {/* Right: Asymmetric LR & Reg Compatibility (Fig 7 & Fig 8) */}
      <section className="cclip-half-panel">
        <div className="cclip-inline-header">
          <ThemeVignette mode="camera" accent="#f07e47" label="双塔感光配比 (Fig 7)" />
          <span className="cclip-sub-tag">文本 LR / 视觉 LR</span>
        </div>

        <div className="cclip-chip-row" role="group" aria-label="选择学习率比例">
          {LR_MODES.map((m) => (
            <button
              key={m.id}
              type="button"
              className={`cclip-btn ${lrId === m.id ? 'is-active' : ''}`}
              onClick={() => setLrId(m.id)}
            >
              {m.id} 比例
            </button>
          ))}
        </div>

        <svg viewBox="0 0 640 260" className="cclip-chart-svg" role="img" aria-label="非对称学习率效果与兼容正则对比图">
          <rect x="0" y="0" width="640" height="260" rx="12" fill="#f5f8f0" />
          <text x="28" y="38" fill="#21324a" fontSize="21" fontWeight="800">
            {lr.label}
          </text>
          {/* Visual & Text dial bars */}
          <text x="28" y="88" fill="#27446e" fontSize="19" fontWeight="700">视觉编码器 LR 基准</text>
          <rect x="240" y="68" width="90" height="24" rx="6" fill="#27446e" />
          <text x="345" y="88" fill="#27446e" fontSize="19" fontWeight="700">1× (如 5e-7)</text>

          <text x="28" y="138" fill={lr.color} fontSize="19" fontWeight="700">文本编码器 LR 倍率</text>
          <rect x="240" y="118" width={lrId === '1x' ? 90 : lrId === '10x' ? 200 : 340} height="24" rx="6" fill={lr.color} />
          <text x="28" y="198" fill="#21324a" fontSize="20" fontWeight="700">
            COCO 检索示意响应：{lr.id === '80x' ? '43.04% (Table 5 实测)' : lr.id === '10x' ? '中等收敛' : 'I2T 退化 (Fig 7)'}
          </text>
          <text x="28" y="228" fill="#68778f" fontSize="18" fontWeight="700">
            注：Fig 8 证实 LWF / Mod-X 与 LoRA 联用会彼此冲突，
          </text>
          <text x="28" y="250" fill="#68778f" fontSize="18" fontWeight="700">
            惟 CKC 与 LoRA 高度协同。
          </text>
        </svg>

        <div className={`cclip-feedback ${lrId === '80x' ? 'is-good' : lrId === '1x' ? 'is-bad' : 'is-info'}`} aria-live="polite">
          {lr.note}
        </div>
      </section>
    </div>
  );
}
