import React, { useState } from 'react';
import type { WidgetProps } from './registry';

function L({ x, y, w, size = 18, fill = '#68778f', anchor = 'middle', weight = 500, children }: {
  x: number; y: number; w: number; size?: number; fill?: string;
  anchor?: 'start' | 'middle' | 'end'; weight?: number; children: React.ReactNode;
}) {
  const left = anchor === 'middle' ? x - w / 2 : anchor === 'end' ? x - w : x;
  const align = anchor === 'middle' ? 'center' : anchor;
  return (
    <foreignObject x={left} y={y - size} width={w} height={size * 1.8}>
      <div style={{ font: `${weight} ${size}px/1.28 system-ui, sans-serif`, color: fill, textAlign: align as 'left' | 'center' | 'right' }}>{children}</div>
    </foreignObject>
  );
}

/** Table 4 (RealSR) high-frequency injection rows; index 0 = baseline without injection. */
const HF_ROWS = [
  { hf: 0, psnr: 26.2542, ssim: 0.7498, musiq: 69.361, manqa: 0.658 },
  { hf: 0.1, psnr: 26.1295, ssim: 0.7476, musiq: 69.645, manqa: 0.6639 },
  { hf: 0.2, psnr: 25.9985, ssim: 0.7452, musiq: 69.8562, manqa: 0.6692 },
  { hf: 0.3, psnr: 25.8618, ssim: 0.7428, musiq: 70.012, manqa: 0.6737 },
  { hf: 0.4, psnr: 25.7213, ssim: 0.7403, musiq: 70.1132, manqa: 0.6774 },
  { hf: 0.5, psnr: 25.5778, ssim: 0.7378, musiq: 70.1617, manqa: 0.6803 },
];

const SHEETS = [
  { hf: 0, x: 66, title: '太平', barbs: 2, noise: 0, tone: '#27446e' },
  { hf: 0.2, x: 356, title: '论文默认', barbs: 5, noise: 3, tone: '#228d5c' },
  { hf: 0.5, x: 646, title: '过火', barbs: 9, noise: 14, tone: '#c43f52' },
];

function Sheet({ x, y, w, h, barbs, noise, tone, active }: {
  x: number; y: number; w: number; h: number; barbs: number; noise: number; tone: string; active: boolean;
}) {
  const marks: React.ReactNode[] = [];
  for (let s = 0; s < 3; s++) {
    const sx = x + 34 + s * 40;
    marks.push(<path key={`sp${s}`} d={`M${sx} ${y + 24} L${sx + 4} ${y + h - 26}`} stroke={tone} strokeWidth="2.6" opacity="0.7" fill="none" />);
    for (let k = 0; k < barbs; k++) {
      const by = y + 30 + (k * (h - 62)) / Math.max(1, barbs - 1);
      const dir = k % 2 ? 1 : -1;
      marks.push(<path key={`b${s}-${k}`} d={`M${sx} ${by} q${dir * 15} ${-5} ${dir * 30} ${-10}`} stroke={tone} strokeWidth="2" opacity="0.6" fill="none" />);
    }
  }
  for (let i = 0; i < noise; i++) {
    const nx = x + 18 + ((i * 37) % (w - 36));
    const ny = y + 26 + ((i * 53) % (h - 60));
    marks.push(<circle key={`n${i}`} cx={nx} cy={ny} r="3" fill="#c43f52" opacity="0.55" />);
  }
  return (
    <g>
      <rect x={x - 5} y={y - 5} width={w + 10} height={h + 10} rx="7" fill="#e3e0d2" />
      <rect x={x} y={y} width={w} height={h} rx="5" fill="#fbfaf4" />
      <rect x={x} y={y} width={w} height={h} rx="5" fill="none" stroke={active ? tone : '#ddd9c9'} strokeWidth={active ? 4 : 2} />
      {marks}
    </g>
  );
}

