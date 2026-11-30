import React, { useState } from 'react';
import { SymbolHint } from '../components/SymbolHint';
import type { WidgetProps } from './registry';

const B = 12;
const rValues = [0.12, 0.36, 0.58, 0.77, 0.91, 0.24, 0.49, 0.68, 0.85, 0.31, 0.44, 0.95];

export function Ch3Mix(_props: WidgetProps) {
  const [lambda, setLambda] = useState(4);
  const nTwin = lambda;
  const nBase = B - nTwin;
  const ratio = lambda / B;

  const tone = lambda === 0 || lambda >= 9 ? 'is-warning' : lambda >= 2 && lambda <= 6 ? 'is-success' : 'is-mid';
  const feedback =
    lambda === 0
      ? 'λ = 0：TwinFlow 项关闭，这一批只剩基座的多步目标。'
      : lambda >= 9
        ? `λ = ${ratio.toFixed(2)}：孪生样本占绝大多数，基座目标几乎没被练到。`
        : lambda >= 2 && lambda <= 6
          ? `λ = ${ratio.toFixed(2)}：两部分都有足够样本；论文报告 DPG 在 λ≈1/3 时最高。`
          : `λ = ${ratio.toFixed(2)}：切分开始偏向一侧，注意基座目标仍要占多数。`;

  return (
    <div className="ppt-layout tf-mix">
      <div className="tf-mix-board">
        <div className="tf-mix-head">这次排练切出的 12 个样本</div>
        <div className="tf-mix-row">
          {Array.from({ length: B }, (_, i) => {
            const isTwin = i < nTwin;
            return (
              <div key={i} className={`tf-mix-card ${isTwin ? 'is-twin' : 'is-base'}`}>
                <strong>{isTwin ? 'TwinFlow' : 'base'}</strong>
                <span>{isTwin ? 'r = 0' : `r = ${rValues[i].toFixed(2)}`}</span>
                <small>{isTwin ? 'L_adv + L_rectify' : 'L_base'}</small>
              </div>
            );
          })}
        </div>
        <div className="tf-mix-foot">r = 0 → 走 TwinFlow 目标（绿）；r 随机 → 走基座目标（灰蓝）</div>
        <div className="tf-mix-strip" aria-hidden="true">
          {Array.from({ length: B }, (_, i) => (
            <span key={i} className={i < nTwin ? 'is-twin' : 'is-base'} />
          ))}
        </div>
      </div>
      <aside className="tf-side tf-mix-side">
        <label className="tf-control">
          <span>λ（TwinFlow 样本比例）<b>{ratio.toFixed(2)}</b></span>
          <input type="range" min={0} max={B} step={1} value={lambda} onChange={(e) => setLambda(Number(e.target.value))} />
        </label>
        <div className="tf-readout"><span>TwinFlow 样本（r=0）</span><b>{nTwin} / {B}</b></div>
        <div className="tf-readout"><span>base 样本（r∈[0,1]）</span><b>{nBase} / {B}</b></div>
        <p className={`tf-feedback ${tone}`}>{feedback}</p>
        <div className="tf-formula">
          <span className="tf-formula-lead">统一目标：</span>
          <div className="tf-formula-line tf-formula-small">
            <SymbolHint meaning="L：总损失，两项相加。">L</SymbolHint>
            {' = '}
            <SymbolHint meaning="L_base：any-step 基础目标，取 N=2 以提升稳定性，目标时间 r 采样自 [0,1]。">L<sub>base</sub></SymbolHint>
            {' + '}
            <SymbolHint meaning="L_TwinFlow = L_adv + L_rectify，目标时间固定 r=0。">L<sub>TwinFlow</sub></SymbolHint>
          </div>
        </div>
        <div className="tf-evidence">
          <div className="tf-evidence-title">实现细节</div>
          <small>λ 是批内样本比例，不是损失权重；全参训练另加 time embedder 承载 r（App. B.1）。Fig.4(a) 的坐标无法可靠复原，故本页不画分数曲线。</small>
        </div>
      </aside>
    </div>
  );
}
