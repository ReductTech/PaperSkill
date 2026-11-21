import React, { useMemo, useState } from 'react';
import type { WidgetProps } from './registry';
import { C, DegradedPhoto, LEVELS, TB, TYPES, TYPE_ZH, rng, series, type DegType, Label } from './dv-kit';

// Replays the augmentation rule on p.4: with probability p_d a degradation type and one of four
// severities is applied to the RGB image. Batch of 16 = per-device batch size (p.7).
// Right: Table B (p.12), DV-500 accuracy with / without degradation-aware training.

const POOL = ['fig1-rgb', 'fig2-rgb', 'fig3a-rgb', 'fig3b-rgb', 'fig4-orig', 'fig7-bins-rgb', 'fig7-harbor-rgb'];
const COND = TYPES.flatMap(t => [1, 2, 3, 4].map(l => ({ t: t.id, l })));
const X = (i: number) => 60 + i * 46;
const Y = (v: number) => 20 + (90 - v) * 17; // 74–90 %

export function S10Training(_: WidgetProps) {
  const [pd, setPd] = useState(0.25);
  const [seed, setSeed] = useState(7);
  const batch = useMemo(() => {
    const r = rng(seed * 97 + 13);
    return Array.from({ length: 16 }, (_, i) => {
      const img = POOL[Math.floor(r() * POOL.length)];
      const hit = r() < pd;
      const t = TYPES[Math.floor(r() * 3)].id as DegType;
      const l = 1 + Math.floor(r() * 4);
      return { i, img, hit, t, l };
    });
  }, [seed, pd]);
  const k = batch.filter(b => b.hit).length;
  const byType = TYPES.map(t => `${t.zh} ${batch.filter(b => b.hit && b.t === t.id).length}`).join('、');
  const cols = [{ t: 'orig' as const, l: 0 }, ...COND];
  const val = (s: typeof TB.with, c: { t: DegType | 'orig'; l: number }) => c.t === 'orig' ? s.orig : series(s, c.t)[c.l];
  const fb = pd === 0
    ? '不做退化增广：模型只见过干净的 RGB。最重模糊下只有 76.10%，比用增广低 6.47 点；13 种条件全部更差。'
    : `这一批 16 张里有 ${k} 张被退化（期望 16 × 0.25 = 4 张）：${byType}。模型因此常常遇到“RGB 靠不住、要靠红外”的样本。`;
  return <div className="dv-page dv-s10">
    <div className="dv-s10-left">
      <div className="dv-film" role="img" aria-label={`一批 16 张训练图，其中 ${k} 张被退化`}>
        {[0, 1].map(row => <div key={row} className="dv-film-row">
          {batch.slice(row * 8, row * 8 + 8).map(b => <div key={b.i} className={`dv-frame ${b.hit ? 'is-hit' : ''}`}>
            {b.hit
              ? <DegradedPhoto src={`./images/${b.img}.jpg`} t={b.t} l={b.l} w={84} h={63} alt="" />
              : <img src={`./images/${b.img}.jpg`} alt="" width={84} height={63} />}
            <span className="dv-frame-tag">{b.hit ? `${TYPE_ZH[b.t]} ${b.l}` : '原图'}</span>
          </div>)}
        </div>)}
      </div>
      <div className="dv-row" role="group" aria-label="退化概率">
        <span className="dv-text">退化概率 p<sub>d</sub></span>
        {[0, 0.25].map(p => <button key={p} className={`dv-chip ${pd === p ? 'is-on' : ''}`} aria-pressed={pd === p} onClick={() => setPd(p)}>{p === 0 ? '0（不增广）' : '0.25（论文）'}</button>)}
        <button className="dv-btn dv-btn-main" onClick={() => setSeed(s => s + 1)}>再抽一批</button>
      </div>
      <p className="dv-text" aria-live="polite">{fb}</p>
      <p className="dv-text dv-muted">只训练融合模块、投影 P 和 LoRA；CLIP 编码器与 LLM 冻结。2 个 epoch，8 张 A100，约 1 小时。帧下数字 1–4 表示强度从低到最高。</p>
    </div>
    <div className="dv-s10-right">
      <svg viewBox="0 0 680 340" width="644" height="322" role="img" aria-label="表 B：有无退化感知训练在 13 种条件下的准确率">
        {[76, 80, 84, 88].map(v => <g key={v}><line x1="44" x2="670" y1={Y(v)} y2={Y(v)} stroke={C.line} /><Label x={0} y={Y(v) + 9} size={26} fill={C.muted}>{v}</Label></g>)}
        {cols.map((c, i) => {
          const a = val(TB.without, c), b = val(TB.with, c);
          return <g key={i}>
            <line x1={X(i)} x2={X(i)} y1={Y(a)} y2={Y(b)} stroke={C.line} strokeWidth="5" />
            <circle cx={X(i)} cy={Y(a)} r={pd === 0 ? 10 : 7} fill={C.red} opacity={pd === 0 ? 1 : .55}><title>{`不用增广 · ${c.t === 'orig' ? '原图' : `${TYPE_ZH[c.t]}·${LEVELS[c.l]}`}：${a}%`}</title></circle>
            <circle cx={X(i)} cy={Y(b)} r={pd === 0 ? 7 : 10} fill={C.green} opacity={pd === 0 ? .55 : 1}><title>{`用增广 · ${c.t === 'orig' ? '原图' : `${TYPE_ZH[c.t]}·${LEVELS[c.l]}`}：${b}%`}</title></circle>
          </g>;
        })}
        {['原图', '暗光', '模糊', '雾'].map((s, i) => <Label key={s} x={i === 0 ? X(0) : X(1 + (i - 1) * 4) + 69} y={330} size={26} anchor="middle" fill={C.muted}>{s}</Label>)}
        {[0, 1, 2].map(i => <line key={i} x1={X(1 + i * 4) - 23} x2={X(1 + i * 4) - 23} y1="16" y2="300" stroke={C.line} strokeDasharray="6 6" />)}
      </svg>
      <p className="dv-text"><span className="dv-key" style={{ background: C.green }} />用退化感知训练　<span className="dv-key" style={{ background: C.red }} />不用（每组从低到最高）</p>
      <p className="dv-text dv-muted">用与不用这一步对比：13 种条件下绿点全部更高，干净图也略有提升（88.18 → 88.38）。</p>
    </div>
  </div>;
}
