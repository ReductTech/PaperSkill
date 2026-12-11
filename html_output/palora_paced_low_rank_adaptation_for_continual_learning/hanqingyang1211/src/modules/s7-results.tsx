/** 结果页：三个数据集 50 任务最终精度（ACC50，5 seed）。 */
const PANELS = [
  {
    name: 'ImageNet-R · 50 任务',
    bars: [
      { label: '序列', value: 47.48, std: 0.05, color: '#c43f52' },
      { label: 'BiLoRA', value: 71.56, std: 0.54, color: '#9fb0c8' },
      { label: 'DRS', value: 72.47, std: 0.56, color: '#27446e' },
      { label: 'PaLoRA', value: 76.56, std: 0.23, color: '#228d5c' },
    ],
    delta: '较 LoRA-DRS +4.09',
  },
  {
    name: 'CIFAR-100 · 50 任务',
    bars: [
      { label: '序列', value: 77.52, std: 5.94, color: '#c43f52' },
      { label: 'BiLoRA', value: 79.99, std: 3.82, color: '#9fb0c8' },
      { label: 'DRS', value: 87.02, std: 0.15, color: '#27446e' },
      { label: 'PaLoRA', value: 88.96, std: 0.14, color: '#228d5c' },
    ],
    delta: '较 LoRA-DRS +1.94',
  },
  {
    name: 'ImageNet-A · 50 任务',
    bars: [
      { label: '序列', value: 15.61, std: 8.38, color: '#c43f52' },
      { label: 'BiLoRA', value: 56.12, std: 0.98, color: '#9fb0c8' },
      { label: 'DRS', value: 56.91, std: 0.23, color: '#27446e' },
      { label: 'PaLoRA', value: 60.90, std: 0.28, color: '#228d5c' },
    ],
    delta: '较 LoRA-DRS +3.99',
  },
];

export const S7Results = () => {
  const baseY = 380;
  const scale = 2.9;
  return (
    <div className="orchard-page">
      <div className="card scene" style={{ flex: 1 }}>
        <svg viewBox="0 0 1472 540" className="scene-svg" role="img"
          aria-label="三个数据集上 50 任务最终精度柱状对比，PaLoRA 均为最高">
          <rect x="0" y="0" width="1472" height="540" fill="#f5f8f0" />
          {PANELS.map((panel, pi) => {
            const px = 24 + pi * 482;
            return (
              <g key={panel.name} transform={`translate(${px},0)`}>
                <text x="0" y="42" fontSize="24" fontWeight="800" fill="#21324a">{panel.name}</text>
                <line x1="0" y1={baseY} x2="440" y2={baseY} stroke="#d7deea" strokeWidth="2" />
                {[0, 25, 50, 75, 100].map((tick) => (
                  <g key={tick}>
                    <line x1="0" y1={baseY - tick * scale} x2="440" y2={baseY - tick * scale}
                      stroke="#eef1f6" strokeWidth="1.5" />
                    <text x="2" y={baseY - tick * scale + 6} fontSize="16" textAnchor="start" fill="#8b97ab">{tick}</text>
                  </g>
                ))}
                {panel.bars.map((bar, bi) => {
                  const h = bar.value * scale;
                  const x = 24 + bi * 104;
                  return (
                    <g key={bar.label}>
                      <rect x={x} y={baseY - h} width="66" height={h} rx="5" fill={bar.color} opacity="0.92" />
                      <text x={x + 33} y={baseY - h - 26} fontSize="21" textAnchor="middle" fill="#21324a" fontWeight="700">
                        {bar.value.toFixed(2)}
                      </text>
                      <text x={x + 33} y={baseY - h - 6} fontSize="15" textAnchor="middle" fill="#8b97ab">
                        ±{bar.std.toFixed(2)}
                      </text>
                      <text x={x + 33} y={baseY + 26} fontSize="18" textAnchor="middle" fill="#68778f">{bar.label}</text>
                    </g>
                  );
                })}
                <text x="0" y={baseY + 68} fontSize="19" fill="#228d5c" fontWeight="700">{panel.delta} 个百分点</text>
              </g>
            );
          })}
          <text x="24" y="512" fontSize="17" fill="#8b97ab">
            论文表 1–3，50 任务最终准确率（ACC₅₀，%），5 个随机种子（0–4）均值 ± 标准差，ViT-B/16-IN21K。
          </text>
        </svg>
      </div>
    </div>
  );
};
