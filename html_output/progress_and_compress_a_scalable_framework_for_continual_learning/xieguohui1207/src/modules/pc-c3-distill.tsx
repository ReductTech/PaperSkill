import React, { useState } from 'react';
import type { WidgetProps } from './registry';
import { C, DeskBg, StickyNote } from './pc-kit';

const Z = [2.2, 0.4, -0.6];
const ZS = [1.6, 0.1, -1.2];
const softmax = (v: number[]) => {
  const e = v.map((x) => Math.exp(x));
  const s = e.reduce((a, b) => a + b, 0);
  return e.map((x) => x / s);
};
const KL = (p: number[], q: number[]) => p.reduce((acc, pi, i) => acc + (pi > 0 ? pi * Math.log(pi / q[i]) : 0), 0);

export function PcDistill(_props: WidgetProps) {
  const [mode, setMode] = useState<'copy' | 'distill'>('distill');
  const [tau, setTau] = useState(2.0);
  const p = softmax(Z.map((z) => z / tau));
  const q = softmax(ZS);
  const kl = KL(p, q);

  let tone = 'green';
  let feedback = '温度合适：主答案仍占优，同时"次选是 B"的相对把握被保留下来。';
  if (mode === 'copy') {
    tone = 'red';
    feedback = '抄题目：要留着每一科的原始数据，任务越多占用越大，而且违反"不访问旧数据"的前提。';
  } else if (tau < 0.9) {
    tone = 'orange';
    feedback = '温度太低：目标几乎变成"答 A"，次选 B 的信息被压没了——和只用硬标签差不多。';
  } else if (tau > 3.2) {
    tone = 'orange';
    feedback = '温度太高：三类答案被抹得一样平，主次之分几乎消失，学生难以分辨。';
  }

  const CX = [240, 510, 780];

  return (
    <div className="pc-page" style={{ gridTemplateColumns: '900px minmax(0,1fr)' }}>
      <div className="pc-col" style={{ gap: 8 }}>
        <div className="pc-scene" style={{ flex: 1 }}>
          <svg viewBox="0 0 900 360" role="img" aria-label="老师在三种答案上的软分布与学生当前分布">
            <DeskBg w={900} h={360} />
            <rect x={20} y={16} width={860} height={322} rx={14} fill={C.sheet} opacity={0.94} />
            <g>
              <rect x={110} y={30} width={26} height={16} fill={C.blue} opacity={0.22} stroke={C.blue} strokeWidth={2} />
              <text x={146} y={45} fontSize={24} fill={C.blue}>老师（活动列，冻结）</text>
              <rect x={390} y={30} width={26} height={16} fill={C.green} />
              <text x={426} y={45} fontSize={24} fill={C.green}>学生（知识库）</text>
            </g>
            {[0.5, 1].map((v) => (
              <line key={v} x1={90} y1={300 - v * 230} x2={860} y2={300 - v * 230} stroke={C.line} strokeDasharray="4 6" opacity={0.7} />
            ))}
            <line x1={90} y1={60} x2={90} y2={300} stroke={C.line} />
            <line x1={90} y1={300} x2={860} y2={300} stroke={C.muted} strokeWidth={2} />
            {[0, 50, 100].map((v) => (
              <text key={v} x={40} y={304 - v * 2.3} fontSize={24} fill={C.muted}>{v}</text>
            ))}
            {['A', 'B', 'C'].map((label, i) => {
              const cx = CX[i];
              return (
                <g key={label}>
                  <rect x={cx - 74} y={300 - p[i] * 230} width={70} height={p[i] * 230} fill={C.blue} opacity={0.22} stroke={C.blue} strokeWidth={2} />
                  <rect x={cx + 6} y={300 - q[i] * 230} width={58} height={q[i] * 230} fill={C.green} />
                  <text x={cx - 39} y={290 - p[i] * 230} textAnchor="middle" fontSize={24} fontWeight={700} fill={C.blue}>{(p[i] * 100).toFixed(1)}%</text>
                  <text x={cx + 35} y={290 - q[i] * 230} textAnchor="middle" fontSize={24} fontWeight={700} fill={C.green}>{(q[i] * 100).toFixed(0)}%</text>
                  <text x={cx - 10} y={334} textAnchor="middle" fontSize={28} fontWeight={800} fill={C.ink}>{label}</text>
                </g>
              );
            })}
          </svg>
        </div>
        <div className="pc-panel" style={{ height: 210, padding: '12px 24px', gap: 6 }}>
          <div className="pc-ctl-row">
            <span className="pc-tick">蒸馏温度 τ</span>
            <input className="pc-range" type="range" min={0.5} max={6} step={0.1} value={tau}
              aria-label="蒸馏温度" onChange={(e) => setTau(Number(e.target.value))} />
            <b className="pc-val">τ = {tau.toFixed(1)}</b>
          </div>
          <div className="pc-formula">
            压缩目标 KL(π<sub>k</sub> ‖ π<sub>KB</sub>) ≈ {kl.toFixed(2)}
          </div>
          <div className={`pc-fb is-${tone}`}>{feedback}</div>
        </div>
      </div>

      <div className="pc-col" style={{ gap: 14 }}>
        <div className="pc-h">夜间归档的两条路</div>
        <button type="button" className={`pc-route ${mode === 'distill' ? 'is-on' : ''}`} onClick={() => setMode('distill')}>
          <svg viewBox="0 0 120 70" style={{ width: 104, height: 60 }} aria-hidden="true">
            <StickyNote x={46} y={34} size={42} color="#cfead9" />
          </svg>
          <span>
            <b>蒸馏</b>
            <em>只学"老师怎么答"：三种答案各占多少把握。</em>
            <i className="is-good">占用不随任务数增长</i>
          </span>
        </button>
        <button type="button" className={`pc-route ${mode === 'copy' ? 'is-on' : ''}`} onClick={() => setMode('copy')}>
          <svg viewBox="0 0 120 70" style={{ width: 104, height: 60 }} aria-hidden="true">
            <rect x={20} y={40} width={80} height={11} fill="#f0cfae" />
            <rect x={26} y={28} width={80} height={11} fill="#e9c39b" />
            <rect x={18} y={16} width={80} height={11} fill="#f0cfae" />
          </svg>
          <span>
            <b>抄题目</b>
            <em>把今天的原始数据一并留着，供以后复习。</em>
            <i className="is-bad">需要保存旧数据</i>
          </span>
        </button>
        <div className="pc-note-card">
          蒸馏不需要旧数据：它把活动列对每个输入的<b>预测分布</b>当作老师，让学生照着这个分布去拟合（论文 §2.2）。
        </div>
      </div>
    </div>
  );
}
