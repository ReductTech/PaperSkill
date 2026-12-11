import { Tree } from './orchard-kit';

const ABLATION = [
  { label: '序列', value: 81.72, color: '#c43f52', note: '无机制' },
  { label: '序列+正则', value: 80.00, color: '#c43f52', note: '反而更差' },
  { label: '无正则', value: 88.23, color: '#27446e', note: '投影+节律' },
  { label: '完整 PaLoRA', value: 88.86, color: '#228d5c', note: '+正则' },
];

const BOUNDARIES = [
  { tag: '论文证实', tone: 'green', text: '在本模型与预算下，s* = √(R/c) 是唯一 Pareto 最优点；α=0.5 的消融也支持平方根。' },
  { tag: '只是近似', tone: 'orange', text: '推导假设单层线性、各向异性泄漏、旧损失局部二次；用于深度 ViT 只是缩放原则，不是形式保证。' },
  { tag: '尚未覆盖', tone: 'purple', text: 'triplet 正则不在最优性证明内；评测仅限图像分类，生成式模型留作未来工作。' },
  { tag: '需要权衡', tone: 'blue', text: 'ImageNet-R 的 BWT 略低于 LoRA-DRS（−5.20 对 −4.92；表 4，50 任务，点估计，越高越好），但最终精度更高——两个指标方向不同。' },
];

export const S8Boundary = () => {
  const baseY = 398;
  const scale = 5.6;
  return (
    <div className="orchard-page">
      <div className="card scene" style={{ flex: 1.1 }}>
        <svg viewBox="0 0 820 540" className="scene-svg" role="img"
          aria-label="CIFAR-100 50 任务消融：正则只是小幅辅助">
          <rect x="0" y="0" width="820" height="540" fill="#f5f8f0" />
          <text x="30" y="44" fontSize="24" fontWeight="800" fill="#21324a">论文表 6 · CIFAR-100 · 50 任务 · ACC₅₀（点估计）</text>
          <line x1="30" y1={baseY} x2="700" y2={baseY} stroke="#d7deea" strokeWidth="2" />
          {[70, 80, 90].map((tick) => (
            <g key={tick}>
              <line x1="30" y1={baseY - (tick - 70) * scale} x2="700" y2={baseY - (tick - 70) * scale}
                stroke="#eef1f6" strokeWidth="1.5" />
              <text x="22" y={baseY - (tick - 70) * scale + 6} fontSize="16" textAnchor="end" fill="#8b97ab">{tick}</text>
            </g>
          ))}
          {ABLATION.map((item, i) => {
            const h = (item.value - 70) * scale;
            const x = 60 + i * 158;
            return (
              <g key={item.label}>
                <rect x={x} y={baseY - h} width="92" height={h} rx="5" fill={item.color} opacity="0.92" />
                <text x={x + 46} y={baseY - h - 12} fontSize="22" textAnchor="middle" fill="#21324a" fontWeight="700">
                  {item.value.toFixed(2)}
                </text>
                <text x={x + 46} y={baseY + 26} fontSize="17" textAnchor="middle" fill="#68778f">{item.label}</text>
                <text x={x + 46} y={baseY + 50} fontSize="16" textAnchor="middle" fill="#8b97ab">{item.note}</text>
              </g>
            );
          })}
          <text x="150" y={baseY - 300} fontSize="16" fill="#8b97ab">纵轴从 70% 起，便于看清差异</text>
          <g transform="translate(720,470)">
            <Tree x={0} y={0} scale={0.5} vigor={0.8} wither={0.08} fruits={4} />
          </g>
        </svg>
      </div>

      <div className="stack side">
        {BOUNDARIES.map((row) => (
          <div key={row.tag} className={`bound-row tone-${row.tone}`}>
            <span className="bound-tag">{row.tag}</span>
            <span className="txt">{row.text}</span>
          </div>
        ))}
      </div>
    </div>
  );
};
