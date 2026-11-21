import React, { useMemo, useState } from 'react';
import type { WidgetProps } from './registry';
import { C, N_TOK, fmtInt, pairCount, Label } from './dv-kit';

// Token-count and attention-cost calculator for the four fusion schemes compared in the paper
// (p.4 Computational Efficiency; p.7 Baselines). Cost model: the LLM's attention term grows
// with L², L = visual tokens + T text tokens. This is the asymptotic argument behind "~75%",
// not a measured TFLOPs figure.

type Scheme = 'concat' | 'add' | 'adaptive' | 'dv';
const SCHEMES: { id: Scheme; name: string; short: string; vis: number; how: string; extra: string }[] = [
  { id: 'concat', name: '拼接（第二张图）', short: '拼接', vis: 2 * N_TOK, how: '红外词元排在 RGB 词元后面，由 LLM 的自注意力自己去找对应位置。', extra: 'LLM 的输入序列多出 576 个词元。' },
  { id: 'add', name: '逐词元相加', short: '相加', vis: N_TOK, how: '同一位置的 RGB 与红外词元逐元素相加，不按内容挑选。', extra: '几乎不增加计算。' },
  { id: 'adaptive', name: '自适应加权相加', short: '自适应相加', vis: N_TOK, how: '相加前给每个词元学一个权重，但仍只用同一位置的那一个红外词元。', extra: '几乎不增加计算。' },
  { id: 'dv', name: 'DualVision 局部交叉注意力', short: 'DualVision', vis: N_TOK, how: '每个 RGB 词元在半径 r 的红外邻域里，按自己的查询对邻域内红外词元加权求和。', extra: '' },
];

export function S6Concat(_: WidgetProps) {
  const [s, setS] = useState<Scheme>('concat');
  const [T, setT] = useState(40);
  const sc = SCHEMES.find(x => x.id === s)!;
  const localPairs = useMemo(() => pairCount(1) + pairCount(2) + pairCount(3), []);
  const Lc = 2 * N_TOK + T, L = sc.vis + T;
  const rel = (L / Lc) ** 2;
  const side = 216 * L / Lc;
  const vScale = 520 / Lc;
  const fb = s === 'concat'
    ? `拼接：LLM 要处理 ${fmtInt(L)} 个词元，注意力约 ${fmtInt(L * L)} 对，是 N 词元方案的 ${(Lc * Lc / ((N_TOK + T) ** 2)).toFixed(2)} 倍。`
    : `${sc.short}：LLM 只处理 ${fmtInt(L)} 个词元，注意力是拼接的 ${(rel * 100).toFixed(0)}%，省 ${((1 - rel) * 100).toFixed(0)}%。T 越小越接近论文的约 75%。`;
  return <div className="dv-page dv-s3">
    <div className="dv-pipe" aria-label="DualVision 在 MLLM 中的位置">
      <div className="dv-pipe-in"><span className="dv-tag is-rgb">RGB 图 336×336</span><span className="dv-tag is-ir">红外图 336×336</span></div>
      <i className="dv-arrow">→</i>
      <div className="dv-pipe-box is-frozen">CLIP ViT-L/14<br /><small className="dv-muted">冻结 · 两图共用</small></div>
      <i className="dv-arrow">→</i>
      <div className="dv-pipe-note">各 576 个词元<br />× 1024 维</div>
      <i className="dv-arrow">→</i>
      <div className={`dv-pipe-box is-slot ${s === 'dv' ? 'is-dv' : ''}`}>融合：{sc.short}</div>
      <i className="dv-arrow">→</i>
      <div className="dv-pipe-box is-train">投影 P<br /><small className="dv-muted">训练</small></div>
      <i className="dv-arrow">→</i>
      <div className="dv-pipe-box is-frozen">LLM + LoRA<br /><small className="dv-muted">LLM 冻结 · LoRA 训练</small></div>
    </div>
    <div className="dv-s3-main">
      <div className="dv-s3-cards" role="group" aria-label="选择融合方案">
        {SCHEMES.map(x => <button key={x.id} className={`dv-card ${s === x.id ? 'is-on' : ''}`} aria-pressed={s === x.id} onClick={() => setS(x.id)}>
          <span>{x.name}<em className="dv-muted">{x.vis === N_TOK ? 'N = 576 个视觉词元' : '2N = 1152 个视觉词元'}</em></span>
        </button>)}
      </div>
      <div className="dv-s3-viz">
        <svg viewBox="0 0 560 360" width="560" height="360" role="img" aria-label={`LLM 输入 ${L} 个词元，注意力面积与拼接方案对比`}>
          <Label x={0} y={28} size={28} fill={C.ink}>LLM 输入序列</Label>
          <rect x="0" y="44" width={N_TOK * vScale} height="34" fill={s === 'concat' ? C.blue : s === 'dv' ? C.green : C.purple} rx="4" style={{ transition: 'width .35s' }} />
          {s === 'concat' && <rect x={N_TOK * vScale} y="44" width={N_TOK * vScale} height="34" fill="#8c8c8c" rx="4" />}
          <rect x={sc.vis * vScale} y="44" width={Math.max(2, T * vScale)} height="34" fill={C.orange} rx="4" style={{ transition: 'x .35s' }} />
          <Label x={0} y={112} size={26} fill={C.muted}>{s === 'concat' ? '蓝 RGB · 灰 红外' : `${s === 'dv' ? '绿' : '紫'} 融合后`} · 橙 文字</Label>
          <g transform="translate(20 132)">
            <rect width="216" height="216" fill="none" stroke={C.red} strokeWidth="3" strokeDasharray="10 7" />
            <rect width={side} height={side} fill={s === 'concat' ? C.red : C.green} opacity=".22" stroke={s === 'concat' ? C.red : C.green} strokeWidth="4" style={{ transition: 'width .35s, height .35s' }} />
          </g>
          <Label x={270} y={170} size={28} fill={C.ink}>注意力 ∝ L²</Label>
          <Label x={270} y={214} size={44} fill={s === 'concat' ? C.red : C.green} weight={800}>{(rel * 100).toFixed(0)}%</Label>
          <Label x={270} y={252} size={26} fill={C.muted}>相对拼接（虚线框）</Label>
          <Label x={270} y={300} size={26} fill={C.muted}>L = {fmtInt(L)}</Label>
        </svg>
        <label className="dv-row"><span className="dv-text">文字词元 T</span>
          <input type="range" min={0} max={400} step={10} value={T} onChange={e => setT(Number(e.target.value))} aria-valuetext={`${T} 个`} />
          <b className="dv-text dv-s3-t">{T}</b></label>
      </div>
      <div className="dv-s3-side">
        <p className="dv-text">{sc.how}</p>
        <p className="dv-text dv-muted">{s === 'dv'
          ? `融合本身：3 个块共 ${fmtInt(localPairs)} 对局部注意力，远小于 LLM 内部计算。实测只多 0.05B 参数、0.06 TFLOPs。`
          : sc.extra}</p>
        <p className="dv-text" aria-live="polite">{fb}</p>
      </div>
    </div>
  </div>;
}
