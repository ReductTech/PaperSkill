import React, { useMemo, useState } from 'react';
import { SymbolHint } from '../components/SymbolHint';
import { FieldDesk, GUIDE, WaxPin } from './field-guide-kit';

const points = [
  { x: -.76, y: .22, yTrue: 0 },
  { x: -.62, y: -.25, yTrue: 0 },
  { x: -.47, y: .36, yTrue: 0 },
  { x: -.31, y: -.18, yTrue: 0 },
  { x: -.15, y: .12, yTrue: 0 },
  { x: .12, y: -.33, yTrue: 0 },
  { x: -.11, y: -.42, yTrue: 1 },
  { x: .28, y: .27, yTrue: 1 },
  { x: .39, y: -.08, yTrue: 1 },
  { x: .53, y: .32, yTrue: 1 },
  { x: .67, y: -.27, yTrue: 1 },
  { x: .82, y: .08, yTrue: 1 },
];

export function Ch4Probe() {
  const [angle, setAngle] = useState(48);
  const theta = angle * Math.PI / 180;
  const normal = { x: Math.cos(theta + Math.PI / 2), y: Math.sin(theta + Math.PI / 2) };
  const predictions = points.map(point => point.x * normal.x + point.y * normal.y >= 0 ? 0 : 1);
  const correct = predictions.filter((prediction, index) => prediction === points[index].yTrue).length;
  const feedback = correct <= 8
    ? '分界线没利用到已有特征的分离方向。'
    : correct <= 10
      ? '大部分样本已分开，仍需校准方向。'
      : '已有特征接近线性可分，线性层负担很小。';
  const state = correct <= 8 ? 'is-error' : correct <= 10 ? 'is-current' : 'is-success';
  const cx = 470;
  const cy = 294;
  const length = 190;
  const dx = Math.cos(theta) * length;
  const dy = Math.sin(theta) * length;
  return (
    <div className="hibou-probe-layout">
      <div className="hibou-scene-frame">
        <svg viewBox="0 0 1472 622" role="img" aria-label={`线性探针教学样本，分界线正确识别 ${correct} 个样本`}>
          <FieldDesk />
          <rect x="30" y="24" width="900" height="574" rx="14" fill="#fbf8ef" stroke="#d5cdbd" />
          <text x="68" y="69" fontSize="28" fontWeight="760" fill={GUIDE.ink}>图鉴观察记录</text>
          <g transform="translate(128 92)">
            <path d="M0 470 V0 M0 470 H690" stroke="#b6ab98" strokeWidth="3" />
            <path d="M-8 10 L0 0 L8 10 M680 -8 L690 0 L680 8" fill="none" stroke="#b6ab98" strokeWidth="3" />
            <text x="355" y="510" textAnchor="middle" fontSize="28" fill={GUIDE.muted}>教学特征 1</text>
            <text x="-62" y="-18" textAnchor="start" fontSize="28" fill={GUIDE.muted}>轴 2</text>
            <line
              x1={cx - dx}
              y1={cy - dy}
              x2={cx + dx}
              y2={cy + dy}
              stroke={GUIDE.orange}
              strokeWidth="7"
              strokeLinecap="round"
            />
            <circle cx={cx} cy={cy} r="15" fill={GUIDE.orange} stroke="#fffdf6" strokeWidth="5" />
            {points.map((point, index) => {
              const px = cx + point.x * 300;
              const py = cy + point.y * 300;
              const wrong = predictions[index] !== point.yTrue;
              return (
                <g key={index}>
                  <circle cx={px} cy={py} r={wrong ? 17 : 14} fill={point.yTrue ? GUIDE.green : GUIDE.blue} stroke={wrong ? GUIDE.red : '#fffdf6'} strokeWidth={wrong ? 6 : 3} />
                  {wrong ? <path d={`M${px - 7} ${py - 7} L${px + 7} ${py + 7} M${px + 7} ${py - 7} L${px - 7} ${py + 7}`} stroke="#fff" strokeWidth="3" /> : null}
                </g>
              );
            })}
            <WaxPin x={cx + dx * .7} y={cy + dy * .7} />
          </g>
        </svg>
      </div>
      <aside className="hibou-probe-console">
        <div className="hibou-frozen-drawer">
          <span>编码器</span>
          <strong>冻结</strong>
        </div>
        <label className="hibou-control-block">
          <span>分界线角度 <b>{angle}°</b></span>
          <input type="range" min="-90" max="90" step="1" value={angle} onChange={event => setAngle(Number(event.target.value))} />
        </label>
        <div className="hibou-probe-accuracy">
          <span>教学样本正确</span>
          <strong>{correct}<small> / 12</small></strong>
        </div>
        <div className="hibou-teaching-formula">
          <SymbolHint meaning="ŷ：线性层的预测类别。">ŷ</SymbolHint>
          {' = argmax('}
          <SymbolHint meaning="W：可训练的线性分类器权重。">W</SymbolHint>
          {' · '}
          <SymbolHint meaning="f：冻结编码器输出的图像特征向量。">f</SymbolHint>
          {' + '}
          <SymbolHint meaning="b：可训练的线性分类器偏置。">b</SymbolHint>
          {')'}
        </div>
        <small className="hibou-formula-caveat">教学形式化；论文未印出此公式。</small>
        <div className={`hibou-feedback ${state}`} aria-live="polite">{feedback}</div>
      </aside>
    </div>
  );
}