export function Ch6Boundary(_props: WidgetProps) {
  const [hf, setHf] = useState(0.2);
  const row = HF_ROWS[Math.round(hf * 10)];
  const pointerX = 66 + 75 + (hf / 0.5) * (646 - 66);

  const tone = hf >= 0.4 ? 'is-warning' : hf <= 0.1 ? 'is-mid' : 'is-success';
  const feedback =
    hf >= 0.4
      ? `为 MANIQA 付 ${(26.2542 - row.psnr).toFixed(2)} dB PSNR：结构开始让位给纹理，平坦处开始起噪点。`
      : hf <= 0.1
        ? '纹理笔触变少：画面更干净，也更平——这就是高频注入不足的样子。'
        : '默认档 0.2：PSNR 26.00、MANIQA 0.6692，两边都不过火。';

  return (
    <div className="fd-split">
      <div className="fd-stack">
        <div className="fd-stage">
          <svg viewBox="0 0 940 470" role="group" aria-label={`高频注入强度 ${hf.toFixed(1)} 时的三种成片状态`}>
            <rect width="940" height="470" rx="24" fill="#eef1e6" />
            <rect y="392" width="940" height="78" fill="#cfdcc4" />
            <path d="M20 44 Q470 68 920 44" stroke="#92400e" strokeWidth="4" fill="none" opacity="0.5" />
            {SHEETS.map(s => {
              const active = Math.abs(hf - s.hf) < 0.08;
              return (
                <g key={s.hf}>
                  <rect x={s.x + 84} y={40} width={12} height={16} rx="3" fill="#92400e" opacity="0.7" />
                  <Sheet x={s.x} y={58} w={220} h={250} barbs={s.barbs} noise={s.noise} tone={s.tone} active={active} />
                  <L x={s.x + 110} y={332} w={220} size={19} fill={active ? s.tone : '#68778f'} weight={700}>{s.title}</L>
                  <L x={s.x + 110} y={358} w={240} size={17}>hf_beta = {s.hf.toFixed(1)}{s.hf === 0 ? '（不注入）' : ''}</L>
                </g>
              );
            })}
            <polygon points={`${pointerX},406 ${pointerX - 11},428 ${pointerX + 11},428`} fill="#21324a" />
            <line x1="72" y1="440" x2="874" y2="440" stroke="#9fb0c8" strokeWidth="3" />
            <L x={pointerX} y={462} w={160} size={16} fill="#21324a" weight={700}>当前 {hf.toFixed(1)}</L>
          </svg>
        </div>
        <div className="fd-side" style={{ padding: '10px 20px' }}>
          <label className="fd-control">
            <span>高频注入强度 hf_beta（lf_alpha 固定 0.2）<b>{hf.toFixed(1)}</b></span>
            <input type="range" min={0} max={0.5} step={0.1} value={hf} aria-label="高频注入强度" onChange={(e) => setHf(Number(e.target.value))} />
          </label>
        </div>
      </div>

      <aside className="fd-side" style={{ gap: 6 }}>
        <div className="fd-overline">推到极端会怎样</div>
        <div className="fd-readout is-focal"><span>PSNR ↑</span><b>{row.psnr.toFixed(2)}</b></div>
        <div className="fd-readout"><span>SSIM</span><b>{row.ssim.toFixed(4)}</b></div>
        <div className="fd-readout"><span>MUSIQ</span><b>{row.musiq.toFixed(2)}</b></div>
        <div className="fd-readout"><span>MANIQA</span><b>{row.manqa.toFixed(4)}</b></div>
        <p className={`fd-feedback ${tone}`}>{feedback}</p>
        <button className="fd-tag is-active" style={{ alignSelf: 'flex-start' }} onClick={() => setHf(0.2)}>回到默认 0.2</button>
        <div className="fd-overline" style={{ marginTop: 2 }}>论文没有验证的</div>
        <p className="fd-note">没有用户研究、没有失败率统计、没有换骨干或视频实验；结论只在 DIV2K / RealSR / DRealSR 三套协议内成立。</p>
      </aside>
    </div>
  );
}
