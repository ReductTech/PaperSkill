import React, { useState } from 'react';
import type { WidgetProps } from './registry';
import { C, Chart, PrunedThumb, type Lab } from './gap-kit';
import { FIG4, TABLE7, type MethodKey } from './gap-data';

const METHODS: { k: MethodKey; zh: string }[] = [{ k: 'cls', zh: 'CLS-视觉' }, { k: 'text', zh: '文本-视觉' }, { k: 'random', zh: '随机' }, { k: 'spatial', zh: '空间' }];
const DW = 720, DH = 350, DL = 150, DR = 30, DT = 20, DB = 60;
const dx = (v: number) => DL + (v / 100) * (DW - DL - DR);
const FW = 680, FH = 440, FL = 64, FR = 20, FT = 20, FB = 60;
const fx = (t: number) => FL + (t / 100) * (FW - FL - FR);
const fy = (v: number) => FT + (1 - v / 75) * (FH - FT - FB);
const line = (vals: number[]) => FIG4.tokens.map((t, i) => `${i ? 'L' : 'M'}${fx(t)} ${fy(vals[i])}`).join(' ');
const NOTE: Record<string, string> = {
  llava15: 'LLaVA-v1.5-7B：CLS-视觉打分加 GAP 恢复最多（92.2%），文本-视觉最少（68.9%）。',
  minigpt: 'MiniGPTv2：四种剪枝方法剪枝后只剩 3.3%–6.0%，加 GAP 后回到 67.2%–90.4%。',
  shikra: 'Shikra：CLS-视觉加 GAP 只到 57.0%，文本-视觉、随机、空间剪枝加 GAP 回到 89.7%–92.7%。',
};

export function S12Methods(_: WidgetProps) {
  const [m, setM] = useState(0);
  const row = TABLE7[m];
  const rh = (DH - DT - DB) / METHODS.length;
  return <div className="gap-page gap-s12">
    <div className="gap-s12-left">
      <div className="gap-row gap-wrap" role="group" aria-label="模型">
        {TABLE7.map((r, i) => <button key={r.id} className={`gap-chip ${m === i ? 'is-on' : ''}`} aria-pressed={m === i} onClick={() => setM(i)}>{r.name}</button>)}
      </div>
      <p className="gap-text gap-muted"><b className="gap-red">●</b> 只剪枝　<b className="gap-green">●</b> 加 GAP（相对不剪枝的百分比）</p>
      <Chart w={DW} h={DH} label={`${row.name}：${METHODS.map(me => `${me.zh} ${row.rows[me.k].avg[0]}% 到 ${row.rows[me.k].avg[1]}%`).join('；')}`} labels={[
        ...[0, 25, 50, 75, 100].map(g => ({ x: dx(g), y: DH - DB + 40, t: `${g}%`, a: (g === 100 ? 'end' : 'middle') as Lab['a'] })),
        ...METHODS.flatMap((me, i) => { const [a, b] = row.rows[me.k].avg; const cy = DT + rh * (i + 0.5); return [
          { x: DL - 16, y: cy + 9, t: me.zh, a: 'end' as const, c: C.ink },
          { x: dx(b) - 18, y: cy - 16, t: b, a: 'end' as const, c: C.green, b: true },
          { x: dx(a) + 18, y: cy + 40, t: a, a: 'start' as const, c: C.red }]; }),
      ]}>
        {[0, 25, 50, 75, 100].map(g => <line key={g} x1={dx(g)} x2={dx(g)} y1={DT} y2={DH - DB} stroke={C.line} strokeWidth="1.5" />)}
        {METHODS.map((me, i) => { const [a, b] = row.rows[me.k].avg; const cy = DT + rh * (i + 0.5); const r = row.rows[me.k];
          return <g key={me.k}>
            <line className="gap-bar" x1={dx(a)} x2={dx(b)} y1={cy} y2={cy} stroke={C.green} strokeWidth="5" opacity=".45" />
            <circle className="gap-bar" cx={dx(a)} cy={cy} r="11" fill={C.red}><title>{`${me.zh} 剪枝：RefCOCO val/testA/testB ${r.pruned.join(' / ')}`}</title></circle>
            <circle className="gap-bar" cx={dx(b)} cy={cy} r="13" fill={C.green}><title>{`${me.zh} + GAP：${r.gap.join(' / ')}`}</title></circle>
          </g>; })}
      </Chart>
      <p className="gap-feedback is-good" aria-live="polite">{NOTE[row.id]}</p>
    </div>
    <div className="gap-s12-right">
      <Chart w={FW} h={FH} label="保留比例从约 12% 到 88%，加 GAP 的曲线始终高于只剪枝的曲线" labels={[
        ...[0, 25, 50, 75].map(g => ({ x: FL - 10, y: fy(g) + 9, t: g, a: 'end' as const })),
        ...[0, 50, 100].map(g => ({ x: fx(g), y: FH - 16, t: `${g}%`, a: (g === 100 ? 'end' : g === 0 ? 'start' : 'middle') as Lab['a'] })),
        { x: fx(26), y: fy(57), t: '+ GAP', c: C.green, b: true },
        { x: fx(56), y: fy(12), t: 'CLS-视觉剪枝', c: C.red, b: true },
        { x: fx(2), y: fy(FIG4.baseline) - 12, t: '不剪枝' },
      ]}>
        {[0, 25, 50, 75].map(g => <line key={g} x1={FL} x2={FW - FR} y1={fy(g)} y2={fy(g)} stroke={C.line} strokeWidth="1.5" />)}
        <line x1={fx(0)} x2={fx(100)} y1={fy(FIG4.baseline)} y2={fy(FIG4.baseline)} stroke={C.muted} strokeWidth="3" strokeDasharray="12 8" />
        <path d={line(FIG4.cls)} fill="none" stroke={C.red} strokeWidth="5" />
        <path d={line(FIG4.gap)} fill="none" stroke={C.green} strokeWidth="5" />
        {FIG4.tokens.map((t, i) => <g key={t}><circle cx={fx(t)} cy={fy(FIG4.cls[i])} r="7" fill={C.red} /><rect x={fx(t) - 7} y={fy(FIG4.gap[i]) - 7} width="14" height="14" fill={C.green} /></g>)}
      </Chart>
      <div className="gap-row"><PrunedThumb size={120} />
        <p className="gap-text">任何保留比例下加 GAP 都更高，保留约 75%–90% 时还略超不剪枝。曲线数值读自原图，是近似值。</p></div>
    </div>
  </div>;
}
