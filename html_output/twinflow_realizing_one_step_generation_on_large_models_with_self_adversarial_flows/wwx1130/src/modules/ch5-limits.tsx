import React from 'react';
import type { WidgetProps } from './registry';

const gedit = [
  { name: 'Qwen-Image', nfe: '50×2', value: 7.56, ours: false },
  { name: 'TwinFlow', nfe: '4-NFE', value: 5.91, ours: true },
  { name: 'TwinFlow', nfe: '2-NFE', value: 5.85, ours: true },
];

const bars = [
  { name: 'Qwen-Image', nfe: '50×2', value: 4.27, ours: false },
  { name: 'TwinFlow', nfe: '4-NFE', value: 3.55, ours: true },
  { name: 'TwinFlow', nfe: '2-NFE', value: 3.47, ours: true },
];

export function Ch5Limits(_props: WidgetProps) {
  return (
    <div className="ppt-layout tf-limits">
      <section className="tf-log">
        <header className="tf-log-head">
          <span className="tf-log-clip" aria-hidden="true" />
          <strong>排练日志 · 还没做完的部分</strong>
        </header>
        <ol>
          <li>
            <b>编辑任务只做了初步探索</b>
            <span>约 15K 编辑对、512×512、LoRA：2-NFE 的 ImgEdit 3.47，4-NFE 3.55，而 Qwen-Image 50×2 是 4.27。</span>
          </li>
          <li>
            <b>其他模态尚未验证</b>
            <span>论文只做文生图与少量编辑；视频、音频的适应性仍需验证（Sec. 5 自述）。</span>
          </li>
          <li>
            <b>倍数与差距要看清口径</b>
            <span>「100×」是前向次数之比（100/1），不是端到端加速；DPG 86.52 仍低于原模型 88.32。</span>
          </li>
        </ol>
        <div className="tf-log-foot">DPG 落后 SANA-Sprint 的部分，论文归因于其私有训练数据——属作者解释，不是严格结论。</div>
      </section>
      <section className="tf-limits-chart">
        <div className="tf-limits-title">图像编辑得分 ↑（Table 8，统一 0–8 轴）</div>
        {bars.map((b) => (
          <div key={b.name + b.nfe} className="tf-limits-row">
            <span className="tf-limits-name"><strong>{b.name}</strong><small>{b.nfe}</small></span>
            <span className="tf-limits-track"><i className={b.ours ? 'is-ours' : ''} style={{ width: `${(b.value / 8) * 100}%` }} /></span>
            <b>{b.value.toFixed(2)}</b>
          </div>
        ))}
        <div className="tf-limits-sub">GEdit-G_O（同一协议，越高越好）</div>
        {gedit.map((g) => (
          <div key={g.name + g.nfe} className="tf-limits-row is-small">
            <span className="tf-limits-name"><small>{g.name} · {g.nfe}</small></span>
            <span className="tf-limits-track"><i className={g.ours ? 'is-ours' : ''} style={{ width: `${(g.value / 8) * 100}%` }} /></span>
            <b>{g.value.toFixed(2)}</b>
          </div>
        ))}
        <div className="tf-limits-vignette" aria-hidden="true">
          <svg viewBox="0 0 260 120">
            <rect x="8" y="8" width="120" height="104" rx="8" fill="#dce8f0" stroke="#9fb6c6" strokeWidth="4" />
            <g opacity="0.75" transform="translate(68 84)">
              <path d="M-5 -26 L-14 -4 M6 -26 L15 -4" stroke="#c9b7f5" strokeWidth="6" strokeLinecap="round" />
              <path d="M0 -56 L0 -26" stroke="#c9b7f5" strokeWidth="8" strokeLinecap="round" />
              <circle cy="-68" r="9" fill="#d8c9f7" />
            </g>
            <path d="M152 24 H250 M152 48 H236 M152 72 H250 M152 96 H222" stroke="#cbb99a" strokeWidth="6" strokeLinecap="round" />
            <path d="M214 16 L238 40" stroke="#c43f52" strokeWidth="5" strokeLinecap="round" />
          </svg>
          <span>镜子装好了，笔记还没写完</span>
        </div>
        <div className="tf-limits-note">这一页刻意保持静态：先把口径核对清楚，再决定能不能用。</div>
      </section>
    </div>
  );
}
