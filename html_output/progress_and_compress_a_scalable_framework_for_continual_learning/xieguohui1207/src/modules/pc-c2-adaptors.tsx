import React, { useState } from 'react';
import type { WidgetProps } from './registry';
import { SymbolHint } from '../components/SymbolHint';
import { C, DeskBg, Arrow } from './pc-kit';

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

export function PcAdaptors(_props: WidgetProps) {
  const [alpha, setAlpha] = useState(0.35);
  const [sim, setSim] = useState<'similar' | 'diverse'>('similar');
  const s = sim === 'similar' ? 0.85 : 0.35;
  const eff = clamp(0.30 + 1.10 * alpha * s - 0.90 * alpha * alpha * (1 - s + 0.35), 0.08, 1.0);
  const attempts = Math.round(120 / eff);

  let tone = 'blue';
  let feedback = '借了一半：有点帮助，但旧页的经验还没用满。';
  if (alpha < 0.15) {
    tone = 'orange';
    feedback = '几乎不从旧页借：每科都从零练起，练习次数最多。';
  } else if (eff >= 0.62) {
    tone = 'green';
    feedback = '借得恰到好处：旧特征加速了新科目，同时新页仍能写出自己的东西。';
  } else if (alpha > 0.85 && sim === 'diverse') {
    tone = 'red';
    feedback = '抄得太多：新科目被旧页的写法带偏，练得再多也分不开。';
  } else if (alpha > 0.85) {
    tone = 'orange';
    feedback = '科目很像，多借一点问题不大；但门控本该由数据自己学，不必手动拉满。';
  }

  return (
    <div className="pc-page" style={{ gridTemplateColumns: '820px minmax(0,1fr)' }}>
      <div className="pc-scene">
        <svg viewBox="0 0 820 622" role="img" aria-label="知识库的每一层通过门控把激活借给活动列">
          <DeskBg w={820} h={622} />
          <text x={160} y={70} textAnchor="middle" fontSize={28} fontWeight={800} fill={C.green}>知识库（整理本）</text>
          <text x={690} y={70} textAnchor="middle" fontSize={28} fontWeight={800} fill={C.blue}>活动列（草稿本）</text>
          {[0, 1, 2, 3].map((i) => {
            const y = 110 + i * 118;
            return (
              <g key={i}>
                <rect x={60} y={y} width={200} height={76} rx={10} fill={C.green} opacity={0.16} stroke={C.green} strokeWidth={2} />
                <text x={160} y={y + 45} textAnchor="middle" fontSize={28} fontWeight={800} fill={C.green}>
                  h<tspan dy={7} fontSize={20}>{4 - i}</tspan><tspan dy={-11} fontSize={18}> KB</tspan>
                </text>
                <rect x={580 - 70 * alpha} y={y - 6} width={220 + 70 * alpha} height={88} rx={10} fill={C.purple} opacity={0.10} />
                <rect x={580} y={y} width={220} height={76} rx={10} fill={C.blue} opacity={0.16} stroke={C.blue} strokeWidth={2} />
                <text x={690} y={y + 45} textAnchor="middle" fontSize={28} fontWeight={800} fill={C.blue}>
                  h<tspan dy={7} fontSize={20}>{4 - i}</tspan>
                </text>
                <Arrow x1={266} y1={y + 38} x2={570} y2={y + 38} color={C.purple}
                  width={2 + 10 * alpha} opacity={0.25 + 0.75 * alpha} dashed />
                <text x={424} y={y + 30} textAnchor="middle" fontSize={24} fontWeight={700} fill={C.purple} opacity={alpha < 0.15 ? 0.4 : 0.95}>
                  α 门控
                </text>
              </g>
            );
          })}
          <text x={410} y={588} textAnchor="middle" fontSize={28} fontWeight={700} fill={C.muted}>
            每一层都从整理本的对应层夹一张复写纸
          </text>
        </svg>
      </div>

      <div className="pc-panel">
        <div className="pc-h">借旧页的比例 α（门控）</div>
        <div className="pc-chip-row">
          <button type="button" className={`pc-chip ${sim === 'similar' ? 'is-on' : ''}`} onClick={() => setSim('similar')}>相似科目</button>
          <button type="button" className={`pc-chip ${sim === 'diverse' ? 'is-on' : ''}`} onClick={() => setSim('diverse')}>不同科目</button>
        </div>
        <div className="pc-ctl-row">
          <input className="pc-range" type="range" min={0} max={1} step={0.01} value={alpha}
            aria-label="借旧页的比例" onChange={(e) => setAlpha(Number(e.target.value))} />
          <b className="pc-val">α = {alpha.toFixed(2)}</b>
        </div>
        <div>
          <div className="pc-meter">
            <div className="pc-meter-fill" style={{ width: `${eff * 100}%`, background: tone === 'red' ? C.red : tone === 'green' ? C.green : C.blue }} />
          </div>
          <div className="pc-meter-label">加速效率 {Math.round(eff * 100)}%　·　需要练习 ≈ {attempts} 题</div>
        </div>
        <div className="pc-formula">
          <SymbolHint meaning="h_i：活动列第 i 层的激活向量，单元数同该层。">h<sub>i</sub></SymbolHint>
          {' = σ( '}
          <SymbolHint meaning="W_i：活动列第 i 层的权重矩阵。">W<sub>i</sub></SymbolHint>
          {' '}
          <SymbolHint meaning="h_{i−1}：活动列上一层（i−1 层）的激活。">h<sub>i−1</sub></SymbolHint>
          {' + '}
          <SymbolHint meaning="α_i：逐单元门控向量，初始值取自 U(0, 0.1)，由数据学习。">α<sub>i</sub></SymbolHint>
          {' ⊙ '}
          <SymbolHint meaning="U_i：适配器把知识库激活投影回活动列宽度的权重矩阵。">U<sub>i</sub></SymbolHint>
          {'('}
          <SymbolHint meaning="V_i：适配器把知识库第 i−1 层激活投影出来的权重矩阵。">V<sub>i</sub></SymbolHint>
          {' '}
          <SymbolHint meaning="h^KB_{i−1}：知识库对应层的激活，提供旧任务学到的特征。">h<sup>KB</sup><sub>i−1</sub></SymbolHint>
          {' + '}
          <SymbolHint meaning="c_i：适配器的偏置。">c<sub>i</sub></SymbolHint>
          {') + '}
          <SymbolHint meaning="b_i：活动列第 i 层的偏置。">b<sub>i</sub></SymbolHint>
          {' )'}
        </div>
        <div className={`pc-fb is-${tone}`}>{feedback}</div>
      </div>
    </div>
  );
}
