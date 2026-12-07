import React, { useState } from 'react';

const LAMBDA_STEPS = [0.1, 1, 10, 100];
const TABLE9: Record<number, number> = { 0.1: 67.2, 1: 68.9, 10: 69.9, 100: 69.1 };
const SUM_CLS = 12.8;
const SUM_REG = 12.0;

const CHART_W = 760;
const CHART_H = 140;
const AXIS_Y = 96;
const VALUE_RANGE = 54;
const yOf = (v: number) => AXIS_Y - ((TABLE9[v] - 66) / 4.5) * VALUE_RANGE;

export function FcLoss() {
  const [lambda, setLambda] = useState(10);
  const [gate, setGate] = useState(true);

  const termCls = SUM_CLS / 256;
  const termReg = gate ? (lambda * SUM_REG) / 2400 : (lambda * SUM_REG) / 256;
  const total = termCls + termReg;
  const diff = termReg - termCls;
  const shownAngle = Math.max(-16, Math.min(16, diff * 40));
  const balanced = Math.abs(diff) < 0.01;

  // 每个状态都按当前数值给描述，而不是写死一句话
  const ratio = termCls === 0 ? 0 : termReg / termCls;
  const balanceLambda = (termCls * (gate ? 2400 : 256)) / SUM_REG;
  const feedback = !gate
    ? termReg > termCls
      ? {
          text: `p* 关闭后分母从 2400 变成 256，且可参与回归的锚框扩到全部 256 个；当前 λ=${lambda} 时回归项 ${termReg.toFixed(3)} 已超过分类项 ${termCls.toFixed(3)}，梯度被框回归主导。`,
          tone: 'is-bad',
        }
      : {
          text: `p* 关闭后分母变成 256，但 λ=${lambda} 仍偏小：回归项 ${termReg.toFixed(3)} 低于分类项 ${termCls.toFixed(3)}。此时背景框被计入回归，可它的量级还没显现，训练会更偏向分类。`,
          tone: 'is-warn',
        }
    : balanced
      ? {
          text: `λ=${lambda} 时两项量级相当（${termCls.toFixed(3)} 对 ${termReg.toFixed(3)}），归一化之后的差距被抹平，这正是 λ 的作用。`,
          tone: 'is-good',
        }
      : termReg > termCls
        ? {
            text: `λ=${lambda} 偏大：回归项 ${termReg.toFixed(3)} 是分类项 ${termCls.toFixed(3)} 的 ${ratio.toFixed(1)} 倍，框回归主导梯度，候选排序会被削弱；调到约 ${balanceLambda.toFixed(1)} 才配平。`,
            tone: 'is-bad',
          }
        : {
            text: `λ=${lambda} 偏小：回归项 ${termReg.toFixed(3)} 只有分类项的 ${(ratio * 100).toFixed(0)}%，框的位置几乎不被修正；调到约 ${balanceLambda.toFixed(1)} 才能配平。`,
            tone: 'is-warn',
          };

  const maxTerm = Math.max(termCls, termReg, 0.06);
  const blocks = (v: number) => Math.max(1, Math.round((v / maxTerm) * 6));
  const clsShare = termCls / (termCls + termReg);
  const regShare = 1 - clsShare;

  return (
    <div className="fc-root">
      <div className="fc-abs" style={{ left: 0, top: 40, width: 680, height: 380 }}>
        <svg viewBox="0 0 680 380" className="fc-svg" role="img"
          aria-label="两个篮子挂在横梁上，回归项一侧随 λ 下沉或抬起，砝码数量表示该项大小">
          <rect x="0" y="0" width="680" height="380" fill="#e9f0e1" rx="16" />
          <rect x="0" y="0" width="680" height="24" className="fc-bank" />
          <path d="M340 340 L300 300 L380 300 Z" fill="#92400e" />
          <line x1="340" y1="300" x2="340" y2="340" stroke="#92400e" strokeWidth="4" />
          <g transform={`rotate(${shownAngle.toFixed(2)} 340 300)`}>
            <line x1="120" y1="300" x2="560" y2="300" stroke="#92400e" strokeWidth="10" strokeLinecap="round" />
            {/* 左盘：分类项 */}
            <g>
              <line x1="150" y1="300" x2="150" y2="332" stroke="#68778f" strokeWidth="3" />
              <path d="M110 332 L190 332 L176 372 L124 372 Z" fill="#27446e" opacity="0.12" stroke="#27446e" strokeWidth="3" />
              {Array.from({ length: blocks(termCls) }, (_, i) => (
                <rect key={`c${i}`} x={132 + (i % 3) * 16} y={358 - Math.floor(i / 3) * 12}
                  width="13" height="10" rx="2" fill="#27446e" opacity="0.55" />
              ))}
              <text x="150" y="360" textAnchor="middle" fontSize="26" fill="#27446e">分类</text>
            </g>
            {/* 右盘：回归项 */}
            <g>
              <line x1="530" y1="300" x2="530" y2="332" stroke="#68778f" strokeWidth="3" />
              <path d="M490 332 L570 332 L556 372 L504 372 Z" fill="#f07e47" opacity="0.12" stroke="#f07e47" strokeWidth="3" />
              {Array.from({ length: blocks(termReg) }, (_, i) => (
                <rect key={`r${i}`} x={512 + (i % 3) * 16} y={358 - Math.floor(i / 3) * 12}
                  width="13" height="10" rx="2" fill="#f07e47" opacity="0.6" />
              ))}
              <text x="530" y="360" textAnchor="middle" fontSize="26" fill="#f07e47">回归</text>
            </g>
            <rect x={140 + ((Math.log10(lambda) + 1) / 3) * 400 - 18} y="264" width="36" height="36" rx="6"
              fill="#f07e47" stroke="#fff" strokeWidth="3" style={{ transition: 'x 120ms linear' }} />
            <text x={140 + ((Math.log10(lambda) + 1) / 3) * 400} y="252" textAnchor="middle" fontSize="28" fill="#21324a">λ</text>
          </g>
          <text x="150" y="222" textAnchor="middle" fontSize="28" fill="#27446e">分类项 {termCls.toFixed(3)}</text>
          <text x="530" y="222" textAnchor="middle" fontSize="28" fill="#f07e47">回归项 {termReg.toFixed(3)}</text>
          <text x="24" y="52" fontSize="24" fill="#68778f">例示：ΣL_cls=12.8，ΣL_reg=12.0</text>
          <text x="24" y="82" fontSize="22" fill={balanced ? '#228d5c' : '#a9762c'}>
            {balanced ? '两侧砝码数量相当：λ 已把两项调平' : termReg > termCls ? '右侧更重：回归项压过分类项' : '左侧更重：回归项偏弱'}
          </text>
        </svg>
      </div>

      <div className="fc-abs fc-col" style={{ left: 704, top: 40, width: 768, height: 560, gap: 10 }}>
        <div className="fc-row" style={{ justifyContent: 'space-between' }}>
          <span className="fc-h" style={{ fontSize: 28 }}>λ 平衡参数</span>
          <span className="fc-num">λ = {lambda.toFixed(1)}</span>
        </div>
        <div style={{ position: 'relative' }}>
          <div style={{ position: 'absolute', inset: '18px 0 auto', height: 6, borderRadius: 3, background: '#eef2f7' }} />
          <div style={{ position: 'absolute', left: '33.3%', width: '33.4%', top: 18, height: 6, background: 'rgba(34,141,92,0.35)', borderRadius: 3 }} />
          <input className="fc-slider is-orange" type="range" min={-1} max={2} step={0.01}
            value={Math.log10(lambda)} aria-label="λ（对数刻度，0.1 到 100）"
            onChange={(e) => setLambda(Math.round(Math.pow(10, Number(e.target.value)) * 10) / 10)} />
        </div>
        <div className="fc-legend" style={{ justifyContent: 'space-between' }}>
          {LAMBDA_STEPS.map((v) => (
            <button key={v} className="fc-btn" style={{ padding: '4px 12px' }}
              aria-pressed={Math.abs(lambda - v) < 0.05} onClick={() => setLambda(v)}>{v}</button>
          ))}
        </div>
        <div className="fc-note" style={{ fontSize: 20 }}>绿色段为论文采用的 1–100 区间，该区间内 mAP 只差约 1%。</div>
        <button className="fc-switch" onClick={() => setGate((v) => !v)} aria-pressed={gate}>
          <span className={`fc-track ${gate ? 'is-on' : ''}`}><span className="fc-knob" /></span>
          <span>回归项只对正样本生效（p_i*）</span>
        </button>
        <div className="fc-note" style={{ fontSize: 20 }}>
          当前配平点 λ ≈ <b>{balanceLambda.toFixed(1)}</b>（{gate ? '分母 2400' : '分母 256，全部锚框参与回归'}）
        </div>

        <div className="fc-panel fc-col" style={{ gap: 6 }}>
          <div className="fc-row" style={{ justifyContent: 'space-between' }}>
            <span className="fc-muted">总损失</span>
            <span className="fc-num" style={{ fontWeight: 700 }}>{total.toFixed(3)}</span>
          </div>
          <div style={{ display: 'flex', height: 16, borderRadius: 6, overflow: 'hidden', background: '#eef2f7' }}>
            <div style={{ width: `${clsShare * 100}%`, background: '#27446e', transition: 'width 200ms ease' }} />
            <div style={{ width: `${regShare * 100}%`, background: '#f07e47', transition: 'width 200ms ease' }} />
          </div>
          <div className="fc-row" style={{ justifyContent: 'space-between' }}>
            <span className="fc-muted" style={{ fontSize: 20 }}>分类 {clsShare.toFixed(2)}</span>
            <span className="fc-muted" style={{ fontSize: 20 }}>回归 {regShare.toFixed(2)}</span>
          </div>
        </div>

        <svg viewBox={`0 0 ${CHART_W} ${CHART_H}`} className="fc-svg" style={{ height: CHART_H }} role="img"
          aria-label="Table 9 中四个 λ 取值对应的 mAP">
          <line x1="40" y1={AXIS_Y} x2="730" y2={AXIS_Y} className="fc-axis" />
          {(() => {
            const idx = LAMBDA_STEPS.findIndex((v) => Math.abs(lambda - v) < 0.05);
            return idx >= 0 ? (
              <line x1={90 + idx * 190} y1="18" x2={90 + idx * 190} y2={AXIS_Y}
                stroke="#f07e47" strokeWidth="2" strokeDasharray="5 5" opacity="0.6" />
            ) : null;
          })()}
          {LAMBDA_STEPS.map((v, i) => {
            const x = 90 + i * 190;
            const y = yOf(v);
            const active = Math.abs(lambda - v) < 0.05;
            return (
              <g key={v}>
                <circle cx={x} cy={y} r={active ? 11 : 6}
                  fill={active ? '#f07e47' : '#27446e'} stroke={active ? '#fff' : 'none'} strokeWidth="3" />
                <text x={x} y={y - 22} textAnchor="middle" fontSize="24" fontWeight={active ? 700 : 400}
                  fill={active ? '#f07e47' : '#21324a'}>{TABLE9[v]}</text>
                <text x={x} y="132" textAnchor="middle" fontSize="26" fill={active ? '#f07e47' : '#68778f'}>λ={v}</text>
              </g>
            );
          })}
          <polyline points={LAMBDA_STEPS.map((v, i) => `${90 + i * 190},${yOf(v)}`).join(' ')}
            fill="none" stroke="#27446e" strokeWidth="3" opacity="0.6" />
          <rect x="90" y="10" width="570" height="4" fill="#228d5c" opacity="0.25" rx="2" />
        </svg>
      </div>

      <div className="fc-abs fc-row" style={{ left: 0, top: 612, width: 1472, height: 84 }}>
        <div className={`fc-fb ${feedback.tone}`} style={{ flex: 1 }}>
          <span>{feedback.text}</span>
        </div>
      </div>
    </div>
  );
}
